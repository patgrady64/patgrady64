import {useEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {BOOKS,BUNDLE} from './catalog';
import '../pages/AndroidApps.css';
const PRODUCTS=[...BOOKS,BUNDLE];
const emptyForm = () => ({ name: '', email: '', app: '', message: '', website: '' });
const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export default function BookInquiry() {
  const [fields, setFields] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);
  function update(event) { const {name, value} = event.target; setFields(old => ({...old, [name]: value})); }
  const location = useLocation();
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('inquiry');
    const selected = PRODUCTS.find(book => book.id === id);
    if (selected) setFields(old => ({...old, app: selected.title}));
    if (location.hash === '#book-inquiry') document.getElementById('book-inquiry')?.scrollIntoView({block:'start'});
  }, [location.search, location.hash]);
  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true); setNotice(null);
    try {
      const response = await fetch(`${API}/api/books/inquiry`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(fields)});
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.sent !== true) throw new Error(result.error || 'Your inquiry could not be sent. Please try again.');
      setFields(emptyForm());
      setNotice({ok:true, text:'Thank you! Your inquiry has been sent to PGDevHouse.'});
    } catch (error) {
      setNotice({ok:false, text: error.message === 'Failed to fetch' ? 'The contact service is unavailable. Please try again or email us directly.' : error.message});
    } finally { setSending(false); }
  }
  return (
    <section id="book-inquiry" className="android-inquiry" aria-labelledby="book-inquiry-heading">
      <div className="android-inquiry-intro"><span className="section-kicker">GET IN TOUCH</span><h2 id="book-inquiry-heading">Want more information?</h2><p>Fill out the form to ask about a book, release dates, availability or future updates. Your message is delivered to PGDevHouse through our contact service.</p><p>Prefer email? <a href="mailto:pgdevhouse@gmail.com">pgdevhouse@gmail.com</a></p></div>
      <form onSubmit={submit} className="android-inquiry-form">
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} value={fields.name} onChange={update}/></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={update}/></label>
        <label>Which book are you interested in?<select name="app" required value={fields.app} onChange={update}><option value="">Select a book</option>{PRODUCTS.map(book => <option key={book.id}>{book.title}</option>)}<option>General book inquiry</option></select></label>
        <label>Your message<textarea name="message" required minLength={5} maxLength={2000} rows={5} value={fields.message} onChange={update}/></label>
        <div className="android-inquiry-trap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={update}/></label></div>
        <p className="android-inquiry-privacy">Your name, email address, selection and message are processed through Formspree and delivered to PGDevHouse by email so we can respond. Please do not include sensitive information. Read our <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice (opens in a new tab)</a>.</p>
        <button className="button button-primary" type="submit" disabled={sending}>{sending?'Sending…':'Send inquiry'}</button>
        {notice && <p className={`android-inquiry-notice ${notice.ok?'success':'error'}`} role={notice.ok?'status':'alert'}>{notice.text}</p>}
      </form>
    </section>
  );
}
