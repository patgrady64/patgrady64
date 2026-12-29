import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

export const dreamlandPath = 'read/escape-from-dreamland';

export function DreamlandFeature() {
  return (
    <Link className="hero dreamland-feature" to={`/boys/${dreamlandPath}`} aria-label="Read and play Escape from Dreamland">
      <div className="hero-copy">
        <span className="eyebrow"><BookOpen size={16} /> 10 PAGES · 3 GAMES</span>
        <h2>Escape from <span>Dreamland</span></h2>
        <p>Cat1! and Human1! close their eyes for five seconds. When they wake up, the rocks are chocolate. Can you find the three letters that open the door home?</p>
        <span className="button">Read &amp; play <ArrowRight size={18} /></span>
      </div>
      <img src="/comics/escape-from-dreamland.webp" width="1536" height="1024" alt="" />
    </Link>
  );
}

export function DreamlandReader() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Escape from Dreamland | PGDevHouse';
    window.scrollTo(0, 0);
    return () => { document.title = oldTitle; };
  }, []);

  return (
    <main className="dreamland-reader">
      <div className="dreamland-toolbar">
        <Link to="/boys/library"><ArrowLeft size={17} /> Comic library</Link>
        <h1>Escape from Dreamland</h1>
      </div>
      <div className="dreamland-stage">
        {!loaded && <span role="status">Opening Dreamland…</span>}
        <iframe title="Escape from Dreamland interactive comic"
          src="/comics/escape-from-dreamland.html"
          allowFullScreen
          onLoad={event => {
            setLoaded(true);
            event.currentTarget.focus({ preventScroll: true });
          }}
        />
      </div>
    </main>
  );
}
