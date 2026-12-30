import React,{useState,useEffect} from 'react';
import {Routes,Route,NavLink,Link,useLocation} from 'react-router-dom';
import {Compass,BookOpen,ScanSearch,Pencil,LockKeyhole,Trophy,Mail,Map,Lightbulb,Download,Home,Menu,X,ArrowRight,FlaskConical,CheckCircle2} from 'lucide-react';
import '../styles/main.css';
import {DreamlandFeature} from '../components/Dreamland.jsx';
import '../styles/clubhouse.css';
import {Heading,ButtonLink} from '../components/Common.jsx';
import {Library,Reader,Decoder,Detective,Drawing} from '../features/Activities.jsx';
import {completeTask,progressPercent,TASKS} from '../domain/progress.js';
const routes=[['/boys','Headquarters',Home],['/boys/library','Comic library',BookOpen],['/boys/decoder','Secret decoder',LockKeyhole],['/boys/drawing-lab','Drawing lab',Pencil],['/boys/detective-hq','Detective HQ',ScanSearch],['/boys/vault','Achievement vault',Trophy],['/boys/missions','Secret missions',Map],['/boys/messages','Messages from Dad',Mail],['/boys/suggestions','Adventure ideas',Lightbulb],['/boys/downloads','Downloads',Download]];
const missions=[['reader','Explore the sample comic','/boys/read/discovery-demo/1',BookOpen],['morse','Crack the secret code','/boys/decoder',LockKeyhole],['detective','Solve the missing key','/boys/detective-hq',ScanSearch],['drawing','Make a drawing','/boys/drawing-lab',Pencil]];
function Brand(){return <div className="brand"><div className="brand-icon"><Compass size={29}/></div><div><strong>IMPOSSIBLE</strong><span>ADVENTURES CLUB</span><small>PGDevHouse Original</small></div></div>}
function Dashboard({done}){return <><Heading eyebrow="IMPOSSIBLE ADVENTURES CLUB" title="Adventure headquarters"/><DreamlandFeature/>
<div className="mission-grid">
  <a href="/boys/beacon-124/index.html"
     className="mission-card gold">
    <img src="/boys/beacon-124/1.webp"
         alt="The Portal of Beacon 124"
         style={{width:'100%',maxHeight:320,
                 objectFit:'contain',borderRadius:12}}/>
    <h3>The Portal of Beacon 124</h3>
    <p>A new 24-page adventure awaits!</p>
    <span className="tile-action">
      Read story <ArrowRight size={16}/>
    </span>
  </a>
</div>
<div className="section-head"><h2>Choose your next mission</h2><span className="muted">Cooperate. Explore. Create.</span></div><div className="mission-grid">{[[BookOpen,'Comic library','Discover new worlds, one page at a time.','/boys/library','gold'],[LockKeyhole,'Secret decoder','Learn the language of dots and dashes.','/boys/decoder','blue'],[Pencil,'Drawing lab','Make something nobody has imagined yet.','/boys/drawing-lab','gold'],[ScanSearch,'Detective headquarters','Find the truth hidden among the clues.','/boys/detective-hq','blue']].map(([Icon,title,desc,to,tone])=><Link key={to} to={to} className={`mission-card ${tone}`}><div className="tile-icon"><Icon size={24}/></div><h3>{title}</h3><p>{desc}</p><span className="tile-action">Open station <ArrowRight size={16}/></span></Link>)}</div><div className="section-head"><h2>Training mission progress</h2><Link to="/boys/vault">View vault <ArrowRight size={15}/></Link></div><Progress done={done}/></>}
function Progress({done}){return <section className="panel progress-panel"><div className="progress-head"><div><h3>First adventure training</h3><p className="muted">Shared progress on this browser</p></div><strong className="percent">{progressPercent(done)}%</strong></div><div className="progress-track" role="progressbar" aria-label="Training completion" aria-valuenow={progressPercent(done)} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${progressPercent(done)}%`}}/></div><div className="task-grid">{missions.map(([id,name,to,Icon])=><Link key={id} to={to} className="task"><Icon size={20}/><span>{name}</span>{done.includes(id)?<CheckCircle2 className="success" size={19}/>:<ArrowRight size={17}/>}</Link>)}</div></section>}
function Vault({done}){return <><Heading title="Achievement vault">Every discovery is a win for the whole team. No scores or rankings.</Heading><Progress done={done}/><div className="section-head"><h2>Collectibles</h2></div><div className="mission-grid">{missions.map(([id,name,to,Icon])=><Link className={`mission-card ${done.includes(id)?'gold':'locked'}`} to={to} key={id}><div className="tile-icon"><Icon/></div><h3>{name}</h3><span>{done.includes(id)?'Earned!':'Not yet discovered'}</span></Link>)}</div></>}
const upcoming={messages:['Messages from Dad','New messages will appear here in a future update.',Mail],suggestions:['Adventure ideas','An adult-managed space to share ideas for the next comic. No submissions in this demo.',Lightbulb],downloads:['Downloads','Print editions and activity sheets will be available here.',Download]};
function Placeholder({type}){const [title,description,Icon]=upcoming[type];return <><Heading title={title}>{description}</Heading><section className="panel empty"><div className="tile-icon"><Icon size={34}/></div><h2>Coming in a future update</h2><p>This station is not active in this preview.</p><ButtonLink to="/boys" secondary>Back to headquarters</ButtonLink></section></>}
function Shell({children}) {
 const [menu,setMenu] = useState(false);
 const {pathname} = useLocation();
 useEffect(() => {
   setMenu(false);
   window.scrollTo(0,0);
 }, [pathname]);
 useEffect(() => {
   if (!menu) return;
   const close = event => {
     if (event.key === 'Escape' || event.target.closest?.('.site-header')) setMenu(false);
   };
   document.addEventListener('keydown',close);
   document.addEventListener('pointerdown',close);
   return () => {
     document.removeEventListener('keydown',close);
     document.removeEventListener('pointerdown',close);
   };
 }, [menu]);
 return <div className="app-shell">
   <a className="skip" href="#main-content">Skip to clubhouse content</a>
   <header className="mobile-header">
     <Link to="/boys" onClick={()=>setMenu(false)}><Brand/></Link>
     <button type="button" className="club-menu-toggle" aria-controls="club-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)}>
       {menu ? <X size={18}/> : <Menu size={18}/>} Club menu
     </button>
   </header>
   {menu && <button className="scrim" aria-label="Close club menu" onClick={()=>setMenu(false)}/>}
   <aside id="club-nav" className={`sidebar ${menu?'open':''}`}>
     <Link className="brand-link" to="/boys"><Brand/></Link>
     <div className="nav-caption">THE CLUBHOUSE</div>
     <nav aria-label="Clubhouse navigation">
       {routes.map(([to,label,Icon],i)=><React.Fragment key={to}>
         {i===7 && <div className="nav-caption second">FAMILY CORNER</div>}
         <NavLink to={to} end={to==='/boys'} onClick={()=>setMenu(false)} className={({isActive})=>`nav-link ${isActive?'active':''}`}>
           <Icon size={19}/><span>{label}</span>
         </NavLink>
       </React.Fragment>)}
     </nav>
     <div className="side-footer">
       <span><FlaskConical size={15}/> Clubhouse preview</span>
       <Link className="portfolio-link" to="/privacy#children">Privacy Notice for families</Link>
     </div>
   </aside>
   <main className="main" id="main-content" tabIndex={-1}>
     {children}
     <footer>PGDevHouse Original <span>·</span> Two extraordinary powers. Infinite adventures. <span>·</span> <Link to="/privacy#children">Privacy Notice</Link></footer>
   </main>
 </div>
}
const STORAGE_KEY='pgdevhouse.twins.progress.v1';
function readProgress(){try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?TASKS.filter(task=>value.includes(task)):[]}catch{return []}}
export default function BoysApp(){
 const [done,setDone]=useState(readProgress);
 const mark=id=>setDone(p=>completeTask(p,id));
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(done))}catch{/* Progress remains available for this visit. */}},[done]);
 useEffect(()=>{const oldTitle=document.title;document.title='Impossible Adventures Club | PGDevHouse';return()=>{document.title=oldTitle}},[]);
 return <div className="twins-club"><Shell><Routes>
 <Route index element={<Dashboard done={done}/>}/>
 <Route path="home" element={<Dashboard done={done}/>}/>
 <Route path="library" element={<Library/>}/>
 <Route path="read/:issueId/:page" element={<Reader onComplete={()=>mark('reader')}/>}/>
 <Route path="decoder" element={<Decoder onComplete={()=>mark('morse')}/>}/>
 <Route path="drawing-lab" element={<Drawing onComplete={()=>mark('drawing')}/>}/>
 <Route path="detective-hq" element={<Detective onComplete={()=>mark('detective')}/>}/>
 <Route path="vault" element={<Vault done={done}/>}/>
 <Route path="missions" element={<><Heading title="Secret missions">Training challenges for the first adventure.</Heading><Progress done={done}/></>}/>
 {Object.keys(upcoming).map(type=><Route key={type} path={type} element={<Placeholder type={type}/>}/>)}
 <Route path="*" element={<><Heading title="A wrong turn">This passage doesn't exist yet.</Heading><ButtonLink to="/boys">Return to headquarters</ButtonLink></>}/>
 </Routes></Shell></div>
}
