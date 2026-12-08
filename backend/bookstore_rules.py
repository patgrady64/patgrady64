"""Server-authoritative USD prices in cents; no browser-provided prices."""
from uuid import UUID

BOOKS = {
    'lumen-grove': ('Lumen Grove', 999),
    'no-fixed-address': ('No Fixed Address', 999),
    'method-over-magic': ('Method Over Magic', 1499),
}
BUNDLE = 'fiction-collection'
FICTION = {'lumen-grove', 'no-fixed-address'}
PRODUCTS = {**{k: (v[0], v[1], [k]) for k,v in BOOKS.items()}, BUNDLE: ('PGDevHouse Fiction Collection', 1499, sorted(FICTION))}

def cart(items):
    if not isinstance(items,list) or not items or len(items)>4 or any(not isinstance(i,str) or i not in PRODUCTS for i in items):
        raise ValueError('Invalid cart')
    selected=set(items)
    if BUNDLE in selected or FICTION <= selected:
        selected=(selected-FICTION)|{BUNDLE}
    skus=sorted(selected)
    titles=sorted({book for sku in skus for book in PRODUCTS[sku][2]})
    return skus,titles,sum(PRODUCTS[sku][1] for sku in skus)

# Stripe's permanent-download ebook classification, for the current digital catalog.
EBOOK_TAX_CODE = 'txcd_10302000'


def checkout_tax_options(skus, tax_enabled):
    """Build server-controlled line items and version the fulfillment rules."""
    items = []
    for sku in skus:
        price = {'currency': 'usd', 'product_data': {'name': PRODUCTS[sku][0]},
                 'unit_amount': PRODUCTS[sku][1]}
        if tax_enabled:
            price['product_data']['tax_code'] = EBOOK_TAX_CODE
            price['tax_behavior'] = 'exclusive'
        items.append({'price_data': price, 'quantity': 1})
    options = {'line_items': items}
    if tax_enabled:
        options.update(automatic_tax={'enabled': True},
                       billing_address_collection='required', customer_creation='always')
    return ('pgdevhouse-v2-tax' if tax_enabled else 'pgdevhouse-v1'), options


def paid_order(session):
    if session.get('payment_status') != 'paid' or session.get('mode') != 'payment':
        return None
    meta = session.get('metadata') or {}
    store = meta.get('store')
    if store not in ('pgdevhouse-v1', 'pgdevhouse-v2-tax'):
        return None
    uid = str(UUID(meta['user_id']))
    skus, titles, subtotal = cart(meta['skus'].split(','))
    if session.get('currency') != 'usd' or session.get('amount_subtotal') != subtotal:
        raise ValueError('Unexpected payment subtotal/currency')
    if session.get('client_reference_id') != uid:
        raise ValueError('Mismatched customer')
    tax = 0
    if store == 'pgdevhouse-v2-tax':
        automatic = session.get('automatic_tax') or {}
        details = session.get('total_details') or {}
        tax = details.get('amount_tax')
        if automatic.get('enabled') is not True or automatic.get('status') != 'complete':
            raise ValueError('Automatic tax not completed')
        if type(tax) is not int or tax < 0:
            raise ValueError('Invalid tax amount')
        if details.get('amount_discount') != 0 or details.get('amount_shipping') != 0:
            raise ValueError('Unexpected discount or shipping')
    total = subtotal + tax
    if session.get('amount_total') != total:
        raise ValueError('Unexpected payment total')
    return {'session_id': session['id'], 'user_id': uid, 'book_ids': titles,
            'amount_cents': total, 'subtotal_cents': subtotal, 'tax_cents': tax,
            'currency': 'usd', 'payment_intent': session.get('payment_intent')}
