import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Link2, LockKeyhole } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaypal } from '@fortawesome/free-brands-svg-icons';
import { PAYPAL_PROFILE, SUGGESTED_AMOUNTS, donationUrl } from '../site/donations.js';
import './DonatePage.css';

function PixelHeart() {
  return (
    <div className="donate-art" aria-hidden="true">
      <svg viewBox="0 0 260 104" fill="none" shapeRendering="crispEdges">
        <path fill="#74dcff" d="M43 41h3v5h5v3h-5v5h-3v-5h-5v-3h5zM206 61h3v4h4v3h-4v4h-3v-4h-4v-3h4zM69 78h4v4h-4zM228 35h3v3h-3z"/>
        <path fill="#ffc8d5" d="M202 14h4v6h6v4h-6v6h-4v-6h-6v-4h6zM65 21h4v4h-4zM22 71h3v3h-3zM183 85h4v4h-4z"/>
        <g className="donate-heart" transform="translate(78 8) scale(8)">
          <path fill="#a82e68" d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1z"/>
          <path fill="#fa527c" d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z"/>
          <path fill="#ff89a1" d="M0 2h1V1h1V0h3v1h1v1H5V1H2v1H1v3H0zM7 1h1V0h3v1h1v1h-1V1H8v1H7z"/>
          <path fill="#ffd2dd" d="M2 2h2v1H3v1H2z"/>
          <path fill="#dd366f" d="M12 2h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8h2v1h1V8h2V7h1V6h1V5h1z"/>
        </g>
      </svg>
    </div>
  );
}

function DonationCard() {
  const [amount, setAmount] = useState(SUGGESTED_AMOUNTS[0]);
  return (
    <section className="donate-card" aria-labelledby="donate-card-title">
      <PixelHeart />
      <h2 id="donate-card-title">One-time donation</h2>
      <p className="donate-recipient">
        Patrick Grady
        <a href={PAYPAL_PROFILE} target="_blank" rel="noopener noreferrer">
          @iamprg <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </p>
      <fieldset>
        <legend>Choose an amount <span>(USD)</span></legend>
        <div className="donate-options">
          {[...SUGGESTED_AMOUNTS, null].map(value => (
            <label key={value ?? 'other'}>
              <input type="radio" name="donation" value={value ?? 'other'}
                checked={amount === value} onChange={() => setAmount(value)} />
              <span>{value ? `$${value}` : 'Other'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <a className="donate-paypal" href={donationUrl(amount)} target="_blank"
        rel="noopener noreferrer" aria-describedby="donate-help">
        <FontAwesomeIcon icon={faPaypal} aria-hidden="true" />
        {amount ? `Donate $${amount} with PayPal` : 'Donate with PayPal'}
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
      <p className="donate-help" id="donate-help" aria-live="polite">
        <LockKeyhole size={14} aria-hidden="true" />
        {amount ? 'Review and confirm on PayPal.' : 'Enter your amount on PayPal.'}
      </p>
    </section>
  );
}

function SharePage() {
  const [status, setStatus] = useState('ready');
  const url = new URL('/donate', window.location.origin).href;
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return (
    <div className="donate-share">
      <span>Sharing this page helps, too.</span>
      <button type="button" onClick={copyLink}>
        {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}
        <span aria-live="polite">{status === 'copied' ? 'Link copied' : 'Copy page link'}</span>
      </button>
      {status === 'manual' && <label role="status">Copy this link
        <input readOnly value={url} onFocus={event => event.target.select()} />
      </label>}
    </div>
  );
}

export default function DonatePage() {
  return (
    <article className="donate-page" aria-labelledby="donate-title">
      <header className="donate-intro">
        <span className="section-kicker">06 / Donate</span>
        <h1 id="donate-title">Support <span>PGDevHouse.</span></h1>
        <p>I’m Patrick. Maybe you’ve rediscovered a favorite photo with <Link to="/apps">PicRoulette</Link> or spent an evening reading <Link to="/books/lumen-grove">Lumen Grove</Link>.</p>
        <p>Your support gives me more time to improve my apps and write the next chapter. Thank you.</p>
      </header>
      <DonationCard />
      <SharePage />
    </article>
  );
}
