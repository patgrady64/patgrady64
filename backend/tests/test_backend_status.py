import os
import unittest
from unittest.mock import Mock, patch

from backend_status import CachedDatabaseCheck, create_backend_status
from flask import Flask


class BackendStatusTests(unittest.TestCase):
    def setup_client(self, probe, registered=True):
        app = Flask(__name__)
        app.testing = True
        if registered:
            app.add_url_rule('/api/apps/inquiry', 'apps', lambda: '', methods=['POST'])
            app.add_url_rule('/api/books/inquiry', 'books', lambda: '', methods=['POST'])
        app.register_blueprint(create_backend_status(probe))
        return app.test_client()

    def test_liveness_does_not_probe_database(self):
        probe = Mock(side_effect=RuntimeError('offline'))
        response = self.setup_client(probe).get('/api/health')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json['status'], 'responding')
        probe.assert_not_called()

    @patch.dict(os.environ, {'PGDEVHOUSE_INQUIRY_APP_PASSWORD': 'private-secret'})
    def test_ready_does_not_claim_email_verified_or_expose_secret(self):
        probe = Mock()
        client = self.setup_client(probe)
        response = client.get('/api/health/ready')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json['ready'])
        self.assertEqual(response.json['inquiries']['email_delivery'], 'unverified')
        page = client.get('/')
        self.assertEqual(page.status_code, 200)
        self.assertIn(b'Readiness checks passed', page.data)
        self.assertIn(b'delivery unverified', page.data)
        self.assertNotIn(b'private-secret', response.data + page.data)
        self.assertEqual(page.headers['Cache-Control'], 'no-store')
        self.assertIn("frame-ancestors 'none'", page.headers['Content-Security-Policy'])
        probe.assert_called_once()

    @patch.dict(os.environ, {'PGDEVHOUSE_INQUIRY_APP_PASSWORD': ' '})
    def test_missing_email_config_is_not_ready(self):
        response = self.setup_client(Mock()).get('/api/health/ready')
        self.assertEqual(response.status_code, 503)
        self.assertFalse(response.json['inquiries']['email_configured'])

    @patch.dict(os.environ, {'PGDEVHOUSE_INQUIRY_APP_PASSWORD': 'configured'})
    def test_database_failure_is_sanitized_and_page_still_loads(self):
        client = self.setup_client(Mock(side_effect=RuntimeError('sensitive upstream error')))
        response = client.get('/api/health/ready')
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json['database']['status'], 'unavailable')
        page = client.get('/')
        self.assertEqual(page.status_code, 200)
        self.assertIn(b'Attention needed', page.data)
        self.assertNotIn(b'sensitive upstream error', response.data + page.data)

    @patch.dict(os.environ, {'PGDEVHOUSE_INQUIRY_APP_PASSWORD': 'configured'})
    def test_missing_inquiry_route_is_not_ready(self):
        response = self.setup_client(Mock(), registered=False).get('/api/health/ready')
        self.assertEqual(response.status_code, 503)
        self.assertFalse(response.json['inquiries']['routes_registered'])

    def test_probe_cache_expires_and_recovers(self):
        clock = Mock(return_value=0)
        probe = Mock(side_effect=[RuntimeError('offline'), None])
        cache = CachedDatabaseCheck(probe, clock=clock)
        self.assertEqual(cache.check()['status'], 'unavailable')
        clock.return_value = 59
        self.assertEqual(cache.check()['status'], 'unavailable')
        clock.return_value = 60
        self.assertEqual(cache.check()['status'], 'reachable')
        self.assertEqual(probe.call_count, 2)


if __name__ == '__main__':
    unittest.main()
