import unittest
from unittest.mock import Mock
from bookstore_admin import admin_allowed, order_filters, sales_page

UID='12345678-1234-1234-1234-123456789abc'
class AdminTests(unittest.TestCase):
    def test_allowlist(self):
        self.assertTrue(admin_allowed(UID, 'other, '+UID+' '))
        self.assertFalse(admin_allowed('other-user', UID))
        self.assertFalse(admin_allowed(None, UID))
        self.assertFalse(admin_allowed(UID, ''))
        self.assertFalse(admin_allowed(UID, UID+'x'))
    def test_filters(self):
        f=order_filters(dict(q=UID, page='2', book='lumen-grove',status='revoked',**{'from':'2026-12-01','to':'2026-12-08'}))
        self.assertEqual(f['field'],'user_id'); self.assertEqual(f['page'],2)
        self.assertEqual(f['start'],'2026-12-01T00:00:00Z'); self.assertEqual(f['end'],'2026-12-09T00:00:00Z')
        self.assertEqual(order_filters({'q':'pi_example'})['field'],'payment_intent')
        self.assertEqual(order_filters({'q':'cs_test_example'})['field'],'session_id')
    def test_invalid_filters(self):
        for args in [{'page':'0'},{'page':'bad'},{'q':'someone@example.com'},{'book':'unknown'},{'status':'other'},{'from':'yesterday'},{'from':'2026-12-09','to':'2026-12-08'}]:
            with self.subTest(args=args),self.assertRaises(ValueError): order_filters(args)
    def test_paged_read(self):
        db=Mock();q=db.table.return_value.select.return_value
        for method in ('eq','contains','gte','lt','order','range'): getattr(q,method).return_value=q
        q.execute.return_value=Mock(data=[{'session_id':'cs_test_example'}],count=51)
        result=sales_page(db,{'page':'2','book':'lumen-grove','status':'revoked','q':UID})
        q.range.assert_called_once_with(50,99);q.contains.assert_called_once_with('book_ids',['lumen-grove'])
        q.eq.assert_any_call('user_id',UID);q.eq.assert_any_call('revoked',True)
        self.assertEqual(result['total'],51);self.assertEqual(result['orders'][0]['session_id'],'cs_test_example')
        db.table.assert_called_once_with('bookstore_orders')
if __name__=='__main__': unittest.main()
