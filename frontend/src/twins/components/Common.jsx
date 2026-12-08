import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
export function Heading({eyebrow='ADVENTURE CLUB',title,children}){return <header className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children&&<p>{children}</p>}</header>}
export function ButtonLink({to,children,secondary=false}){return <Link className={`button ${secondary?'secondary':''}`} to={to}>{children}<ArrowRight size={18}/></Link>}
