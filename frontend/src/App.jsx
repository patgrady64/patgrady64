import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, ExternalLink, Gamepad2, Compass, Heart, Menu, Search, X, Star, Play, Pencil, Layers3 } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub, faLinkedin, faYoutube } from '@fortawesome/free-brands-svg-icons';
import ProjectGallery from './pages/ProjectGallery';
import { supabase } from './supabaseClient';
import { CATEGORIES, SOCIAL, mergeProjects, matchesProject, youtubeId, brandText, safeHttpUrl } from './site/catalog';
import AndroidApps from './pages/AndroidApps';
import './App.css';

const SECTIONS = [
  { to:'/apps', label:'Apps', kicker:'01 / SOFTWARE', description:'Explore SinceWhen, PicRoulette and DueWhen, our independent Android apps.', icon:Code2, tone:'cyan' },
  { to:'/books', label:'Books', kicker:'02 / WRITING', description:'Fiction, workbooks and stories in development.', icon:BookOpen, tone:'gold' },
  { to:'/youtube', label:'YouTube', kicker:'03 / VIDEO', description:'Browse the video archive and discover something new to watch.', icon:Play, tone:'red' },
  { to:'/boys', label:'Boys', kicker:'04 / ADVENTURE', description:'Play Escape from Dreamland, crack secret codes and solve mysteries in the Impossible Adventures Club.', icon:Compass, tone:'green' },
  { to:'/idleverse', label:'IdleVerse', kicker:'05 / PLAY & DISCOVERY', description:'A universe of possibilities for learning, playing, creating and exploring.', icon:Star, tone:'purple' },
];
const NAV = [['/','Home'],['/youtube','YouTube'],['/books','Books'],['/apps','Apps'],['/boys','Boys'],['/idleverse','IdleVerse'],['/donate','Donate']];
const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
function useFeed(path) {
  const [state, setState] = useState({ data:[], loading:true, error:false });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        let data;
        if (path === 'youtube') {
          const result = await supabase.from('youtube_videos')
            .select('id,title,game,description,video_date,youtube_url')
            .order('video_date', { ascending: false, nullsFirst: false })
            .abortSignal(controller.signal);
          if (result.error) throw result.error;
          data = result.data;
        } else {
          const res = await fetch(`${API}/api/${path}`, { signal: controller.signal });
          if (!res.ok) throw new Error(`Request failed (${res.status})`);
          const result = await res.json();
          data = Array.isArray(result) ? result : result?.data;
        }
        if (!Array.isArray(data)) throw new Error('Invalid response');
        if (!controller.signal.aborted) setState({data,loading:false,error:false});
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(`Unable to load ${path} feed:`, error);
          setState({data:[],loading:false,error:true});
        }
      }
    }
    load();
    return () => controller.abort();
  }, [path]);
  return state;
}
function PageIntro({kicker,title,description,children}) {
  return <section className="page-intro"><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>{children}</section>;
}
function SearchBox({query,setQuery,placeholder}) {
  return <label className="project-search"><Search size={18}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder}/></label>;
}
function SectionCard({section}) {
  const Icon=section.icon;
  return <Link to={section.to} className={`destination-card tone-${section.tone}`}><span className="destination-kicker">{section.kicker}</span><span className="destination-icon"><Icon size={30}/></span><h2>{section.label}</h2><p>{section.description}</p><span className="destination-link">Explore <ArrowUpRight size={18}/></span></Link>;
}
export function SiteHeader() {
  const [mobileNavOpen,setMobileNavOpen] = useState(false);
  useEffect(() => {
    if (!mobileNavOpen) return;
    const closeOutside = event => {
      if (!event.target.closest('.site-header')) setMobileNavOpen(false);
    };
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileNavOpen]);
  return (
    <header className="site-header"><Link className="brand-lockup" to="/" onClick={()=>setMobileNavOpen(false)}><span className="brand-mark">PG</span><span className="brand-copy"><strong>PG<span>Dev</span>House</strong><small>INDEPENDENT CREATIVE STUDIO</small></span></Link>
      <nav className={`primary-nav ${mobileNavOpen?'is-open':''}`} aria-label="Primary navigation">{NAV.map(([to,label])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setMobileNavOpen(false)}>
        {to === '/donate' && <Heart size={15} aria-hidden="true" />}{label}
      </NavLink>)}</nav>
      <div className="header-actions"><a className="icon-link" href={SOCIAL.github} target="_blank" rel="noreferrer" aria-label="PGDevHouse on GitHub"><FontAwesomeIcon icon={faGithub}/></a><button className="menu-button" type="button" aria-label="Toggle site navigation" aria-expanded={mobileNavOpen} onClick={()=>setMobileNavOpen(v=>!v)}>{mobileNavOpen?<X size={22}/>:<Menu size={22}/>}</button></div>
    </header>
  );
}

