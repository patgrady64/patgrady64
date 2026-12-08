import unittest
from datetime import datetime, timezone, timedelta
from unittest.mock import patch, Mock
from bookstore_refunds import eligibility, refund_enabled, sync_refunds

class RefundTests(unittest.TestCase):
    def setUp(self):
        self.now=datetime(2026,12,8,12,tzinfo=timezone.utc)
        self.row=dict(session_id='cs_test_example',paid_at=self.now.isoformat(),refund_state='none',revoked=False,first_content_access_at=None,refunded_cents=0)
    def eligible(self, seconds=0, **overrides):
        return eligibility(dict(self.row,**overrides),self.now+timedelta(seconds=seconds),True)['eligible']
    def test_boundary(self):
        self.assertTrue(self.eligible(0));self.assertTrue(self.eligible(119));self.assertFalse(self.eligible(120));self.assertFalse(self.eligible(-1))
    def test_content(self):
        self.assertFalse(self.eligible(1,first_content_access_at=self.now.isoformat()))
    def test_noneligible(self):
        for changes in ({'paid_at':None},{'session_id':'cs_live_example'},{'revoked':True},{'refund_state':'processing'},{'refund_state':'refunded'},{'refunded_cents':1}):
            with self.subTest(changes=changes): self.assertFalse(self.eligible(1,**changes))
    def test_switch(self):
        with patch.dict('os.environ',{'BOOKSTORE_REFUNDS_ENABLED':'true','STRIPE_SECRET_KEY':'sk_test_dummy'}): self.assertTrue(refund_enabled())
        with patch.dict('os.environ',{'BOOKSTORE_REFUNDS_ENABLED':'true','STRIPE_SECRET_KEY':'sk_live_dummy'}): self.assertFalse(refund_enabled())
        self.assertFalse(eligibility(self.row,self.now,False)['eligible'])
    def test_sync_full(self):
        db=Mock();stripe=Mock();table=db.table.return_value
        table.select.return_value.eq.return_value.execute.return_value.data=[dict(session_id='cs_test_example',amount_cents=1059,refund_state='processing',revoked=False)]
        stripe.Refund.list.return_value.auto_paging_iter.return_value=iter([dict(status='succeeded',amount=1059)])
        with patch.dict('os.environ',{'STRIPE_SECRET_KEY':'sk_test_dummy'}): sync_refunds(db,stripe,'pi_example')
        table.update.assert_called_once_with(dict(refund_state='refunded',refunded_cents=1059,revoked=True))
    def test_pending_not_revoked(self):
        db=Mock();stripe=Mock();table=db.table.return_value
        table.select.return_value.eq.return_value.execute.return_value.data=[dict(session_id='cs_test_example',amount_cents=1059,refund_state='processing',revoked=False)]
        stripe.Refund.list.return_value.auto_paging_iter.return_value=iter([dict(status='pending',amount=1059)])
        with patch.dict('os.environ',{'STRIPE_SECRET_KEY':'sk_test_dummy'}): sync_refunds(db,stripe,'pi_example')
        table.update.assert_called_once_with(dict(refund_state='processing',refunded_cents=0))
