import {useEffect,useState,useRef,createContext,useContext} from 'react';
import {Link,Outlet,useParams,useLocation,useNavigate} from 'react-router-dom';
import {supabase} from '../supabaseClient';
import {BOOKS,BOOK_CATEGORIES,booksByCategory,BUNDLE,PRODUCTS,money,normalizeCart} from './catalog';
import './store.css';
import BookInquiry from './BookInquiry';
const LAUNCH_ENABLED = import.meta.env.VITE_BOOKSTORE_LAUNCH_ENABLED === 'true';
import {cartScope,createCartStorage} from './cartStorage.mjs';
const API=(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
const StoreContext=createContext(null);
const useStore=()=>useContext(StoreContext);
async function api(path,token,body){const res=await fetch(`${API}/api/bookstore${path}`,{headers:{...(token?{Authorization:`Bearer ${token}`}:{ }),...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});const data=await res.json();if(!res.ok)throw Error(data.error||'Request failed');return data}
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{/* Storage may be disabled. */}}
const cartStorage=createCartStorage(()=>window.localStorage,normalizeCart);
function useScopedCart(scope){
 const current=useRef(null);
 const [snapshot,setSnapshot]=useState(null);
 useEffect(()=>{
  if(!scope||current.current?.scope===scope)return;
  const next={scope,items:cartStorage.enter(scope,current.current)};
  current.current=next;setSnapshot(next);
 },[scope]);
 function update(transform){
  const previous=current.current;
  if(!scope||previous?.scope!==scope)return;
  const items=cartStorage.clean(transform(previous.items));
  const next={scope,items};
  cartStorage.write(scope,items);current.current=next;setSnapshot(next);
 }
 // Never expose the old identity's cart while the new scope is loading.
 return [scope&&snapshot?.scope===scope?snapshot.items:[],update];
}
export function Store(){const [session,setSession]=useState(null),[ready,setReady]=useState(false),[enabled,setEnabled]=useState(false),[taxEnabled,setTaxEnabled]=useState(false),[refundsEnabled,setRefundsEnabled]=useState(false),[owned,setOwned]=useState([]),[notice,setNotice]=useState(''),[adminToken,setAdminToken]=useState(null);const location=useLocation();
 const [cart,setCart]=useScopedCart(ready?cartScope(session?.user?.id):null);
 useEffect(()=>{let alive=true,authEventSeen=false;supabase.auth.getSession().then(({data})=>{if(alive&&!authEventSeen){setSession(data.session);setReady(true)}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_,s)=>{if(alive){authEventSeen=true;setSession(s);setReady(true)}});api('/status').then(d=>{if(alive){setEnabled(LAUNCH_ENABLED && d.checkout_enabled === true);setTaxEnabled(Boolean(d.tax_enabled));setRefundsEnabled(Boolean(d.refunds_enabled))}}).catch(()=>{});return()=>{alive=false;subscription.unsubscribe()}},[]);
 const token=session?.access_token;
 async function refresh(){if(!token){setOwned([]);return}try{const d=await api('/library',token);setOwned(d.book_ids);setAdminToken(d.is_admin?token:null);setNotice('')}catch(e){setNotice(e.message)}}
 useEffect(()=>{let active=true;setOwned([]);setAdminToken(null);if(token)api('/library',token).then(d=>{if(active){setOwned(d.book_ids);setAdminToken(d.is_admin?token:null)}}).catch(e=>{if(active)setNotice(e.message)});return()=>{active=false}},[token]);
 useEffect(()=>{document.title='Books | PGDevHouse Publishing'},[location.pathname]);
 const add=id=>setCart(c=>normalizeCart([...c,id]));const remove=id=>setCart(c=>c.filter(x=>x!==id));
 return <StoreContext.Provider value={{session,token,ready,enabled,taxEnabled,refundsEnabled,cart,add,remove,owned,refresh,notice}}><div className="bookstore"><nav className="store-nav" aria-label="Bookstore navigation"><Link to="/books">Bookstore</Link><Link to="/books/library">My Library</Link>{token&&adminToken===token&&<Link to="/books/admin">Sales admin</Link>}{enabled&&<Link to="/books/cart">Cart ({cart.length})</Link>}{session?<button onClick={()=>supabase.auth.signOut()}>Sign out</button>:<Link to="/books/account">Sign in</Link>}</nav><Outlet/></div></StoreContext.Provider>}
function Cover({book}){return book.cover?<img className="store-cover" src={book.cover} alt={`${book.title} cover`}/>:<div className={`store-cover placeholder ${book.id}`}><small>PGDEVHOUSE PUBLISHING</small><strong>{book.title}</strong><span>Patrick R. Grady</span><small>{book.coming?'COMING SOON':'TEMPORARY COVER'}</small></div>}
function ComingSoon({id}){return <Link className="button button-secondary" to={`/books?inquiry=${encodeURIComponent(id)}#book-inquiry`}>Coming soon · More information</Link>}
function Buy({book}){const {add,owned,cart,enabled}=useStore();const inCart=cart.includes(book.id)||cart.includes(BUNDLE.id)&&['lumen-grove','no-fixed-address'].includes(book.id);return owned.includes(book.id)?<Link className="button button-primary" to={`/books/read/${book.id}/full`}>Read book</Link>:!enabled?<ComingSoon id={book.id}/>:inCart?<Link className="button button-secondary" to="/books/cart">View cart</Link>:<button className="button button-primary" onClick={()=>add(book.id)}>Add to cart · {money(book.price)}</button>}
function BookCard({book}) {
 return <article className="store-card"><Link to={`/books/${book.id}`}><Cover book={book}/></Link><div className="store-copy"><span className="section-kicker">{book.genre}</span><h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>{book.subtitle&&<p className="store-subtitle">{book.subtitle}</p>}{book.tagline&&<p className="store-tagline">{book.tagline}</p>}<p>{book.description}</p>{book.coming?<><span className="store-coming-label">Coming soon</span><Link className="button button-secondary" to={`/books/${book.id}`}>About this book</Link></>:<><Link className="preview-link" to={`/books/read/${book.id}/sample`}>Free preview · {book.sample}</Link><Buy book={book}/></>}</div></article>
}
function FictionBundle(){
 const {add,cart,enabled}=useStore();
 return <div className="store-bundle"><span className="section-kicker">TWO BOOKS · ONE PRICE</span><h3>{BUNDLE.title}</h3><p>Lumen Grove + No Fixed Address. <s>$19.98</s> <strong>$14.99</strong> · Save $4.99.</p>{enabled?<button className="button button-primary" onClick={()=>add(BUNDLE.id)} disabled={cart.includes(BUNDLE.id)}>{cart.includes(BUNDLE.id)?'Added to cart':'Add fiction collection'}</button>:<ComingSoon id={BUNDLE.id}/>}</div>;
}
function BookCategory({category}){
 const {preview}=booksByCategory(category.id);
 if(!preview.length)return null;
 const headingId=`store-${category.id}-title`;
 return <section className="store-category" aria-labelledby={headingId}>
  <header className="store-category-header">
   <h2 id={headingId} className="store-section-title">{category.title}</h2>
   <p>{category.description}</p>
  </header>
  {preview.length>0&&<div className="store-grid store-category-grid">{preview.map(book=><BookCard key={book.id} book={book}/>)}</div>}
  {category.id==='fiction'&&<FictionBundle/>}

 </section>;
}
export function Bookshop(){
 const {enabled}=useStore();
 return <>
  <header className="store-intro"><span className="section-kicker">PGDEVHOUSE PUBLISHING</span><h1>Stories worth discovering.</h1><p>Independent fiction and practical nonfiction by Patrick R. Grady. Explore the books and enjoy free previews.</p>{!enabled&&<p className="store-notice">Coming soon — book sales are not open yet. Enjoy our free previews or inquire below.</p>}</header>
  {BOOK_CATEGORIES.map(category=><BookCategory key={category.id} category={category}/>)}
  <section className="store-upcoming" aria-labelledby="store-upcoming-title">
   <header><span className="section-kicker">IN DEVELOPMENT</span><h2 id="store-upcoming-title" className="store-section-title">Coming soon</h2><p>Upcoming fiction and nonfiction from PGDevHouse Publishing.</p></header>
   <div className="store-grid">{BOOKS.filter(book=>book.coming).map(book=><BookCard key={book.id} book={book}/>)}</div>
  </section>
  <BookInquiry/>
 </>;
}
export function BookDetail(){const {bookId}=useParams();const book=BOOKS.find(b=>b.id===bookId);if(!book)return <p>Book not found. <Link to="/books">Back to books</Link></p>;return <article className="store-detail"><Cover book={book}/><div><Link className="preview-link" to="/books">← Back to bookstore</Link><p className="section-kicker">{book.genre}</p><h1>{book.title}</h1>{book.subtitle&&<p className="store-subtitle">{book.subtitle}</p>}<p>Patrick R. Grady</p>{book.tagline&&<p className="store-tagline">{book.tagline}</p>}<p>{book.description}</p>{book.detail&&<p>{book.detail}</p>}{book.coming?<><span className="store-coming-label">Coming soon</span><p>Currently in development. Release date to be announced.</p></>:<><h2>{money(book.price)}</h2><p>Includes online reading, PDF and EPUB.</p><div className="store-actions"><Link className="button button-secondary" to={`/books/read/${book.id}/sample`}>Read free preview</Link><Buy book={book}/></div><p>Preview: {book.sample}</p></>}</div></article>}
export function Cart(){const {cart,remove,session,token,enabled,taxEnabled,refundsEnabled}=useStore();const [error,setError]=useState(''),[busy,setBusy]=useState(false);const total=cart.reduce((n,id)=>n+PRODUCTS.find(p=>p.id===id).price,0);async function checkout(){if(!enabled)return;setBusy(true);setError('');try{const d=await api('/checkout',token,{items:cart});window.location.assign(d.url)}catch(e){setError(e.message);setBusy(false)}}return <section className="store-panel"><h1>Your cart</h1>{cart.length?cart.map(id=>{const p=PRODUCTS.find(x=>x.id===id);return <div className="store-line" key={id}><strong>{p.title}</strong><span>{money(p.price)}</span><button onClick={()=>remove(id)}>Remove</button></div>}):<p>Your cart is empty.</p>}<h2>{taxEnabled?'Subtotal':'Total'}: {money(total)}</h2>{taxEnabled&&<p>Applicable taxes are calculated using your billing address at secure checkout.</p>}{refundsEnabled&&<p>Voluntary full refunds may be requested within two minutes of payment, before opening or requesting any full book in the order. Statutory rights and support for defective purchases are unaffected.</p>}{error&&<p role="alert">{error}</p>}{!enabled?<><p>Coming soon — book purchases are not available yet.</p><Link className="button button-secondary" to="/books#book-inquiry">Request more information</Link></>:!session?<Link className="button button-primary" to="/books/account">Sign in to purchase</Link>:<button className="button button-primary" disabled={busy||!cart.length} onClick={checkout}>{busy?'Opening checkout…':'Pay securely with Stripe'}</button>}<p><Link to="/books">Continue shopping</Link></p></section>}
export function Account(){const {session,enabled}=useStore();const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[signup,setSignup]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);const nav=useNavigate();async function submit(e){e.preventDefault();setBusy(true);setMessage('');try{const result=signup?await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/books/library'}}):await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(result.data.session)nav('/books/library');else setMessage('Check your email to confirm your account.')}catch(e){setMessage(e.message)}finally{setBusy(false)}}if(session)return <p>Signed in. <Link to="/books/library">My Library</Link> · <Link to="/books/reset-password">Change password</Link></p>;return <form className="store-panel store-account" onSubmit={submit}><h1>{signup?'Create an account':'Sign in'}</h1><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" minLength={signup?8:1} required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button button-primary" disabled={busy||signup&&!enabled}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button>{enabled&&<button type="button" onClick={()=>{setSignup(!signup);setMessage('')}}>{signup?'Already have an account?':'Create a customer account'}</button>}<Link to="/books/reset-password">Forgot password?</Link><p className="android-inquiry-privacy">Account information is handled by Supabase. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice (opens in a new tab)</a>.</p>{message&&<p role="status">{message}</p>}</form>}
export function Library(){const {ready,session,token,owned,refresh,notice}=useStore();const [message,setMessage]=useState(''),[historyVersion,setHistoryVersion]=useState(0);const location=useLocation();const pending=new URLSearchParams(location.search).get('checkout')==='success';async function download(id,fmt){setMessage('');try{const d=await api(`/access/${id}/${fmt}`,token);setHistoryVersion(v=>v+1);window.location.assign(d.url)}catch(e){setMessage(e.message);setHistoryVersion(v=>v+1)}}if(!ready)return <p>Loading library…</p>;if(!session)return <section className="store-panel"><h1>My Library</h1><Link to="/books/account">Sign in to see your purchased books</Link></section>;return <section className="store-panel"><h1>My Library</h1>{pending&&<p>Payment submitted. Your books will appear once Stripe confirms the payment. Refresh your library to check.</p>}<button onClick={()=>{refresh();setHistoryVersion(v=>v+1)}}>Refresh library</button>{notice&&<p role="alert">{notice}</p>}{message&&<p role="alert">{message}</p>}{!owned.length&&<p>No purchased books yet.</p>}{BOOKS.filter(b=>owned.includes(b.id)).map(b=><div key={b.id} className="store-line"><strong>{b.title}</strong><Link className="button button-primary" to={`/books/read/${b.id}/full`}>Read online</Link><button type="button" onClick={()=>download(b.id,'pdf')}>Download PDF</button><button type="button" onClick={()=>download(b.id,'epub')}>Download EPUB</button></div>)}<OrderHistory key={`${session.user.id}:${historyVersion}`} token={token} refreshLibrary={refresh}/></section>}
export function Reader(){const {bookId,mode}=useParams();const {token,ready}=useStore();const book=BOOKS.find(b=>b.id===bookId&&!b.coming);const key=`pgdh.reader.${bookId}.${mode}`;const [data,setData]=useState(null),[error,setError]=useState(''),[index,setIndex]=useState(()=>load(key,0)),[font,setFont]=useState(()=>load('pgdh.reader.font',19)),[theme,setTheme]=useState(()=>load('pgdh.reader.theme','dark'));
 useEffect(()=>{let alive=true;setData(null);setError('');setIndex(load(key,0));async function fetchBook(){try{if(!book||!['sample','full'].includes(mode))throw Error('Book not found.');if(mode==='full'&&!ready)return;if(mode==='full'&&!token)throw Error('Sign in to read your purchased books.');let d;if(mode==='full'){d=await api(`/reader/${bookId}`,token)}else{const r=await fetch(`/bookstore/samples/${bookId}.json`);if(!r.ok)throw Error('Unable to load preview.');d=await r.json()}if(!Array.isArray(d.sections)||!d.sections.length||d.sections.some(s=>!Array.isArray(s.blocks)))throw Error('Book text is unavailable.');if(alive)setData(d)}catch(e){if(alive)setError(e.message)}}fetchBook();return()=>{alive=false}},[bookId,mode,token,ready,key,book]);
 const sections=data?.sections||[];const n=Math.max(0,Math.min(Number(index)||0,sections.length-1));function go(i){setIndex(i);save(key,i);window.scrollTo(0,0)}
 return <section className="store-reader"><Link to={mode==='full'?'/books/library':`/books/${bookId}`}>← Back</Link><h1>{book?.title||'Reader'}</h1><p>{mode==='sample'?`Free preview: ${book?.sample||''}`:'Full edition'}</p><div className="reader-options"><label>Font size <select value={font} onChange={e=>{setFont(Number(e.target.value));save('pgdh.reader.font',Number(e.target.value))}}>{[16,19,22,25,28].map(n=><option key={n}>{n}</option>)}</select></label><label>Theme <select value={theme} onChange={e=>{setTheme(e.target.value);save('pgdh.reader.theme',e.target.value)}}><option value="dark">Dark</option><option value="light">Light</option><option value="sepia">Sepia</option></select></label></div>{error?<p role="alert">{error}</p>:!data?<p>Loading book…</p>:<><div className="reader-options"><label>Section <select value={n} onChange={e=>go(Number(e.target.value))}>{sections.map((s,i)=><option key={i} value={i}>{i+1}. {s.title}</option>)}</select></label></div><article className={`reader-paper ${theme}`} style={{fontSize:font}}>{sections[n]?.blocks.map((b,i)=>b.kind==='heading'?<h2 key={i}>{b.text}</h2>:<p key={i}>{b.text}</p>)}</article><div className="reader-pagination"><button disabled={n===0} onClick={()=>go(n-1)}>Previous</button><span>{n+1} / {sections.length}</span><button disabled={n===sections.length-1} onClick={()=>go(n+1)}>Next</button></div>{mode==='sample'&&n===sections.length-1&&book&&<div className="store-panel"><h2>End of the free preview</h2><Buy book={book}/></div>}</>}</section>}


// A recovery email establishes a Supabase session. The password is updated
// only for that authenticated user, never by email or by a client-supplied UID.
export function PasswordReset() {
  const {session,ready}=useStore();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [complete,setComplete]=useState(false);
  async function request(e) {
    e.preventDefault();setBusy(true);setMessage('');
    try {
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{
        redirectTo:window.location.origin+'/books/reset-password'
      });
      if(error)throw error;
      setMessage('If an account exists for that email, a recovery link will be sent. Open the newest email.');
    }catch(e){setMessage(e.message||'Unable to send recovery email. Try again.');}
    finally{setBusy(false);}
  }
  async function update(e) {
    e.preventDefault();setMessage('');
    if(password.length<8){setMessage('Use at least 8 characters.');return;}
    if(password!==confirm){setMessage('Passwords do not match.');return;}
    setBusy(true);
    try {
      const {data,error:authError}=await supabase.auth.getUser();
      if(authError||!data.user||data.user.id!==session?.user?.id)throw Error('Your session changed or expired. Request a fresh recovery link.');
      const {error}=await supabase.auth.updateUser({password});
      if(error)throw error;
      setPassword('');setConfirm('');setComplete(true);
    }catch(e){setMessage(e.message||'Unable to update password.');}
    finally{setBusy(false);}
  }
  if(!ready)return <section className="store-panel"><p>Checking your recovery session…</p></section>;
  if(complete)return <section className="store-panel store-account"><h1>Password updated</h1><p>Your new password is saved. Sign out using the bookstore navigation, then sign in with your new password to verify it.</p><Link to="/books/library">My Library</Link></section>;
  return <form className="store-panel store-account" onSubmit={session?update:request}>
    <h1>{session?'Set a new password':'Reset your password'}</h1>
    {session?<>
      <p>Changing the password for <strong>{session.user.email}</strong>.</p>
      <label>New password<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
    </>:<>
      <p>Enter your account email to request a password recovery link.</p>
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    </>}
    <button className="button button-primary" disabled={busy}>{busy?'Please wait…':session?'Save new password':'Send recovery email'}</button>
    {message&&<p role="status">{message}</p>}
    <Link to="/books/account">Back to sign in</Link>
  </form>;
}

function OrderHistory({token,refreshLibrary}) {
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[tick,setTick]=useState(0);
 async function reload(){try{const d=await api('/orders',token);setData({...d,loadedAt:Date.now()});setError('');}catch(e){setError(e.message);}}
 useEffect(()=>{let active=true;setData(null);api('/orders',token).then(d=>{if(active)setData({...d,loadedAt:Date.now()})}).catch(e=>{if(active)setError(e.message)});const timer=setInterval(()=>setTick(Date.now()),1000);return()=>{active=false;clearInterval(timer)}},[token]);
 async function requestRefund(order){if(!window.confirm('Request a full refund for this order? Access to every book in the order will be removed if the refund succeeds.'))return;setBusy(true);setError('');try{const d=await api('/refund',token,{session_id:order.session_id});await reload();await refreshLibrary();if(d.status!=='succeeded')setError('Refund status: '+d.status+'. Contact support if unresolved.');}catch(e){await reload();await refreshLibrary();setError(e.message);}finally{setBusy(false);}}
 return <section aria-label="Purchase history"><h2>Purchase history</h2><p>{data?.refunds_enabled?"Automatic full refunds are available for two minutes after payment, before opening the full reader or requesting a download. This applies to the whole order.":"Automatic refunds are currently unavailable."} Other refund rights are unaffected.</p><button type="button" onClick={reload} disabled={busy}>Refresh purchases</button>{error&&<p role="alert">{error}</p>}{!data?<p>Loading purchases…</p>:data.orders.length===0?<p>No orders yet.</p>:data.orders.map(o=>{const now=Date.parse(data.server_time)+Math.max(0,(tick||Date.now())-data.loadedAt);const seconds=Math.max(0,Math.ceil((Date.parse(o.refund_deadline)-now)/1000));const canRefund=o.eligible&&seconds>0;return <article className="store-line" key={o.session_id}><div><strong>{o.book_ids.map(id=>BOOKS.find(b=>b.id===id)?.title||id).join(' + ')}</strong><p>{money(o.amount_cents)} · {o.refund_state==='refunded'?'Refunded':o.refund_state==='processing'?'Refund under review':o.revoked?'Access revoked':'Purchased'}</p>{canRefund?<p>Refund window: {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</p>:o.refund_state==='none'&&!o.revoked?<p>{o.first_content_access_at?'Automatic refund unavailable: content accessed.':'Automatic refund unavailable.'}</p>:null}</div>{canRefund&&<button type="button" disabled={busy} onClick={()=>requestRefund(o)}>Request full refund</button>}</article>})}</section>
}
