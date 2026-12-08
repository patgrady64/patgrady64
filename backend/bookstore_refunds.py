"""Sandbox-only voluntary refund flow; the database is the concurrency gate."""
from datetime import datetime, timezone, timedelta
import os

FIELDS = ('session_id,book_ids,amount_cents,paid_at,first_content_access_at,'
          'refund_state,refunded_cents,revoked,created_at')


def refund_enabled():
    return (os.getenv('BOOKSTORE_REFUNDS_ENABLED','').lower() == 'true'
            and os.getenv('STRIPE_SECRET_KEY','').startswith('sk_test_'))


def eligibility(row, now, enabled):
    deadline = None
    if row.get('paid_at'):
        deadline = datetime.fromisoformat(row['paid_at'].replace('Z','+00:00')) + timedelta(seconds=120)
    eligible = bool(enabled and row['session_id'].startswith('cs_test_') and deadline
                    and deadline-timedelta(seconds=120) <= now < deadline
                    and row['refund_state']=='none' and not row['revoked']
                    and not row.get('first_content_access_at') and not row.get('refunded_cents'))
    return {'eligible':eligible, 'refund_deadline':deadline.isoformat() if deadline else None}


def orders_for(db, uid):
    now=datetime.now(timezone.utc)
    rows=db.table('bookstore_orders').select(FIELDS).eq('user_id',uid).order('created_at',desc=True).limit(100).execute().data
    return {'orders':[dict(row,**eligibility(row,now,refund_enabled())) for row in rows],
            'server_time':now.isoformat(), 'refunds_enabled':refund_enabled()}


def sync_refunds(db, stripe, payment_intent):
    """Read current Stripe state, not possibly out-of-order event snapshots."""
    if not payment_intent or not os.getenv('STRIPE_SECRET_KEY','').startswith('sk_test_'):
        return
    rows=db.table('bookstore_orders').select('session_id,amount_cents,refund_state,revoked').eq('payment_intent',payment_intent).execute().data
    rows=[r for r in rows if r['session_id'].startswith('cs_test_')]
    if not rows: return
    refunds=list(stripe.Refund.list(payment_intent=payment_intent,limit=100,api_key=os.environ['STRIPE_SECRET_KEY']).auto_paging_iter())
    succeeded=sum(r['amount'] for r in refunds if r['status']=='succeeded')
    pending=any(r['status'] in ('pending','requires_action') for r in refunds)
    for row in rows:
        if succeeded >= row['amount_cents']:
            values={'refund_state':'refunded','refunded_cents':succeeded,'revoked':True}
        elif pending or row['refund_state']=='processing':
            # Ambiguous/failed attempts stay held until reviewed; never silently reissue.
            values={'refund_state':'processing','refunded_cents':succeeded}
        else:
            values={'refund_state':'partial' if succeeded else 'none','refunded_cents':succeeded}
        q=db.table('bookstore_orders').update(values).eq('session_id',row['session_id'])
        if values['refund_state']!='refunded':
            q=q.neq('refund_state','refunded').eq('refund_state',row['refund_state'])
        q.execute()
