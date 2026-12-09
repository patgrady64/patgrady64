import unittest
import smtplib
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
        with patch('app_inquiries.smtplib.SMTP') as factory:
            smtp=factory.return_value
            smtp.send_message.return_value={}
            send_inquiry(validate_inquiry(self.fields), 'test-secret')
            factory.assert_called_once_with('smtp.gmail.com', 587, timeout=10)
            self.assertEqual([c[0] for c in smtp.method_calls], ['ehlo', 'starttls', 'ehlo', 'login', 'send_message', 'quit', 'close'])
            smtp.login.assert_called_once_with(INBOX, 'test-secret')
            self.assertEqual(smtp.send_message.call_args.kwargs['to_addrs'], [INBOX])

    def test_tls_failure_does_not_authenticate(self):
        with patch('app_inquiries.smtplib.SMTP') as factory:
            smtp = factory.return_value
            smtp.starttls.side_effect = smtplib.SMTPServerDisconnected('private detail')
            with self.assertLogs('app_inquiries', level='WARNING') as logs:
                with self.assertRaises(smtplib.SMTPServerDisconnected):
                    send_inquiry(validate_inquiry(self.fields), 'test-secret')
            self.assertIn('stage starttls failed: SMTPServerDisconnected', logs.output[0])
            self.assertNotIn('private detail', logs.output[0])
            smtp.login.assert_not_called()
            smtp.send_message.assert_not_called()
            smtp.close.assert_called_once()

    def test_quit_failure_after_acceptance_is_not_delivery_failure(self):
        with patch('app_inquiries.smtplib.SMTP') as factory:
            smtp = factory.return_value
            smtp.send_message.return_value = {}
            smtp.quit.side_effect = smtplib.SMTPServerDisconnected('closed')
            send_inquiry(validate_inquiry(self.fields), 'test-secret')
            smtp.send_message.assert_called_once()
            smtp.close.assert_called_once()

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