export default function App() {
  const location = useLocation();
  useEffect(()=>{
    const pathname = location.pathname.replace(/\/$/, '') || '/';
    const name=pathname==='/privacy'?'Privacy Notice':NAV.find(([path])=>path===pathname)?.[1];
    document.title=name==='Home'?'PGDevHouse | Independent creative studio':`${name || 'Page not found'} | PGDevHouse`;
    if (!location.hash) window.scrollTo(0,0);
  },[location.pathname,location.hash]);
  return <div className="site-shell">
    <a className="site-skip" href="#site-content">Skip to content</a>
    <SiteHeader />
    <main id="site-content"><Outlet/></main>
    <footer className="site-footer"><div><strong>PGDevHouse</strong><span>Created by Patrick R. Grady</span></div><div className="footer-meta"><Link to="/donate">Donate</Link><a href={SOCIAL.github} target="_blank" rel="noreferrer">GitHub</a><a href={SOCIAL.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={SOCIAL.youtube} target="_blank" rel="noreferrer">YouTube</a><Link to="/privacy">Privacy Notice</Link><Link to="/admin">Admin</Link></div></footer>
  </div>;
}
export function HomePage(){return <>
  <section className="studio-hero"><div className="studio-hero-copy"><span className="eyebrow"><span className="status-dot"/> INDEPENDENT SOFTWARE & CREATIVE STUDIO</span><h1>One house.<br/><span>Infinite ideas.</span></h1><p>Welcome to PGDevHouse — a home for the apps I build, the stories I write, the videos I share, and the worlds I create.</p><div className="hero-actions"><Link className="button button-primary" to="/apps">Explore my work <ArrowRight size={19}/></Link><a className="button button-secondary" href={SOCIAL.github} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub}/> GitHub</a></div></div><div className="studio-logo"><img src="/pgdevhouse-logo.jpg" alt="PGDevHouse logo"/><span>BUILD / WRITE / EXPLORE</span></div></section>
  <section className="destination-section"><div className="section-heading"><div><span className="section-kicker">THE PGDEVHOUSE NETWORK</span><h2>Find your next discovery.</h2></div><p>Five dedicated spaces, each with something different to explore.</p></div><div className="destination-grid">{SECTIONS.map(section=><SectionCard key={section.to} section={section}/>)}</div></section>
  <section className="about-section"><div className="about-intro"><span className="section-kicker">THE CREATOR</span><h2>Patrick R. Grady</h2></div><div className="about-copy"><p>I like taking an idea, an annoyance, a workflow or a story and turning it into something concrete. PGDevHouse is where those projects grow from experiments into finished work.</p><div className="about-links"><a href={SOCIAL.github} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub}/> GitHub</a><a href={SOCIAL.linkedin} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faLinkedin}/> LinkedIn</a></div></div></section>
