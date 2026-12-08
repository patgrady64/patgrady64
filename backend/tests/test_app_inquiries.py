import unittest
from unittest.mock import patch
from app_inquiries import INBOX, InquiryLimiter, build_message, send_inquiry, validate_inquiry

class InquiryTests(unittest.TestCase):
    def setUp(self):
        self.fields = dict(name='Test Customer', email='customer@example.com', app='PicRoulette', message='Can you tell me more?', website='')

    def test_valid(self):
        self.assertEqual(validate_inquiry(self.fields)['app'], 'PicRoulette')

    def test_unlisted_app(self):
        with self.assertRaises(ValueError):
            validate_inquiry(dict(self.fields, app='PocketSeal'))

    def test_header_injection(self):
        with self.assertRaises(ValueError):
            validate_inquiry(dict(self.fields, email='a@example.com\nBcc: b@example.com'))

    def test_honeypot(self):
        with self.assertRaises(ValueError):
            validate_inquiry(dict(self.fields, website='spam'))

    def test_limits(self):
        for changes in ({'message':'x'*2001}, {'name':' '}, {'email':'not an email'}, {'app':[]}, {'message':None}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                validate_inquiry(dict(self.fields, **changes))

    def test_fixed_recipient_and_reply_to(self):
        message=build_message(validate_inquiry(dict(self.fields, to='evil@example.com')))
        self.assertEqual(message['To'], INBOX)
        self.assertEqual(message['From'], INBOX)
        self.assertEqual(message['Reply-To'], self.fields['email'])

    def test_mock_delivery(self):
        with patch('app_inquiries.smtplib.SMTP_SSL') as factory:
            smtp=factory.return_value.__enter__.return_value
            smtp.send_message.return_value={}
            send_inquiry(validate_inquiry(self.fields), 'test-secret')
            smtp.login.assert_called_once_with(INBOX, 'test-secret')
            self.assertEqual(smtp.send_message.call_args.kwargs['to_addrs'], [INBOX])

    def test_rate_limits(self):
        clock=[0]
        limiter=InquiryLimiter(lambda:clock[0])
        self.assertTrue(all(limiter.allow('a') for _ in range(5)))
        self.assertFalse(limiter.allow('a'))
        self.assertTrue(all(limiter.allow(str(i)) for i in range(25)))
        self.assertFalse(limiter.allow('different'))
        clock[0]=3600
        self.assertTrue(limiter.allow('a'))

if __name__ == '__main__':
    unittest.main()
