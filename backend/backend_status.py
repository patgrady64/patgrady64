"""Public, read-only service status. Never sends mail or exposes configuration values."""
from app_inquiries import inquiry_form_id
import time
from datetime import datetime, timezone
from threading import Lock

from flask import Blueprint, current_app, jsonify, make_response, render_template_string


class CachedDatabaseCheck:
    """Limit read-only probes per warm process; this is not a shared rate limiter."""
    def __init__(self, probe, clock=time.monotonic, ttl=60):
        self.probe = probe
        self.clock = clock
        self.ttl = ttl
        self.lock = Lock()
        self.result = None
        self.expires = 0

    def check(self):
        with self.lock:
            if self.result is None or self.clock() >= self.expires:
                try:
                    self.probe()
                    status = 'reachable'
                except Exception:
                    # Public status must never contain upstream error text or data.
                    status = 'unavailable'
                self.result = {'status': status, 'checked_at': datetime.now(timezone.utc).isoformat(timespec='seconds')}
                self.expires = self.clock() + self.ttl
            return dict(self.result)


PAGE = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>PGDevHouse | Backend Status</title>
<style>
:root{color-scheme:dark;--bg:#0b1220;--panel:#121d2d;--line:#2a394d;--text:#f1f5f9;--muted:#a8b7ca;--good:#86efac;--warn:#fcd34d;--bad:#fda4af}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#1b2b43 0, var(--bg) 55%);color:var(--text);font:16px/1.6 system-ui,-apple-system,sans-serif;min-height:100vh}main{max-width:960px;margin:auto;padding:48px 24px 32px}header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.brand{font-weight:750;letter-spacing:.05em}a{color:#93c5fd;text-underline-offset:4px}h1{font-size:clamp(2rem,5vw,3.3rem);line-height:1.13;margin:40px 0 12px;letter-spacing:-.035em}h2{font-size:1.12rem;margin:0 0 10px}p{margin:0 0 12px;color:var(--muted)}.hero,.tile,.details{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:23px}.hero{margin:26px 0 18px}.eyebrow{font-size:.75rem;text-transform:uppercase;letter-spacing:.15em;color:var(--muted);font-weight:700}.state{font-size:1.5rem;font-weight:750;display:flex;align-items:center;gap:10px;margin:6px 0}.dot{width:10px;height:10px;border-radius:50%;background:currentColor;display:inline-block}.good{color:var(--good)}.warn{color:var(--warn)}.bad{color:var(--bad)}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.tile p:last-child{margin:0}.details{margin-top:18px}.links{display:flex;gap:16px;flex-wrap:wrap}.button{display:inline-block;border:1px solid #486181;background:#1d3049;color:var(--text);border-radius:9px;padding:9px 14px;text-decoration:none;font-weight:650}.button:hover{background:#2a4161}.small{font-size:.85rem}.pill{font-size:.85rem;font-weight:700;display:block;margin-bottom:8px}footer{margin-top:24px;color:var(--muted);font-size:.8rem}code{overflow-wrap:anywhere}a:focus-visible{outline:2px solid #93c5fd;outline-offset:4px}@media(max-width:620px){main{padding:28px 16px}.grid{grid-template-columns:1fr}.hero,.tile,.details{padding:18px}h1{margin-top:28px}}
</style></head><body><main>
<header><span class="brand">PGDevHouse / API</span><a href="https://pgdevhouse.vercel.app">Main website ↗</a></header>
<h1>Backend status</h1><p>Service availability and readiness for the PGDevHouse website.</p>
<section class="hero" aria-label="Overall status"><div class="eyebrow">Readiness</div>
{% if health.ready %}<div class="state good"><span class="dot"></span> Readiness checks passed</div><p>The API is responding, the database probe passed and the inquiry forms are configured.</p>
{% else %}<div class="state warn"><span class="dot"></span> Attention needed</div><p>The API is responding, but at least one readiness check has not passed.</p>{% endif %}
<p class="small">Report generated: {{ health.checked_at }} · UTC</p><a class="button" href="/">Refresh status</a></section>
<section class="grid" aria-label="Service checks">
<article class="tile"><h2>Flask API</h2><span class="pill good">● Responding</span><p>This page was rendered by the backend. Use the liveness endpoint to check the API independently.</p></article>
<article class="tile"><h2>Supabase database</h2>{% if health.database.status == 'reachable' %}<span class="pill good">● Read check passed</span>{% else %}<span class="pill bad">● Read check failed</span>{% endif %}<p>A read-only request to the projects table; no records are displayed or modified.</p><p class="small">Last probe: {{ health.database.checked_at }} · UTC. Cached for up to 60 seconds per instance.</p></article>
<article class="tile"><h2>Apps and Books inquiries</h2>{% if health.inquiries.routes_registered %}<span class="pill good">● Routes registered</span>{% else %}<span class="pill bad">● Route missing</span>{% endif %}<p>Checks that both form submission endpoints are registered. Does not submit a form.</p></article>
<article class="tile"><h2>Inquiry email delivery</h2>{% if health.inquiries.email_configured %}<span class="pill warn">● Configured · delivery unverified</span>{% else %}<span class="pill bad">● Not configured</span>{% endif %}<p>Formspree HTTPS delivery. This dashboard checks configuration only; no inquiry is sent. Verify actual delivery by submitting a form on the main website.</p></article>
</section>
<section class="details"><h2>API resources</h2><p>Machine-readable checks for development and monitoring. Readiness returns HTTP 503 when a required check fails.</p><div class="links"><a href="/api/health">Liveness JSON</a><a href="/api/health/ready">Readiness JSON</a><a href="/api/bookstore/status">Bookstore settings JSON</a></div><p class="small" style="margin-top:14px">Bookstore settings are feature flags, not a payment connectivity test. This dashboard does not check all database tables, frontend configuration, Stripe or actual inbox delivery.</p></section>
<footer>PGDevHouse · Public read-only status · No credentials, visitor data or internal error details are displayed.</footer>
</main></body></html>'''


def create_backend_status(probe, clock=time.monotonic):
    bp = Blueprint('backend_status', __name__)
    database = CachedDatabaseCheck(probe, clock=clock)

    def readiness():
        routes = {rule.rule for rule in current_app.url_map.iter_rules() if 'POST' in rule.methods}
        registered = {'/api/apps/inquiry', '/api/books/inquiry'} <= routes
        configured = bool(inquiry_form_id())
        db = database.check()
        return {'service': 'PGDevHouse API', 'ready': db['status'] == 'reachable' and registered and configured,
                'api': 'responding', 'database': db,
                'inquiries': {'routes_registered': registered, 'email_configured': configured, 'email_provider': 'formspree', 'email_delivery': 'unverified'},
                'checked_at': datetime.now(timezone.utc).isoformat(timespec='seconds')}

    @bp.after_request
    def status_headers(response):
        response.headers['Cache-Control'] = 'no-store'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Robots-Tag'] = 'noindex, nofollow'
        return response

    @bp.get('/')
    def dashboard():
        response = make_response(render_template_string(PAGE, health=readiness()))
        response.headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        return response

    @bp.get('/api/health')
    def liveness():
        return jsonify(service='PGDevHouse API', status='responding')

    @bp.get('/api/health/ready')
    def ready():
        report = readiness()
        return jsonify(report), 200 if report['ready'] else 503

    return bp
