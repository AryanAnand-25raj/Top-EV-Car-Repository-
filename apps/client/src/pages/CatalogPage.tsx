import {useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,ArrowUpRight,Search,LayoutGrid,Rows2} from 'lucide-react';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import {useCatalog} from '../context/CatalogContext.js';
import {resolveAssetUrl} from '../lib/assets.js';
import {FlagshipStudio} from '../components/FlagshipStudio.js';

function CollectionIntro({home}:{home:boolean}){
  const {brands,vehicles,reducedMotion,allBrandFlagships}=useCatalog();
  const photo=allBrandFlagships[0]?.vehicle;
  const jump=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:reducedMotion?'instant':'smooth'});
  return <>
    {home && <section className="front-cover">
      <h1><span>Explore India’s electric cars in 3D,</span> <span>from compact city hatchbacks</span> <span>to long-range grand tourers.</span></h1>
      <FlagshipStudio home/>
      <button className="plus-rail" onClick={()=>jump('collection')}><i/><i/>Scroll to explore<i/><i/></button>
    </section>}
    <section id="collection" className="collection-intro">
      <svg className="road-curve" viewBox="0 0 650 740" fill="none" aria-hidden="true">
        <path pathLength="1" d="M-30 10C292 43 500 268 491 481S39 827 46 535C51 310 448 382 625 659" stroke="currentColor" strokeWidth="35" strokeLinecap="round"/>
      </svg>
      <h2 id="catalog-heading"><span>Electric cars,</span> up close.</h2>
      <div className="collection-intro-row">
        {home && photo ? <Link to="/showroom" className="print-photo">
          <img loading="lazy" src={resolveAssetUrl(photo.legacyDetails.image)} alt={photo.name}/>
          <span>Showroom <ArrowUpRight/></span>
        </Link>:<FlagshipStudio home={false}/>}
        <div className="collection-copy">
          <small>{brands.length} Brands · {vehicles.length} EVs</small>
          <p>How far can you go on a charge? Compare claimed range, battery sizes and prices across India’s electric cars. Pick a model to see how its variants differ.</p>
          <button className="white-pill" onClick={()=>jump('models')}><i/>Browse all models</button>
        </div>
      </div>
    </section>
  </>
}

export function CatalogPage({home=false}:{home?:boolean}){
  const {brands,vehicles,discrepancies,allBrandFlagships,selectFlagshipByVehicleSlug}=useCatalog();
  const [selectedBrand,setBrand]=useState('all');
  const [search,setSearch]=useState('');
  const [list,setList]=useState(false);
  const fleet=useMemo(()=>{
    const flagships=new Set(allBrandFlagships.map(e=>e.vehicle.slug));
    const other=vehicles.filter(v=>!flagships.has(v.slug));
    return [...allBrandFlagships.map(e=>e.vehicle),...other];
  },[vehicles,allBrandFlagships]);
  const filtered=fleet.filter(v=>(selectedBrand==='all'||v.brandSlug===selectedBrand)&&
    [v.name,v.brandName,v.bodyStyle,...v.aliases].some(t=>t.toLowerCase().includes(search.trim().toLowerCase())));
  return <div className="collection" data-home={home}>
    <CollectionIntro home={home}/>
    <section id="models" aria-label="Electric car catalog">
      <div className="index-title">
        <h2>Catalog<sup>({filtered.length})</sup></h2>
        <div className="view-options">
          <button aria-label="Gallery view" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid size={19}/></button>
          <button aria-label="List view" aria-pressed={list} onClick={()=>setList(true)}><Rows2 size={19}/></button>
        </div>
      </div>
      <div role="search" className="index-tools">
        <label><Search size={20}/><input aria-label="Search EV models or brands" id="catalog-search-input" type="search" placeholder="Search cars, brands or body styles" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        <select id="catalog-brand-select" aria-label="Filter by brand" value={selectedBrand} onChange={e=>setBrand(e.target.value)}>
          <option value="all">All brands ({brands.length})</option>
          {brands.map(b=><option key={b.slug} value={b.slug}>{b.name} ({b.modelCount})</option>)}
        </select>
        <small aria-live="polite">Showing {filtered.length} of {vehicles.length} models</small>
        {(search||selectedBrand!=='all')&&<button onClick={()=>{setSearch('');setBrand('all')}}>Reset</button>}
      </div>
      {filtered.length===0 && <p className="no-matches">No cars match these filters. Try a different brand or model.</p>}
      <div className="edition-grid" data-list={list}>
        {filtered.map(v=>{
          const detail=v.legacyDetails;
          const flagship=allBrandFlagships.some(e=>e.vehicle.slug===v.slug);
          return <article key={v.slug} className="vehicle-card">
            <Link to={'/vehicle/'+v.slug} className="model-link">
              <div className="vehicle-card-media"><img src={resolveAssetUrl(detail.image)} alt={detail.imageAlt} loading="lazy" decoding="async"/></div>
              <div className="model-info">
                <small>{v.brandName} <i/> {v.bodyStyle}</small>
                <h3><ArrowRight aria-hidden="true"/>{v.name}</h3>
              </div>
              <div className="model-data">
                <span>{detail.startingPrice?.split(/ ex-showroom| \(| \/ /)[0] || 'See pricing'}</span>
                <span>{detail.rangeSummary || 'See range'}</span>
              </div>
            </Link>
            {flagship&&<Link className="drive-link" aria-label={'Drive '+v.name+' in 3D'} to="/drive" onClick={()=>selectFlagshipByVehicleSlug(v.slug)}>Drive in 3D <ArrowUpRight size={15}/></Link>}
          </article>
        })}
      </div>
      <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>
      {discrepancies.length>0 && <details className="catalog-notes"><summary>Catalog notes ({discrepancies.length})</summary>
        {discrepancies.map(d=><aside key={d.id}><strong>{d.brandSlug}</strong> {d.summary} {d.resolution}</aside>)}
      </details>}
      <Link className="end-link" to="/showroom">Visit the showroom <ArrowUpRight/></Link>
    </section>
  </div>
}
