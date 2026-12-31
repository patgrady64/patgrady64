import { submitInquiry } from '../site/inquiry.js';
import { Fragment, useState } from 'react';
import './AndroidApps.css';
import AppProduct from './AppProduct.jsx';

const APPS = [
  {
    name: 'SilentSignal Free',
    slug: 'silentsignal',
    icon: '/apps/silentsignal/icon.png',
    repository: 'https://github.com/patgrady64/SilentSignal',
    screenshots: [
      { src: '/apps/silentsignal/alarm-notes.png', label: 'Alarm notes' },
      { src: '/apps/silentsignal/home.png', label: 'Alarms and timers' },
      { src: '/apps/silentsignal/alarm-editor.png', label: 'Alarm scheduling' },
      { src: '/apps/silentsignal/vibration-settings.png', label: 'Vibration settings' },
    ],
    features: [
      'Alarms and timers that vibrate by default',
      'Optional emergency sound after 1 to 10 manual or automatic snoozes',
      'Recurring alarms by day of week',
      'Live countdowns',
      'Custom vibration patterns',
      'Adjustable vibration pulse length',
      'Custom snooze duration',
      'Automatic snooze',
      'Search saved notes and restore earlier versions',
      'Quick notes without an alarm or timer',
      'Reorderable alarm and timer cards',
      'Dark interface',
    ],
    freeEdition: 'Save up to three alarms and timers combined. No subscriptions or payments are required.',
    installation: [
      'Download the signed APK to your Android device.',
      'Open the downloaded APK.',
      'If prompted, allow installation from your browser or file manager.',
      'Complete installation and open SilentSignal.',
      'Grant the requested alarm and notification permissions.',
      'Create an alarm or timer and test the vibration settings.',
      'For a backup beep, open Settings → Snooze & emergency audio. Enable auto-snooze for hands-free use, check your alarm volume and test the sound.',
      'Open Notes to find saved text, browse History or write a quick note.',
    ],

    mark: 'SS',
    theme: 'due',
    tagline: 'Vibration first. Sound when you need it.',
    description: 'Set a quiet wake-up with custom vibrations, recurring schedules and live countdowns. Choose how many snoozes trigger a backup beep, or leave sound off. Revisit saved notes even after dismissing an alarm.',
    download: 'https://github.com/patgrady64/SilentSignal/releases/download/v2.5.0/SilentSignal-Free.apk',
    release: 'https://github.com/patgrady64/SilentSignal/releases/tag/v2.5.0',
    details: 'Version 2.5.0 | Android 7.0+'
  },
  {
    name: 'PicRoulette Free',
    slug: 'picroulette',
    icon: '/apps/picroulette/icon.png',
    repository: 'https://github.com/patgrady64/PicRoulette-Releases',
    mark: 'PR',
    theme: 'pic',
    tagline: 'Rediscover your photos.',
    description: 'Bring forgotten photos back into view. Randomly explore your photo library, revisit favorites, create personalized presets and rediscover memories you might otherwise miss.',
    screenshots: [
      { src: '/apps/picroulette/home.png', label: 'Personalized photo presets' },
      { src: '/apps/picroulette/roulette.png', label: 'Rediscover your photos' },
      { src: '/apps/picroulette/presets.png', label: 'Customize your presets' },
      { src: '/apps/picroulette/favorites.png', label: 'Built-in photo tools' },
      { src: '/apps/picroulette/settings.png', label: 'Personalize your experience' },
    ],
    features: [
      'Interactive tutorial and step-by-step setup guides',
      'Randomized photo browsing',
      'Customizable folder presets',
      'Quick Album Roulette',
      'Favorites collection',
      'Smart roulette filters',
      'Built-in photo gallery and editing tools',
      'Tap or swipe to advance photos',
      'Long press to hide or reveal controls',
      'Custom preset colors and icons',
      'Customizable interface and themes',
    ],
    freeEdition: 'Includes the default Folder and Favorites presets, plus up to three additional folder presets. Advertising is disabled in this initial release. No subscriptions or payments are required.',
    installation: [
      'Download the signed APK to your Android device.',
      'Open the downloaded APK.',
      'If prompted, allow installation from your browser or file manager.',
      'Complete installation and open PicRoulette.',
      'Grant the requested photo access permissions.',
      'Choose a photo folder and start your first roulette.',
    ],
    download: 'https://github.com/patgrady64/PicRoulette-Releases/releases/download/v1.4.1/PicRoulette-Free.apk',
    release: 'https://github.com/patgrady64/PicRoulette-Releases/releases/tag/v1.4.1',
    details: 'Version 1.4.1 | Android 10+ | 60.30 MiB'
  },
  {
    name: 'SinceWhen',
    slug: 'sincewhen',
    icon: '/apps/sincewhen/icon.png',
    repository: 'https://github.com/patgrady64/SinceWhen',
    mark: 'SW',
    theme: 'since',
    tagline: 'Every milestone matters.',
    description: 'How long since you adopted your dog? How many days until your next vacation? Keep past milestones and live countdowns together, and see upcoming dates on your home screen.',
    screenshots: [
      { src: '/apps/sincewhen/home.webp', label: 'Milestones and countdowns' },
      { src: '/apps/sincewhen/moment-editor.webp', label: 'Event name and date' },
      { src: '/apps/sincewhen/widget.webp', label: 'Upcoming Moments widget' },
      { src: '/apps/sincewhen/settings.webp', label: 'Settings' },
      { src: '/apps/sincewhen/themes.webp', label: 'Color themes' },
    ],
    features: [
      'See elapsed time in years, months and days, plus the total number of days.',
      'Count down to birthdays, trips and other future dates.',
      'Choose a date or calculate one by adding or subtracting years, months and days.',
      'Drag moments into the order you want.',
      'See upcoming moments in an Android home screen widget.',
      'Choose a color theme.',
      'Add selected future moments to Google Calendar and review duplicates.',
      'Export your moments to a backup file and restore them later.',
    ],
    freeEdition: 'Track as many moments as you like. All features are free, with no ads or Pro upgrade.',
    installation: [
      'Download SinceWhen.apk on a device running Android 8.0 or later.',
      'Open the APK and follow the Android installation prompts.',
      'Open SinceWhen and tap + to add a name and date, then tap Save.',
      'To add upcoming moments to Google Calendar, open Settings and choose Add to Google Calendar. Calendar access is optional.',
    ],
    download: 'https://github.com/patgrady64/SinceWhen/releases/download/v1.0/SinceWhen.apk',
    release: 'https://github.com/patgrady64/SinceWhen/releases/tag/v1.0',
    details: 'Version 1.0 | Android 8.0+ | 11.19 MiB'
  },
  { name: 'DueWhen', mark: 'DW', theme: 'due', tagline: 'Know what is due, and when.', description: 'Keep upcoming bills, recurring payments and important deadlines organized in one place. Track due dates and use reminders to stay on top of what needs your attention.' },
];
const emptyForm = () => ({ name: '', email: '', app: '', message: '', website: '' });
const FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID || '';