</>}
export function CatalogPage({books=false}) {
  if (!books) return <AndroidApps />;
  return <BookCatalogPage books={books} />;
}
function BookCatalogPage({books}) {
  const feed=useFeed('projects');
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const projects=useMemo(()=>mergeProjects(feed.data).filter(p=>books?p._category==='books':p._category!=='books' && String(p.title).toLowerCase()!=='idleverse'),[feed.data,books]);
  const filtered=projects.filter(p=>(books||category==='all'||category===p._category)&&matchesProject(p,query));
  return <><PageIntro kicker={books?'02 / WRITING':'01 / SOFTWARE'} title={books?'Books & writing.':'Apps & software.'} description={books?'Original stories, novels and practical writing by Patrick R. Grady.':'Explore independent apps, games, tools and software systems from PGDevHouse.'}/><section className="catalog-section"><div className="library-toolbar"><div className="category-filters" role="group" aria-label="Filter projects">{!books&&[['all','All'],...CATEGORIES.filter(c=>c.id!=='books').map(c=>[c.id,c.label])].map(([id,label])=><button key={id} className={`filter-pill ${category===id?'active':''}`} aria-pressed={category===id} onClick={()=>setCategory(id)}>{label} <span>{id==='all'?projects.length:projects.filter(p=>p._category===id).length}</span></button>)}{books&&<span className="section-kicker">THE BOOKSHELF</span>}</div><SearchBox query={query} setQuery={setQuery} placeholder={books?'Search books...':'Search apps...'}/></div>{feed.loading&&<p className="feed-notice" role="status">Loading the live catalog…</p>}{feed.error&&<p className="feed-notice" role="status">Live catalog unavailable. Showing the local project collection.</p>}<p className="result-count">{filtered.length} {books?'titles':'projects'}</p><div className={books?'book-gallery':''}><ProjectGallery projects={filtered} categoryDefinitions={CATEGORIES}/></div></section></>;
}
export function YouTubePage(){
  const feed=useFeed('youtube');const [query,setQuery]=useState('');
  const videos=useMemo(()=>[...feed.data].filter(v=>v&&safeHttpUrl(v.youtube_url)&&youtubeId(v.youtube_url)).sort((a,b)=>(Date.parse(b.video_date)||0)-(Date.parse(a.video_date)||0)),[feed.data]);
  const filtered=videos.filter(v=>[v.title,v.game,v.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <><PageIntro kicker="03 / VIDEO" title="The video library." description="Watch videos from the channel, browse the archive and find your next favorite."><a className="button button-secondary" href={SOCIAL.youtube} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faYoutube}/> Visit YouTube <ExternalLink size={16}/></a></PageIntro><section className="catalog-section"><div className="library-toolbar"><span className="section-kicker">LATEST VIDEOS FIRST</span><SearchBox query={query} setQuery={setQuery} placeholder="Search videos..."/></div>{feed.loading?<p className="feed-notice" role="status">Loading videos…</p>:feed.error?<div className="library-message">Video library unavailable. Visit the channel directly.</div>:!filtered.length?<div className="library-message">{query?'No videos match your search.':'No videos have been added yet.'}</div>:<div className="video-grid">{filtered.map(v=><a className="video-card" key={v.id||v.youtube_url} href={v.youtube_url} target="_blank" rel="noreferrer"><div className="video-thumb"><img src={`https://img.youtube.com/vi/${youtubeId(v.youtube_url)}/hqdefault.jpg`} loading="lazy" alt=""/><span className="play-badge"><Play size={15} fill="currentColor"/></span></div><div className="video-copy"><span>{brandText(v.game||'YouTube')}{v.video_date&&Number.isFinite(Date.parse(v.video_date))?` · ${String(v.video_date).slice(0,10)}`:''}</span><strong>{brandText(v.title)}</strong>{v.description&&<p>{brandText(v.description)}</p>}</div></a>)}</div>}</section></>;
}
export function IdleVersePage(){
  const launch=safeHttpUrl(import.meta.env.VITE_IDLEVERSE_URL);
  return <><section className="idle-hero"><div className="idle-stars" aria-hidden="true"/><div className="idle-copy"><span className="section-kicker">05 / A PGDEVHOUSE ORIGINAL</span><h1>Idle<span>Verse</span></h1><h2>A universe of possibilities.</h2><p>A browser-based world for the moments when you don't know what to do next. Discover websites, play games, learn something new, make something, or simply unwind.</p><div className="hero-actions">{launch?<a className="button button-primary" href={launch}>Launch IdleVerse <ArrowRight size={18}/></a>:<span className="development-status"><span className="status-dot"/> In development · Launch link pending</span>}<a className="button button-secondary" href={SOCIAL.idleverse} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faGithub}/> Project repository <ExternalLink size={15}/></a></div></div><div className="orbit-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="planet"><Star size={68} strokeWidth={1.3}/></div><i className="moon moon-one"/><i className="moon moon-two"/><i className="moon moon-three"/></div></section><section className="destination-section"><div className="section-heading"><div><span className="section-kicker">THE VISION</span><h2>Choose your own adventure.</h2></div><p>Planned experiences in the IdleVerse project.</p></div><div className="idle-feature-grid">{[[Compass,'Discover','Explore interesting websites and unexpected corners of the internet.'],[Gamepad2,'Play','Games and puzzles for a quick break or a longer session.'],[BookOpen,'Learn','Follow your curiosity and explore new subjects.'],[Pencil,'Create','Drawing, coloring and creative challenges.'],[Star,'Relax','Take a moment for low-pressure activities.'],[Layers3,'Quests','Try real-world activities and discover new things to do.']].map(([Icon,title,desc])=><article className="idle-feature" key={title}><Icon size={25}/><h3>{title}</h3><p>{desc}</p></article>)}</div></section></>;
}
export function NotFoundPage(){return <PageIntro kicker="404" title="A wrong turn." description="This page could not be found."><Link className="button button-primary" to="/">Return home <ArrowRight size={18}/></Link></PageIntro>}
