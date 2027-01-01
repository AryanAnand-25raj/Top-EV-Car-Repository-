import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext.js';
import { ambientAudio } from '../../lib/audio.js';
import { LoadingScreen } from './LoadingScreen.js';

const destinations = [['/', 'Home'],['/catalog','Catalog'],['/drive','Drive'],['/showroom','Showroom'],['/credits','Credits']];

export function HudHeader() {
  const { pathname } = useLocation();
  const { audioEnabled, toggleAudio, reducedMotion, toggleReducedMotion } = useCatalog();
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open,setOpen] = useState(false);
  const [replay,setReplay] = useState(false);
  const showcase = pathname==='/' || pathname==='/catalog';
  useLayoutEffect(() => {
    const el = header.current!;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--header-height', el.offsetHeight + 'px');
    const scroll = () => el.toggleAttribute('data-scrolled',window.scrollY>14);
    measure();scroll();
    const observer = new ResizeObserver(measure);
    observer.observe(el,{box:'border-box'});
    window.addEventListener('scroll',scroll,{passive:true});
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll',scroll);
      root.style.removeProperty('--header-height');
    };
  }, []);
  useEffect(()=>{setOpen(false)},[pathname]);
  useEffect(()=>{
    if(!open)return;
    const close=(e:Event)=>{if(!header.current?.contains(e.target as Node)) setOpen(false)};
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}};
    document.addEventListener('pointerdown',close);
    document.addEventListener('focusin',close);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('pointerdown',close);
      document.removeEventListener('focusin',close);
      document.removeEventListener('keydown',escape);
    };
  },[open]);

  return <>
    <header className="hud-header" data-overlay={showcase} ref={header}>
      <div className="wordmark">
        <Link to="/" onClick={()=>{setOpen(false);if(pathname==='/' && window.scrollY)window.scrollTo({top:0,behavior:reducedMotion?'instant':'smooth'})}}>ARYAN EV PROJECT</Link>
        <small data-testid="header-disclaimer">{MANDATORY_DISCLAIMERS.header}</small>
      </div>
      <div className="studio-tools">
        <button type="button" className="wave" aria-pressed={audioEnabled} aria-label={audioEnabled?'Mute ambient audio':'Unmute ambient audio'} title={audioEnabled?'Sound off':'Sound on'} onClick={toggleAudio}>
          <svg viewBox="0 0 48 22" aria-hidden="true"><path d={audioEnabled?'M0 11Q6 -7 12 11T24 11T36 11T48 11':'M12 11H36'} /></svg>
        </button>
        <Link className="solid-pill" to={pathname==='/drive'?'/catalog':'/drive'} onClick={()=>setOpen(false)}>{pathname==='/drive'?'Catalog':'Let’s drive'}<i/></Link>
        <button className="menu-toggle" ref={trigger} aria-expanded={open} aria-controls="project-links" onClick={()=>{ambientAudio.pulse(!open);setOpen(!open)}}>{open?'Close':'Menu'}<i/></button>
        {open && <div id="project-links" data-lenis-prevent="">
          <nav aria-label="Primary navigation">
            {destinations.map(([url,label])=><NavLink key={url} to={url} onClick={()=>{setOpen(false);if(pathname===url && window.scrollY)window.scrollTo(0,0)}}>{label}<ArrowUpRight aria-hidden="true"/></NavLink>)}
          </nav>
          <div className="menu-settings">
            <button aria-pressed={reducedMotion} aria-label={reducedMotion?'Enable full motion':'Enable reduced motion'} onClick={toggleReducedMotion}>Reduce motion <i/></button>
            <button onClick={()=>{setOpen(false);setReplay(true)}}>Replay intro <RotateCcw size={16}/></button>
          </div>
        </div>}
      </div>
    </header>
    {replay && <LoadingScreen onStart={()=>setReplay(false)}/>}
  </>;
}
