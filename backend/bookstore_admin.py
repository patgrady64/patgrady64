"""Read-only sales dashboard helpers. Never authorize using client-supplied roles."""
from datetime import date, timedelta
from uuid import UUID
import re
from bookstore_rules import BOOKS

PAGE_SIZE = 50
ORDER_FIELDS = ('session_id,user_id,book_ids,subtotal_cents,tax_cents,amount_cents,'
                'currency,payment_intent,revoked,created_at,refund_state,refunded_cents,refund_id')


def admin_allowed(uid, configured):
    if not uid:
        return False
    return str(uid) in {value.strip() for value in (configured or '').split(',') if value.strip()}


def order_filters(args):
    try:
        page = int(args.get('page', '1'))
        if not 1 <= page <= 100000:
            raise ValueError()
        query = args.get('q', '').strip()
        if len(query) > 255:
            raise ValueError()
        field = None
        if query:
            if re.fullmatch(r'cs_(?:test|live)_[A-Za-z0-9_]+', query):
                field = 'session_id'
            elif re.fullmatch(r'pi_[A-Za-z0-9_]+', query):
                field = 'payment_intent'
            else:
                field, query = 'user_id', str(UUID(query))
        book = args.get('book', '')
        if book and book not in BOOKS:
            raise ValueError()
        status = args.get('status', '')
        if status not in ('', 'active', 'revoked'):
            raise ValueError()
        start = date.fromisoformat(args['from']) if args.get('from') else None
        end = date.fromisoformat(args['to']) if args.get('to') else None
        if start and end and start > end:
            raise ValueError()
        return dict(page=page, field=field, query=query, book=book, status=status,
                    start=start.isoformat() + 'T00:00:00Z' if start else None,
                    end=(end + timedelta(days=1)).isoformat() + 'T00:00:00Z' if end else None)
    except (ValueError, TypeError, OverflowError):
        raise ValueError('Invalid filters. Search using a full customer UUID, Checkout Session ID or PaymentIntent ID.') from None


def sales_page(db, args):
    filters = order_filters(args)
    query = db.table('bookstore_orders').select(ORDER_FIELDS, count='exact')
    if filters['field']:
        query = query.eq(filters['field'], filters['query'])
    if filters['book']:
        query = query.contains('book_ids', [filters['book']])
    if filters['status']:
        query = query.eq('revoked', filters['status'] == 'revoked')
    if filters['start']:
        query = query.gte('created_at', filters['start'])
    if filters['end']:
        query = query.lt('created_at', filters['end'])
    offset = (filters['page'] - 1) * PAGE_SIZE
    result = query.order('created_at', desc=True).order('session_id', desc=True).range(offset, offset + PAGE_SIZE - 1).execute()
    return dict(orders=result.data, total=result.count, page=filters['page'], page_size=PAGE_SIZE)
