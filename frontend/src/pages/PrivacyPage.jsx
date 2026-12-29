import {useEffect} from 'react';
import {Link, useLocation} from 'react-router-dom';
import './PrivacyPage.css';

const sections = [
  ['scope', 'Who we are'], ['information', 'Information we collect'],
  ['use', 'How we use information'], ['providers', 'Service providers and sharing'],
  ['storage', 'Cookies and browser storage'], ['retention', 'Retention and security'],
  ['children', 'Children and family content'], ['rights', 'Your privacy choices'],
  ['changes', 'Changes and contact'],
];
const providers = [
  ['Vercel', 'Website and API hosting, network requests and operational logs.', 'https://vercel.com/legal/privacy-notice'],
  ['Supabase', 'Database hosting, authentication, account records and access to purchased books.', 'https://supabase.com/privacy'],
  ['Formspree', 'Processing and forwarding book and app inquiries, including submission archives.', 'https://formspree.io/legal/privacy-policy/'],
  ['Google (Gmail and YouTube)', 'Email correspondence and video thumbnails or videos when you use the video library.', 'https://policies.google.com/privacy'],
  ['PayPal', 'Optional donations through an external PayPal.Me link.', 'https://www.paypal.com/us/legalhub/paypal/privacy-full'],
  ['Stripe', 'Hosted checkout, payment processing, tax and refunds when bookstore purchases are enabled.', 'https://stripe.com/privacy'],
];
export default function PrivacyPage() {
  const {hash} = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return <article className="privacy-page" aria-labelledby="privacy-title">
    <header className="privacy-header">
      <span className="section-kicker">PGDEVHOUSE / WEBSITE PRIVACY</span>
      <h1 id="privacy-title">Privacy notice.</h1>
      <p>How PGDevHouse handles information when you explore our website, contact us or use our bookstore.</p>
      <p className="privacy-date">Last updated: <time dateTime="2026-12-29">December 29, 2026</time></p>
    </header>
    <div className="privacy-layout">
      <nav className="privacy-index" aria-label="Privacy notice contents">
        <h2>On this page</h2>
        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <div className="privacy-content">
        <section id="scope"><h2>1. Who we are</h2>
          <p>PGDevHouse is an independent creative studio operated by Patrick R. Grady. This notice applies to the PGDevHouse website at pgdevhouse.vercel.app and the backend that supports it. It covers the Books, Apps, YouTube and Impossible Adventures Club areas, and the IdleVerse and Donate pages. Separate downloadable apps and independently hosted services may have their own privacy notices.</p>
          <p>Questions about this notice or your information can be sent to <a href="mailto:pgdevhouse@gmail.com">pgdevhouse@gmail.com</a>.</p>
        </section>
        <section id="information"><h2>2. Information we collect</h2>
          <p>You can browse the public portfolio, book previews and app descriptions without creating an account. Depending on the features you use, information may include:</p>
          <ul>
            <li><strong>Inquiries:</strong> your name, email address, selected book or app, and message. If you email us directly, we receive your email address and correspondence.</li>
            <li><strong>Accounts:</strong> your email address, account identifier and authentication/session information if you use the bookstore account features. Supabase handles password authentication and recovery.</li>
            <li><strong>Transactions:</strong> when purchases are enabled, order identifiers, account identifiers, purchased titles, amounts, currency, payment and refund status. Stripe collects payment details and required billing information through its hosted checkout; the PGDevHouse checkout does not directly collect your full card number or security code.</li>
            <li><strong>Donations:</strong> When you follow a PayPal.Me link, PayPal handles the payment on its site. PayPal may share your name, the amount and other transaction details with the recipient. Our Donate page does not collect card or bank details.</li>
            <li><strong>Technical information:</strong> IP addresses, request times, requested URLs, browser or device details and error information may be processed by our hosting and infrastructure providers. Formspree may process request addresses and other technical information for spam prevention.</li>
            <li><strong>Browser preferences:</strong> cart contents, reading position, reader appearance and clubhouse activity progress are saved locally in your browser as described below.</li>
          </ul>
          <p>Do not include passwords, payment card details, medical information or other sensitive personal information in inquiry forms.</p>
        </section>
        <section id="use"><h2>3. How we use information</h2>
          <p>We use information to respond to questions, provide requested services, manage authentication and book access, process purchases and refunds when available, diagnose errors, prevent abuse, and meet applicable legal obligations. Sending an inquiry does not subscribe you to a marketing mailing list.</p>
          <p>Where data protection law requires a legal basis, these purposes may rely on providing a service or taking steps at your request, legitimate interests in operating and securing the website, compliance with legal obligations, or consent where required.</p>
        </section>
        <section id="providers"><h2>4. Service providers and sharing</h2>
          <p>We use the following services to operate the website. Information is shared as needed for the relevant feature. Each provider has its own privacy notice:</p>
          <div className="privacy-providers">{providers.map(([name, purpose, url]) => <div key={name} className="privacy-provider"><h3>{name}</h3><p>{purpose}</p><a href={url} target="_blank" rel="noreferrer">{name} privacy notice <span aria-hidden="true">↗</span></a></div>)}</div>
          <p>When you submit an inquiry, your browser submits the form fields and inquiry category directly to Formspree over HTTPS. Formspree can retain the submission in its archive and deliver it to our Gmail inbox. Your email address is used to reply to you. Emailing us directly avoids the Formspree submission step.</p>
          <p>PGDevHouse does not sell personal information or use inquiry details for targeted advertising. Information may also be disclosed where legally required or necessary to protect rights, security or safety. Providers may process information in the United States or other countries where they operate, subject to applicable safeguards.</p>
          <p>Our YouTube library loads thumbnail images from Google servers; opening a video or following an external link (including GitHub, LinkedIn or an independently hosted app) takes you to a service with its own privacy practices. External content is not governed by this notice.</p>
        </section>
        <section id="storage"><h2>5. Cookies and browser storage</h2>
          <p>The website uses browser storage for functional features rather than an advertising profile:</p>
          <ul>
            <li>Supabase can store authentication/session tokens to keep you signed in.</li>
            <li>Bookstore carts are stored locally, with separate guest and signed-in cart scopes.</li>
            <li>The online reader remembers reading position, font size and theme on the current browser.</li>
            <li>The Impossible Adventures Club saves completed activities in your browser. Escape from Dreamland also saves the current page and puzzle progress in this tab for the duration of your session.</li>
          </ul>
          <p>You can clear site data or block cookies and storage through your browser settings. This may sign you out or remove saved carts, reading settings and adventure progress. Clearing local storage does not delete messages, accounts or orders held on our servers or by providers. Third-party websites and infrastructure may use their own cookies or related technologies.</p>
        </section>
        <section id="retention"><h2>6. Retention and security</h2>
          <p>Inquiries and correspondence are retained as needed to respond and resolve related matters. Formspree archive availability depends on the service plan and settings; deleting a submission there does not automatically remove the email copy. Account and order information may be retained to provide access, resolve disputes and satisfy accounting, tax or other legal requirements. Hosting and provider logs are subject to their respective retention settings and policies.</p>
          <p>Local browser preferences remain until cleared or replaced. We use HTTPS for the hosted website and inquiry submissions, authentication for protected bookstore functions, browser-side input validation, and Formspree’s abuse controls. No transmission or storage method is completely secure.</p>
        </section>
        <section id="children"><h2>7. Children and family content</h2>
          <p>The Impossible Adventures Club is a family-oriented activity area. Its current preview does not offer child accounts, message submissions or public posting. Drawing, decoding and detective activities run in the browser, and completion progress is stored locally. Hosting services still receive the technical requests needed to deliver pages and assets.</p>
          <p>Children under 13 should not submit the website’s general contact forms or register bookstore accounts. A parent or guardian should contact us on their behalf. We do not intentionally request children’s personal information through the clubhouse. If you believe a child has provided personal information, contact us so we can review the situation and remove information as appropriate. Parents may also clear local adventure progress using their browser’s site-data settings.</p>
        </section>
        <section id="rights"><h2>8. Your privacy choices and rights</h2>
          <p>You can choose not to submit an inquiry or create an account, and use browser settings to manage local data. You may contact us to request access to, correction or deletion of your personal information. Depending on your location and applicable law, you may also have rights to obtain a portable copy, restrict or object to processing, withdraw consent, appeal a decision or complain to your data protection authority.</p>
          <p>Send requests to <a href="mailto:pgdevhouse@gmail.com?subject=Privacy%20request">pgdevhouse@gmail.com</a>. Describe the request and the email address associated with the relevant correspondence or account. We may need to verify your identity before releasing or deleting records. Some information may need to be retained for legal or security reasons. We will not discriminate against you for exercising applicable privacy rights.</p>
        </section>
        <section id="changes"><h2>9. Changes and contact</h2>
          <p>We may update this notice when features, providers or privacy practices change. The last-updated date at the top identifies the current version. For questions or requests, contact PGDevHouse at <a href="mailto:pgdevhouse@gmail.com">pgdevhouse@gmail.com</a>.</p>
          <Link className="button button-secondary" to="/">Return to PGDevHouse</Link>
        </section>
      </div>
    </div>
  </article>;
}
