import os
import json
from datetime import datetime, timezone
from bookstore_refunds import refund_enabled, orders_for, sync_refunds
from flask import Blueprint, jsonify, request, current_app
from bookstore_rules import BOOKS, PRODUCTS, cart, paid_order, checkout_tax_options
import stripe
from bookstore_admin import admin_allowed, sales_page


def create_bookstore(db):
    bp=Blueprint('bookstore', __name__, url_prefix='/api/bookstore')
    def enabled():
        return os.getenv('BOOKSTORE_LAUNCH_ENABLED','').lower()=='true' and os.getenv('BOOKSTORE_CHECKOUT_ENABLED','').lower()=='true' and all(os.getenv(k) for k in ('STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','BOOKSTORE_SITE_URL','PGDEVHOUSE_ADMIN_USER_IDS'))
    def tax_enabled():
        return os.getenv('BOOKSTORE_TAX_ENABLED','').lower()=='true'
    def user():
        header=request.headers.get('Authorization','')
        if not header.startswith('Bearer '): return None
        try: return db.auth.get_user(header[7:]).user
        except Exception: return None
    def owned(uid, include_held=False):
        q=db.table('bookstore_orders').select('book_ids').eq('user_id',uid).eq('revoked',False)
        if not include_held: q=q.in_('refund_state',['none','partial'])
        rows=q.execute().data
        return {b for row in rows for b in row['book_ids']}
    @bp.after_request
    def private_cache(response):
        response.headers['Cache-Control']='no-store'
        return response
    @bp.get('/status')
    def status(): return jsonify(checkout_enabled=bool(enabled()), tax_enabled=tax_enabled(), refunds_enabled=refund_enabled())
    @bp.get('/library')
    def library():
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        try: return jsonify(book_ids=sorted(owned(str(u.id))), is_admin=admin_allowed(u.id, os.getenv('PGDEVHOUSE_ADMIN_USER_IDS')))
        except Exception:
            current_app.logger.exception('Bookstore library failed'); return jsonify(error='Library unavailable.'),503
    @bp.get('/orders')
    def customer_orders():
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        try: return jsonify(orders_for(db,str(u.id)))
        except Exception:
            current_app.logger.exception('Customer order history failed'); return jsonify(error='Order history unavailable.'),503
    @bp.post('/refund')
    def refund():
        if not refund_enabled(): return jsonify(error='Automatic refunds are not available.'),503
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        body=request.get_json(silent=True)
        sid=body.get('session_id') if isinstance(body,dict) else None
        if not isinstance(sid,str) or not sid.startswith('cs_test_') or len(sid)>255:
            return jsonify(error='Invalid order.'),400
        try:
            rows=db.rpc('bookstore_claim_refund',{'p_uid':str(u.id),'p_session':sid}).execute().data
            if not rows: return jsonify(error='Refund unavailable: the two-minute window ended, content was accessed, or a refund already exists.'),409
            order=rows[0]
            refund=stripe.Refund.create(payment_intent=order['payment_intent'],amount=order['amount_cents'],
                reason='requested_by_customer',metadata={'bookstore_session':sid},
                idempotency_key='pgdevhouse-full-refund-'+sid,api_key=os.environ['STRIPE_SECRET_KEY'])
            db.table('bookstore_orders').update({'refund_id':refund['id']}).eq('session_id',sid).execute()
            sync_refunds(db,stripe,order['payment_intent'])
            return jsonify(status=refund['status'])
        except Exception:
            current_app.logger.exception('Refund needs reconciliation')
            return jsonify(error='Refund could not be confirmed. Contact support; do not submit another request.'),503
    @bp.get('/admin/orders')
    def admin_orders():
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        if not admin_allowed(u.id, os.getenv('PGDEVHOUSE_ADMIN_USER_IDS')):
            return jsonify(error='Administrator access required.'),403
        try: return jsonify(sales_page(db, request.args))
        except ValueError as e: return jsonify(error=str(e)),400
        except Exception:
            current_app.logger.exception('Bookstore admin orders failed')
            return jsonify(error='Sales records temporarily unavailable.'),503
    @bp.post('/checkout')
    def checkout():
        if not enabled(): return jsonify(error='Coming soon — book purchases are not available yet.'),503
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        try: skus, titles, amount=cart((request.get_json(silent=True) or {}).get('items'))
        except ValueError as e: return jsonify(error=str(e)),400
        try:
            if set(titles)&owned(str(u.id), include_held=True): return jsonify(error='Your cart contains a book you already own. Remove it before checkout.'),409
            # A fixed server-controlled origin prevents open redirects.
            base=os.environ['BOOKSTORE_SITE_URL'].rstrip('/')
            store_version, options=checkout_tax_options(skus, tax_enabled())
            session=stripe.checkout.Session.create(api_key=os.environ['STRIPE_SECRET_KEY'],mode='payment',
                **options,
                customer_email=u.email,client_reference_id=str(u.id),metadata={'store':store_version,'user_id':str(u.id),'skus':','.join(skus)},
                success_url=base+'/books/library?checkout=success',cancel_url=base+'/books/cart?checkout=cancelled')
            return jsonify(url=session.url)
        except Exception:
            current_app.logger.exception('Bookstore checkout failed'); return jsonify(error='Unable to start checkout.'),503
    @bp.post('/webhook')
    def webhook():
        secret=os.getenv('STRIPE_WEBHOOK_SECRET')
        if not secret: return jsonify(error='Webhook not configured'),503
        try: event=stripe.Webhook.construct_event(request.get_data(),request.headers.get('Stripe-Signature',''),secret)
        except (ValueError,stripe.SignatureVerificationError): return jsonify(error='Invalid signature'),400
        if event['type'] in ('refund.created','refund.updated','refund.failed','charge.refunded'):
            try:
                if not event.get('livemode',True): sync_refunds(db,stripe,event['data']['object'].get('payment_intent'))
                return jsonify(received=True)
            except Exception:
                current_app.logger.exception('Refund reconciliation failed'); return jsonify(error='Retry refund reconciliation'),503
        if event['type'] not in ('checkout.session.completed','checkout.session.async_payment_succeeded'): return jsonify(received=True)
        try:
            order=paid_order(event['data']['object'])
            if order:
                order['paid_at']=datetime.fromtimestamp(event['created'],timezone.utc).isoformat()
                # Insert once. Duplicate events must not restore a manually revoked purchase.
                db.table('bookstore_orders').upsert(order,on_conflict='session_id',ignore_duplicates=True).execute()
                if not event.get('livemode',True) and order.get('payment_intent'):
                    sync_refunds(db,stripe,order['payment_intent'])
            return jsonify(received=True)
        except (ValueError,KeyError):
            current_app.logger.exception('Unexpected bookstore payment'); return jsonify(error='Unexpected payment'),400
        except Exception:
            current_app.logger.exception('Bookstore fulfillment failed'); return jsonify(error='Retry fulfillment'),503
    @bp.get('/reader/<book>')
    def reader(book):
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        if book not in BOOKS: return jsonify(error='Not found'),404
        try:
            if not db.rpc('bookstore_mark_content',{'p_uid':str(u.id),'p_book':book}).execute().data: return jsonify(error='Purchase required or refund pending.'),403
            # Read privately on the server; never navigate the browser to a storage URL.
            raw=db.storage.from_('bookstore-private').download(f'{book}/reader.json')
            document=json.loads(raw)
            if not isinstance(document,dict) or not isinstance(document.get('sections'),list) or not document['sections']:
                raise ValueError('Invalid reader document')
            return jsonify(document)
        except Exception:
            current_app.logger.exception('Bookstore reader failed'); return jsonify(error='Online reader temporarily unavailable.'),503

    @bp.get('/access/<book>/<fmt>')
    def access(book,fmt):
        u=user()
        if not u: return jsonify(error='Sign in first.'),401
        if book not in BOOKS or fmt not in ('pdf','epub','reader'): return jsonify(error='Not found'),404
        try:
            if not db.rpc('bookstore_mark_content',{'p_uid':str(u.id),'p_book':book}).execute().data: return jsonify(error='Purchase required or refund pending.'),403
            path=f'{book}/'+('reader.json' if fmt=='reader' else f'{book}.{fmt}')
            result=db.storage.from_('bookstore-private').create_signed_url(path,120,{'download':True} if fmt!='reader' else {})
            url=result.get('signedURL') or result.get('signedUrl')
            if not url: raise RuntimeError('Missing signed URL')
            return jsonify(url=url)
        except Exception:
            current_app.logger.exception('Bookstore access failed'); return jsonify(error='Book file temporarily unavailable.'),503
    return bp
