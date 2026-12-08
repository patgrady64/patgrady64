import unittest
from copy import deepcopy
from bookstore_rules import cart, paid_order, checkout_tax_options, EBOOK_TAX_CODE

UID = '12345678-1234-1234-1234-123456789abc'

def session(tax=0, enabled=True, sku='lumen-grove'):
    subtotal = cart([sku])[2]
    return dict(id='cs_test_example', payment_status='paid', mode='payment',
                client_reference_id=UID, currency='usd', amount_subtotal=subtotal,
                amount_total=subtotal+tax, payment_intent='pi_example',
                metadata={'store':'pgdevhouse-v2-tax' if enabled else 'pgdevhouse-v1',
                          'user_id':UID, 'skus':sku},
                automatic_tax={'enabled':enabled, 'status':'complete' if enabled else None},
                total_details={'amount_tax':tax, 'amount_discount':0, 'amount_shipping':0})

class TaxTests(unittest.TestCase):
    def test_legacy(self):
        s = session(enabled=False)
        del s['automatic_tax'], s['total_details']
        o = paid_order(s)
        self.assertEqual((o['subtotal_cents'],o['tax_cents'],o['amount_cents']), (999,0,999))
    def test_positive_tax(self):
        o = paid_order(session(tax=60))
        self.assertEqual((o['subtotal_cents'],o['tax_cents'],o['amount_cents']), (999,60,1059))
        self.assertEqual(o['book_ids'],['lumen-grove'])
    def test_zero_tax(self):
        self.assertEqual(paid_order(session())['amount_cents'],999)
    def test_bundle(self):
        o=paid_order(session(tax=90,sku='fiction-collection'))
        self.assertEqual(o['book_ids'],['lumen-grove','no-fixed-address'])
        self.assertEqual(o['amount_cents'],1589)
    def test_wrong_amounts(self):
        for field,value in [('amount_subtotal',1),('amount_total',1),('currency','eur'),('client_reference_id','wrong')]:
            with self.subTest(field=field):
                s=session(tax=60);s[field]=value
                with self.assertRaises(ValueError): paid_order(s)
    def test_bad_tax_details(self):
        for field,value in [('amount_tax',-1),('amount_tax',None),('amount_tax',True),('amount_discount',1),('amount_shipping',1)]:
            with self.subTest(field=field,value=value):
                s=session();s['total_details'][field]=value
                with self.assertRaises(ValueError): paid_order(s)
    def test_missing_tax_details(self):
        s=session();del s['total_details']
        with self.assertRaises(ValueError): paid_order(s)
    def test_tax_incomplete(self):
        for value in ['failed','requires_location_inputs',None]:
            s=session();s['automatic_tax']['status']=value
            with self.assertRaises(ValueError): paid_order(s)
    def test_tax_disabled(self):
        s=session();s['automatic_tax']['enabled']=False
        with self.assertRaises(ValueError): paid_order(s)
    def test_legacy_rejects_extra_total(self):
        with self.assertRaises(ValueError): paid_order(session(tax=60,enabled=False))
    def test_ignored_events(self):
        s=session();s['payment_status']='unpaid';self.assertIsNone(paid_order(s))
        s=session();s['mode']='subscription';self.assertIsNone(paid_order(s))
        s=session();s['metadata']['store']='other';self.assertIsNone(paid_order(s))
    def test_tax_checkout_options(self):
        version,options=checkout_tax_options(['lumen-grove','method-over-magic'],True)
        self.assertEqual(version,'pgdevhouse-v2-tax')
        self.assertEqual(options['automatic_tax'],{'enabled':True})
        self.assertEqual(options['billing_address_collection'],'required')
        for line in options['line_items']:
            self.assertEqual(line['price_data']['tax_behavior'],'exclusive')
            self.assertEqual(line['price_data']['product_data']['tax_code'],EBOOK_TAX_CODE)
    def test_untaxed_checkout_options(self):
        version,options=checkout_tax_options(['lumen-grove'],False)
        self.assertEqual(version,'pgdevhouse-v1')
        self.assertNotIn('automatic_tax',options)
        self.assertEqual(options['line_items'][0]['price_data']['unit_amount'],999)

if __name__=='__main__': unittest.main()
