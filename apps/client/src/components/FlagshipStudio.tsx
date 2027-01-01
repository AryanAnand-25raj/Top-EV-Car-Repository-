import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useCatalog} from '../context/CatalogContext.js';
import {resolveAssetUrl,detectWebGLSupport} from '../lib/assets.js';
import {ambientAudio} from '../lib/audio.js';
const Studio=lazy(()=>import('../experience/Studio.js'));

export function FlagshipStudio({home}:{home:boolean}){
  const {allBrandFlagships,reducedMotion,selectFlagshipByVehicleSlug,hasStarted}=useCatalog();
  const [index,setIndex]=useState(1);
  const [supported]=useState(detectWebGLSupport);
  const [visible,setVisible]=useState(true);
  const motion=useRef({turn:0,scroll:0});
  const pointer=useRef<number|null>(null);
  const frame=useRef<HTMLDivElement>(null);
  const entry=allBrandFlagships[index]??allBrandFlagships[0];
  useEffect(()=>{
    const el=frame.current;
    if(!el)return;
    const track=()=>{
      const rect=el.getBoundingClientRect();
      const onscreen=rect.bottom>0 && rect.top<window.innerHeight;
      setVisible(onscreen);
      if(onscreen)motion.current.scroll=Math.max(0,-rect.top/rect.height);
    };
    track();
    window.addEventListener('scroll',track,{passive:true});
    window.addEventListener('resize',track);
    return ()=>{
      window.removeEventListener('scroll',track);
      window.removeEventListener('resize',track);
    }
  },[entry]);
  if(!entry)return null;
  const {vehicle}=entry;
  const fallback=<img className="studio-photo" src={resolveAssetUrl(vehicle.legacyDetails.image)} alt={vehicle.name}/>;
  const shift=(direction:number)=>{
    ambientAudio.pulse(direction>0);
    motion.current.turn=0;
    setIndex((index+direction+allBrandFlagships.length)%allBrandFlagships.length)
  };
  return <div className="motor-frame" ref={frame} aria-label="Flagship gallery" role="region">
    <div className="motor-scene" role="group" aria-label={vehicle.name+' in the studio'}
      onPointerDown={e=>{pointer.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        if(pointer.current===null)return;
        motion.current.turn+=(e.clientX-pointer.current)*.009;
        pointer.current=e.clientX;
      }}
      onLostPointerCapture={()=>{pointer.current=null}}>
      {supported?<Suspense fallback={fallback}>
        <Studio vehicle={vehicle} motion={motion} paused={!visible || (home && !hasStarted)} reduced={reducedMotion} fallback={fallback}/>
      </Suspense>:fallback}
    </div>
    <div className="studio-caption" aria-live="polite">
      <small>{String(index+1).padStart(2,'0')} / {allBrandFlagships.length}</small>
      <Link key={vehicle.slug} onClick={()=>selectFlagshipByVehicleSlug(vehicle.slug)} to="/drive" aria-label={'Drive '+vehicle.name}>{vehicle.name} <ArrowUpRight size={20}/></Link>
    </div>
    <div className="studio-arrows">
      <button aria-label="Previous flagship" onClick={()=>shift(-1)}><ArrowLeft/></button>
      <button aria-label="Next flagship" onClick={()=>shift(1)}><ArrowRight/></button>
    </div>
  </div>
}
