import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useCatalog } from '../../context/CatalogContext.js';

export function LoadingScreen({onStart}:{onStart?: (withAudio:boolean)=>void}) {
  const {startExperience,reducedMotion} = useCatalog();
  const panel=useRef<HTMLDialogElement>(null);
  const count=useRef<HTMLSpanElement>(null);
  const finish=()=>{startExperience(false);onStart?.(false)};
  const complete=useRef(finish);
  complete.current=finish;

  useLayoutEffect(()=>{
    const el=panel.current!;
    el.showModal?.();
    const counter={n:0};
    const tl=gsap.timeline({onComplete:()=>complete.current()});
    if(reducedMotion){
      count.current!.textContent='100';
      tl.to(el,{opacity:0,duration:.16,delay:.35});
    }else{
      tl.fromTo('.ignition-outline',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.04,ease:'power2.inOut'},0)
        .from(el.querySelectorAll('circle'),{scale:0,transformOrigin:'center',stagger:.055,duration:.38,ease:'back.out'},.33)
        .from(el.querySelectorAll('b'),{yPercent:115,stagger:.026,duration:.55,ease:'power3.out'},.68)
        .to(counter,{n:100,duration:1.55,ease:'power2.inOut',onUpdate:()=>{
          count.current!.textContent=String(Math.round(counter.n)).padStart(3,'0');
        }},0)
        .to(el.querySelector('.ignition-mark'),{y:-24,opacity:0,duration:.3},1.82)
        .to(el,{clipPath:'inset(0 0 100% 0)',duration:.72,ease:'power4.inOut'},1.96);
    }
    return ()=>{tl.kill();el.close?.()};
  },[reducedMotion]);

  return <dialog className="ignition" aria-label="ARYAN EV PROJECT" ref={panel} onCancel={finish}>
    <button type="button" aria-label="Start" title="Skip intro" onClick={finish}>
      <span className="ignition-mark">
        <svg viewBox="0 0 360 108" aria-hidden="true">
          <path className="ignition-outline" pathLength="1" strokeDasharray="1" d="M12 70L19 51L60 43Q113 10 174 13Q202 13 251 42Q313 45 337 61L347 78L317 80M256 80H102M43 80H12V70M104 45L230 43Q197 22 170 22Q140 22 104 45Z"/>
          {[72,286].map(x=><circle key={x} cx={x} cy="77" r="20" strokeWidth="10"/>)}
          <path className="ignition-road" strokeDasharray="90 27 14 18" d="M0 105H360" strokeWidth="2"/>
        </svg>
        <span>{'ARYAN EV PROJECT'.split('').map((c,i)=><b key={i}>{c===' '?'\u00a0':c}</b>)}</span>
      </span>
      <span className="ignition-count" aria-hidden="true" ref={count}>000</span>
    </button>
  </dialog>
}