export default function AndroidApps() {
  const [fields, setFields] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);
  function update(event) { const {name, value} = event.target; setFields(old => ({...old, [name]: value})); }
  function chooseApp(name) { setFields(old => ({...old, app: name})); setNotice(null); }
  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true); setNotice(null);
    try {
      await submitInquiry(fields, 'app', FORM_ID);
      setFields(emptyForm());
      setNotice({ok:true, text:'Thank you! Your inquiry has been sent to PGDevHouse.'});
    } catch (error) {
      setNotice({ok:false, text: error.message === 'Failed to fetch' ? 'The contact service is unavailable. Please try again or email us directly.' : error.message});
    } finally { setSending(false); }
  }
  return <>
    <section className="page-intro"><div><span className="section-kicker">01 / ANDROID APPS</span><h1>Apps for everyday life.</h1><p>Independent Android applications from PGDevHouse, designed to make your everyday routines a little simpler.</p></div></section>
    <section className="android-showcase" aria-label="Android applications">
      {[...APPS.filter(app => app.download), ...APPS.filter(app => !app.download)].map((app, index, apps) => <Fragment key={app.name}>
        {!app.download && (index === 0 || apps[index - 1].download) && (
          <h2 className="coming-soon-heading">Coming Soon...</h2>
        )}
        {app.screenshots ? <AppProduct key={app.name} app={app} onInquiry={chooseApp} /> : <article className={`android-app-card android-${app.theme}`} key={app.name}>
        <div className="android-app-art" aria-hidden="true">
          {app.icon ? <img className="product-icon" src={app.icon} alt="" /> : <span>{app.mark}</span>}
        </div>
        <div className="android-app-copy"><span className="section-kicker">{app.download ? "FREE DOWNLOAD" : "ANDROID APP"}</span><h2>{app.name}</h2><strong>{app.tagline}</strong><p>{app.description}</p>
        {app.download && <>
          <p><strong>{app.details}</strong></p>
          <a className="button button-primary" href={app.download}>Download Free APK</a>
          <p>Free forever. No subscriptions or payments.</p>
          <p>To install, open the downloaded APK on your Android device and allow installation from your download source if prompted.</p>
          <p><a href={app.release}>View release notes</a></p>
        </>}<a className="button button-secondary" href="#app-inquiry" onClick={() => chooseApp(app.name)}>More information</a></div>
      </article>}</Fragment>)}
    </section>
    <section id="app-inquiry" className="android-inquiry" aria-labelledby="app-inquiry-heading">
      <div className="android-inquiry-intro"><span className="section-kicker">GET IN TOUCH</span><h2 id="app-inquiry-heading">Want more information?</h2><p>Fill out the form to ask about an app, availability, features or future updates. Your message is delivered to PGDevHouse through our contact service.</p><p>Prefer email? <a href="mailto:pgdevhouse@gmail.com">pgdevhouse@gmail.com</a></p></div>
      <form onSubmit={submit} className="android-inquiry-form">
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} value={fields.name} onChange={update}/></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={update}/></label>
        <label>Which app are you interested in?<select name="app" required value={fields.app} onChange={update}><option value="">Select an app</option>{APPS.map(app => <option key={app.name}>{app.name}</option>)}<option>Multiple apps / General inquiry</option></select></label>
        <label>Your message<textarea name="message" required minLength={5} maxLength={2000} rows={5} value={fields.message} onChange={update}/></label>
        <div className="android-inquiry-trap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={update}/></label></div>
        <p className="android-inquiry-privacy">Your name, email address, selection and message are processed through Formspree and delivered to PGDevHouse by email so we can respond. Please do not include sensitive information. Read our <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice (opens in a new tab)</a>.</p>
        <button className="button button-primary" type="submit" disabled={sending}>{sending?'Sending…':'Send inquiry'}</button>
        {notice && <p className={`android-inquiry-notice ${notice.ok?'success':'error'}`} role={notice.ok?'status':'alert'}>{notice.text}</p>}
      </form>
    </section>
  </>;
}
