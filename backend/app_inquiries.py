"""Fixed-recipient Android app inquiries; no bookstore or account access."""
import json
import logging
import os
import re
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
import threading
import time
from collections import deque
from email.message import EmailMessage

INBOX = 'pgdevhouse@gmail.com'
APPS = {'SinceWhen', 'PicRoulette', 'DueWhen', 'Multiple apps / General inquiry'}
BOOKS = {'Lumen Grove', 'No Fixed Address', 'Method Over Magic', 'The Quiet Rebuild', 'No Clean Hands', 'PGDevHouse Fiction Collection', 'General book inquiry'}
EMAIL = re.compile(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+\Z")


def validate_inquiry(data, category="app"):
    if not isinstance(data, dict):
        raise ValueError('Invalid inquiry.')
    result = {}
    for key, minimum, maximum in [('name', 1, 100), ('email', 3, 254), ('app', 1, 50), ('message', 5, 2000)]:
        value = data.get(key)
        if not isinstance(value, str) or not minimum <= len(value.strip()) <= maximum:
            raise ValueError('Please complete all fields within the stated limits.')
        result[key] = value.strip()
    if any(c in result['name'] for c in '\r\n\x00') or '\x00' in result['message']:
        raise ValueError('Invalid characters in inquiry.')
    if not EMAIL.fullmatch(result['email']):
        raise ValueError('Please enter a valid email address.')
    if result['app'] not in (BOOKS if category == 'book' else APPS):
        raise ValueError('Please select a valid title.')
    if data.get('website'):
        raise ValueError('Unable to accept this inquiry.')
    return result


class InquiryLimiter:
    """Bounded process-local hourly limits; no trust in forwarded IP headers."""
    def __init__(self, clock=time.monotonic):
        self.clock = clock
        self.events = deque()
        self.lock = threading.Lock()

    def allow(self, address):
        with self.lock:
            now = self.clock()
            while self.events and self.events[0][0] <= now - 3600:
                self.events.popleft()
            if len(self.events) >= 30 or sum(ip == address for _, ip in self.events) >= 5:
                return False
            self.events.append((now, address))
            return True


def build_message(fields, category="app"):
    email = EmailMessage()
    email['From'] = INBOX
    email['To'] = INBOX
    email['Reply-To'] = fields['email']
    email['Subject'] = f'PGDevHouse {category} inquiry: ' + fields['app']
    email.set_content('Name: {name}\nEmail: {email}\nInterest: {app}\n\nMessage:\n{message}\n'.format(**fields))
    return email


FORM_ID_PATTERN = re.compile(r'[A-Za-z0-9]{4,64}\Z')


def inquiry_form_id():
    value = os.getenv('PGDEVHOUSE_FORMSPREE_FORM_ID', '').strip()
    return value if FORM_ID_PATTERN.fullmatch(value) else ''


class InquiryDeliveryError(Exception):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def send_inquiry(fields, form_id, category="app"):
    """Forward only validated fields to the configured Formspree form over HTTPS.

    The destination email is controlled by the form owner in Formspree, not
    by any visitor-supplied field. Never retry automatically after a timeout.
    """
    if not FORM_ID_PATTERN.fullmatch(form_id):
        raise InquiryDeliveryError('Invalid form configuration')
    payload = {'name': fields['name'], 'email': fields['email'],
               'interest': fields['app'], 'category': category,
               'message': fields['message'],
               'subject': f'PGDevHouse {category} inquiry: ' + fields['app']}
    request = Request('https://formspree.io/f/' + form_id,
                      data=json.dumps(payload).encode('utf-8'),
                      headers={'Content-Type': 'application/json',
                               'Accept': 'application/json',
                               'Referer': 'https://pgdevhouse.vercel.app/'},
                      method='POST')
    try:
        with build_opener(NoRedirect()).open(request, timeout=10) as response:
            result = json.loads(response.read(65536))
            if not 200 <= response.status < 300 or not isinstance(result, dict) or result.get('ok') is not True:
                logging.getLogger(__name__).warning(
                    'Inquiry HTTPS provider did not confirm acceptance (HTTP %s)', response.status)
                raise InquiryDeliveryError('Provider did not confirm acceptance')
    except HTTPError as exc:
        logging.getLogger(__name__).warning('Inquiry HTTPS provider returned HTTP %s', exc.code)
        exc.close()
        raise InquiryDeliveryError('Provider rejected inquiry') from None
    except (URLError, OSError, ValueError) as exc:
        logging.getLogger(__name__).warning('Inquiry HTTPS request failed: %s', type(exc).__name__)
        raise InquiryDeliveryError('Provider connection failed') from None


def create_app_inquiries():
    from flask import Blueprint, current_app, jsonify, request
    bp = Blueprint('app_inquiries', __name__)
    limiter = InquiryLimiter()

    @bp.post('/api/apps/inquiry')
    def app_inquiry():
        return inquiry('app')

    @bp.post('/api/books/inquiry')
    def book_inquiry():
        return inquiry('book')

    def inquiry(category):
        if not request.is_json:
            return jsonify(error='JSON inquiry required.'), 415
        # Reject large or unbounded submissions before reading or parsing them.
        if request.content_length is None or request.content_length > 16384:
            return jsonify(error='Inquiry is too large.'), 413
        try:
            fields = validate_inquiry(json.loads(request.stream.read(16385)), category)
        except (ValueError, UnicodeError):
            return jsonify(error='Please check your name, email, selection and message.'), 400
        form_id = inquiry_form_id()
        if not form_id:
            return jsonify(error='The inquiry service is not configured yet. Please email pgdevhouse@gmail.com directly.'), 503
        if not limiter.allow(request.remote_addr or 'unknown'):
            return jsonify(error='Too many inquiries. Please try again later or email us directly.'), 429
        try:
            send_inquiry(fields, form_id, category)
        except InquiryDeliveryError as exc:
            # Never log credentials or the contents of visitor inquiries.
            current_app.logger.warning('App inquiry delivery failed: %s', type(exc).__name__)
            return jsonify(error='Unable to send your inquiry right now. Please try again or email us directly.'), 503
        return jsonify(sent=True)

    return bp
