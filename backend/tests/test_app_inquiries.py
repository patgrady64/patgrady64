import unittest
import json
import os
from urllib.error import HTTPError, URLError
from unittest.mock import patch, Mock
from app_inquiries import INBOX, InquiryLimiter, build_message, send_inquiry, validate_inquiry, InquiryDeliveryError, create_app_inquiries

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
        with patch('app_inquiries.build_opener') as factory:
            response = factory.return_value.open.return_value.__enter__.return_value
            response.status = 200
            response.read.return_value = b'{"next":"/thanks","ok":true}'
            send_inquiry(validate_inquiry(self.fields), 'testform')
            request = factory.return_value.open.call_args.args[0]
            self.assertEqual(request.full_url, 'https://formspree.io/f/testform')
            self.assertEqual(request.get_method(), 'POST')
            self.assertEqual(request.get_header('Accept'), 'application/json')
            self.assertEqual(request.get_header('Content-type'), 'application/json')
            self.assertEqual(request.get_header('Referer'), 'https://pgdevhouse.vercel.app/')
            payload = json.loads(request.data)
            self.assertEqual(payload['email'], self.fields['email'])
            self.assertEqual(payload['subject'], 'PGDevHouse app inquiry: PicRoulette')
            self.assertNotIn('to', payload)

    def test_provider_http_error_is_sanitized(self):
        with patch('app_inquiries.build_opener') as factory:
            factory.return_value.open.side_effect = HTTPError('https://formspree.io/f/testform', 429, 'private details', {}, None)
            with self.assertLogs('app_inquiries', level='WARNING') as logs:
                with self.assertRaises(InquiryDeliveryError):
                    send_inquiry(validate_inquiry(self.fields), 'testform')
            self.assertIn('HTTP 429', logs.output[0])
            self.assertNotIn('private details', logs.output[0])

    def test_provider_no_confirmation(self):
        with patch('app_inquiries.build_opener') as factory:
            response = factory.return_value.open.return_value.__enter__.return_value
            response.status = 200
            for body in (b'{"ok":false}', b'{}', b'<html>'):
                response.read.return_value = body
                with self.assertRaises(InquiryDeliveryError):
                    send_inquiry(validate_inquiry(self.fields), 'testform')

    def test_book_delivery_matches_confirmed_request(self):
        with patch('app_inquiries.build_opener') as factory:
            response = factory.return_value.open.return_value.__enter__.return_value
            response.status = 200
            response.read.return_value = b'{"next":"/thanks","ok":true}'
            fields = validate_inquiry(dict(self.fields, app='Lumen Grove'), 'book')
            send_inquiry(fields, 'testform', 'book')
            request = factory.return_value.open.call_args.args[0]
            self.assertEqual(request.get_header('Referer'), 'https://pgdevhouse.vercel.app/')
            self.assertEqual(json.loads(request.data), {
                'name': fields['name'], 'email': fields['email'],
                'interest': 'Lumen Grove', 'category': 'book',
                'message': fields['message'], 'subject': 'PGDevHouse book inquiry: Lumen Grove'})

    def test_invalid_form_id(self):
        with patch('app_inquiries.build_opener') as factory:
            with self.assertRaises(InquiryDeliveryError):
                send_inquiry(validate_inquiry(self.fields), '../bad')
            factory.assert_not_called()

    def client(self):
        from flask import Flask
        app = Flask(__name__)
        app.register_blueprint(create_app_inquiries())
        return app.test_client()

    @patch.dict(os.environ, {'PGDEVHOUSE_FORMSPREE_FORM_ID': 'testform'})
    @patch('app_inquiries.send_inquiry')
    def test_both_routes(self, send):
        client = self.client()
        for route, category, interest in [('apps', 'app', 'PicRoulette'), ('books', 'book', 'The Quiet Rebuild')]:
            result = client.post('/api/' + route + '/inquiry', json=dict(self.fields, app=interest))
            self.assertEqual(result.status_code, 200)
            self.assertTrue(result.json['sent'])
            self.assertEqual(send.call_args.args[1:], ('testform', category))

    @patch.dict(os.environ, {'PGDEVHOUSE_FORMSPREE_FORM_ID': ''})
    @patch('app_inquiries.send_inquiry')
    def test_missing_configuration(self, send):
        self.assertEqual(self.client().post('/api/apps/inquiry', json=self.fields).status_code, 503)
        send.assert_not_called()

    @patch.dict(os.environ, {'PGDEVHOUSE_FORMSPREE_FORM_ID': 'testform'})
    @patch('app_inquiries.send_inquiry', side_effect=InquiryDeliveryError('private details'))
    def test_route_failure(self, send):
        result = self.client().post('/api/apps/inquiry', json=self.fields)
        self.assertEqual(result.status_code, 503)
        self.assertNotIn(b'private details', result.data)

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
