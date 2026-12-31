"use client";
import {School,Passport,Scenery} from "./Carnet";
import Image from "next/image";
import Link from "next/link";
import {useState,useEffect,useRef} from "react";
import {at,dir,places,people,stops,trails,quests,type Place} from "./contenu";
import {publishedResources as units,getResource,RESOURCE_SUBJECTS,subjectLabel,normalize,type ResourceUnit} from "@/lib/resources/library";
import {RESOURCE_LEVELS,levelLabel} from "@/lib/workspace/levels";
import {isFavorite,toggleFavoriteItem,useActivity} from "@/lib/workspace/activity";
import {createLocalStore,useLocalStore} from "@/lib/workspace/store";
import {save,useList} from "@/components/ressources/Pick";

const progress=createLocalStore<string[]>("ak.exploration.v1",()=>[],v=>Array.isArray(v)?v.filter(x=>typeof x==="string"):null);
const HERE="Sur cet appareil, sans compte. Les personnes qui utilisent ce navigateur partagent le même carnet.";
const art:Record<string,string>={francais:"noisette",maths:"formes",sciences:"explorer","hg-emc":"carte",langage:"amis",arts:"arts",eps:"zoe",langues:"esteban"};
const levels=RESOURCE_LEVELS.filter(l=>units.some(u=>u.level===l.id));
const address=(u:ResourceUnit)=>u.transcript||u.id.startsWith("fonds-")?"/fiches/"+u.id:"/ressources?voir="+u.id;
function Picture({name,first=false}:{name:string;first?:boolean}){
 return <Image alt="" width={560} height={374} loading={first?"eager":"lazy"} unoptimized src={dir+name+".webp"}/>;
}
function Book({id}:{id:string}){
 const u=getResource(id);
 if(!u)return null;
 return <Link prefetch={false} className="voy-link" href={address(u)}>Ouvrir la fiche · {u.title} →</Link>;
}
function choice(ids:readonly string[],done:string[]){return ids.filter(id=>done.includes(id)).length}
function awardCount(done:string[]){
 return trails.filter((_,i)=>quests.slice(i*3,i*3+3).every(q=>done.includes(q[0]))).length+Number(stops.every((_,i)=>done.includes("escale"+i)));
}
function MapSchool({done}:{done:string[]}){
 return <>
  <School plan={<div className="voy-school">
   <svg role="img" aria-label="Plan de l’école. Cinq chemins relient la cour aux portes illustrées." viewBox="0 0 1100 545" preserveAspectRatio="none">
    <defs>
      <g id="tree"><ellipse cx="0" cy="12" rx="18" ry="7" fill="#466f4438"/><path stroke="#705632" strokeWidth="5" d="M0 14V-15"/><circle cy="-11" r="15" fill="#36705a"/><circle cy="-19" cx="-4" r="11" fill="#6c995d"/></g>
      <path id="roads" d="M170 125 Q265 282 550 275T930 122 M550 275 Q521 163 550 83 M550 275 Q240 303 275 436 M550 275 Q880 290 826 435"/>
    </defs>
    <path d="M-50 455Q96 565 135 259T555 79Q841 221 1160 40" fill="none" stroke="#92bf92" strokeWidth="150" opacity=".34"/>
    <path d="M-10 321Q200 240 109 433T533 522T1130 352" fill="none" stroke="#81b8be" strokeWidth="39"/>
    <path d="M-10 321Q200 240 109 433T533 522T1130 352" fill="none" stroke="#c0dde0" strokeWidth="2" strokeDasharray="22 38"/>
    <use href="#roads" stroke="#cea874" strokeWidth="39" fill="none"/>
    <use href="#roads" stroke="#fff1ce" strokeWidth="34" fill="none"/>
    <use href="#roads" stroke="#ab8769" strokeWidth="2" strokeDasharray="5 9" fill="none"/>
    {[[56,212],[95,233],[950,276],[999,301],[975,314],[750,90],[708,109],[732,129],[340,88],[379,62],[486,426],[530,407],[630,389],[46,440],[77,471],[1062,102],[1018,444],[988,429],[366,312]].map(([x,y])=><use key={x} href="#tree" x={x} y={y}/>)}
    <circle cx="550" cy="275" r="55" fill="#fff4cc" stroke="#bc9658" strokeWidth="4"/>
    <path fill="#185145" d="M550 228l9 37 37 10-37 10-9 37-9-37-37-10 37-10Z"/>
    <circle cx="550" cy="275" r="9" fill="#d88b34"/>
   </svg>
   {places.slice(1).map(([id,title,img],i)=><Link prefetch={false} key={id} href={at(id)} className={"voy-door door"+i}>
     <Picture name={img} first/><strong>{title}</strong>
   </Link>)}
  </div>}/>
  <div className="voy-between"><span>{awardCount(done)} / 4 insignes remportés</span><Link prefetch={false} className="voy-cta" href={at("aventures")}>Rejoindre les aventures →</Link></div>
 </>;
}

function Cards({books}:{books:ResourceUnit[]}){
 const activity=useActivity(), list=useList();
 return <div className="voy-books">{books.map(u=>{
  const favorite=isFavorite(activity,"ressource",u.id), file=u.files[0].href,selected=list.includes(file);
  return <article key={u.id}>
   <small>{levelLabel(u.level)} · {subjectLabel(u.subject)}</small>
   <h3><Link prefetch={false} href={address(u)}>{u.title}</Link></h3>
   <p>{u.domain}</p>
   <div className="voy-choices">
    <button aria-pressed={favorite} onClick={()=>toggleFavoriteItem({kind:"ressource",id:u.id,label:u.title,detail:u.domain,href:address(u)})}>{favorite?"★ Favori":"☆ Favori"}</button>
    <button aria-pressed={selected} onClick={()=>save(selected?list.filter(x=>x!==file):[...list,file])}>{selected?"− Pochette":"+ Pochette"}</button>
    <a href={file} download>PDF ↓</a>
   </div>
  </article>
 })}</div>
}
const wordsFor=new WeakMap<ResourceUnit,string>();
function keywords(u:ResourceUnit){
 let value=wordsFor.get(u);
 if(value===undefined){
   value=normalize([u.title,u.level,u.domain,u.objective,u.collectionTitle,u.keywords,subjectLabel(u.subject)].join(" "));
   wordsFor.set(u,value);
 }
 return value;
}
function Library(){
 const [shelf,setShelf]=useState(""),[level,setLevel]=useState(""),[query,setQuery]=useState(""),[n,setN]=useState(9);
 const terms=normalize(query).split(" ").filter(Boolean);
 const matches=units.filter(u=>(!shelf||u.subject===shelf)&&(!level||level===u.level)&&(!terms.length||terms.every(t=>keywords(u).includes(t))));
 return <>
 <div className="ak-case"><div className="voy-shelves">{RESOURCE_SUBJECTS.map(s=>{
   const count=units.filter(u=>u.subject===s.id&&(!level||u.level===level)).length;
   return <button key={s.id} aria-pressed={shelf===s.id} onClick={()=>{setShelf(shelf===s.id?"":s.id);setN(9)}}><Picture name={"mini-"+art[s.id]}/><span>{s.label} <small>({count})</small></span></button>
 })}</div></div>
 <div className="voy-filter"><input type="search" value={query} aria-label="Chercher sur les étagères" placeholder="Titre, mot ou notion…" onChange={e=>{setQuery(e.target.value);setN(9)}}/>
 <select value={level} aria-label="Classe" onChange={e=>{setLevel(e.target.value);setN(9)}}><option value="">Tous les niveaux</option>{levels.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}</select>
 <button onClick={()=>{setQuery("");setLevel("");setShelf("");setN(9)}}>Tout afficher</button></div>
 <div className="voy-between"><strong role="status">{matches.length} ressource{matches.length>1?"s":""}{shelf?" · "+subjectLabel(shelf):""}</strong><Link prefetch={false} href="/ressources">Recherche avancée →</Link></div>
 {!matches.length&&<p>Essaie un autre mot ou utilise « Tout afficher » pour retrouver les autres rayons.</p>}
 <Cards books={matches.slice(0,n)}/>
 {matches.length>n&&<button className="voy-cta" onClick={()=>setN(n+9)}>Voir la suite ({matches.length-n})</button>}
 </>;
}

function Question({id,ask,options,answer,why,next,complete}:{id:string;ask:string;options:readonly string[];answer:number;why:string;next:()=>void;complete:boolean}){
 const [picked,pick]=useState(-1),[warn,setWarn]=useState(false);
 const ok=picked===answer;
 function attempt(i:number){
  pick(i);
  if(i===answer){
    progress.update(prev=>prev.includes(id)?prev:[...prev,id]);
    try{if(!JSON.parse(localStorage.getItem(progress.key)||"[]").includes(id))setWarn(true)}catch{setWarn(true)}
  }
 }
 return <div className="voy-test">
  <p>{ask}</p>
  <div className="voy-options">{options.map((opt,i)=><button key={opt} disabled={ok} aria-pressed={picked===i} onClick={()=>attempt(i)}>{opt}</button>)}</div>
  <div role="status">{picked<0?(complete?"Mission déjà réussie. Tu peux la rejouer.":""):ok?"Bravo ! "+why:"Essaie encore. "+why}</div>
  {warn&&<p>Le navigateur empêche la sauvegarde. Garde cette page ouverte.</p>}
  {ok&&<button className="voy-cta" onClick={next}>Continuer →</button>}
 </div>
}
const coords=[[927,234],[870,295],[813,376],[960,424],[1085,449],[1061,443]];
function go(id:string){
 window.location.hash=id;

}
function Journey({done}:{done:string[]}){
 const [step,setStep]=useState(0),[wide,setWide]=useState(false);
 const [city,region,ask,a,b,why,book]=stops[step],id="escale"+step;
 useEffect(()=>{
   function restore(){
    const m=/^#escale([0-5])$/.exec(location.hash);
    if(m){setStep(Number(m[1]));document.getElementById("carnet")?.focus()}
   }
   restore();window.addEventListener("hashchange",restore);
   return ()=>window.removeEventListener("hashchange",restore);
 },[]);
 function move(i:number){window.history.replaceState(null,"","#escale"+i);setStep(i);document.getElementById("carnet")?.focus()}
 return <>
 <div className="voy-world">
  <div>
   <div className="voy-between"><strong>{wide?"Planisphère":"Europe et Afrique"}</strong>
    <button onClick={()=>setWide(!wide)}>{wide?"Zoom sur les étapes":"Voir le monde"}</button></div>
   <svg className="voy-sea" viewBox={wide?"0 0 1800 900":"770 190 370 305"} role="img" aria-label={"Trajet de Marseille à l’Ouganda. Étape sélectionnée, "+city}>
    <image href="/exploration/monde.svg" width="1800" height="900"/>
    <polyline fill="none" stroke="#903b25" strokeWidth={wide?6:2} strokeDasharray={wide?"12 5":"4 3"} points={coords.map(c=>c.join(",")).join(" ")}/>
    {coords.map(([x,y],i)=><g key={i} onClick={()=>move(i)} style={{cursor:"pointer"}}>
      <circle cx={x} cy={y} r={wide?12:10} fill={step===i?"#b43d25":"#133e36"} stroke="white" strokeWidth="1.5"/>
      {!wide&&<text x={x} y={y+4} fill="white" textAnchor="middle" fontSize="12" fontWeight="bold">{i+1}</text>}
    </g>)}
   </svg>
   <small>Itinéraire illustré · Fond de carte <a href="https://www.naturalearthdata.com/">Natural Earth</a></small>
   <div className="voy-stops">{stops.map(([name],i)=><button key={name} onClick={()=>move(i)} aria-pressed={i===step}>{i+1}. {name} {done.includes("escale"+i)?"✓":""}</button>)}</div>
  </div>
  <article id="carnet" tabIndex={-1}>
   <Scenery step={step}/>
   <small>Étape {step+1} / 6 · {region}</small><h2>{city}</h2>
   <Question key={id} id={id} ask={ask} options={[a,b]} answer={step%2} why={why} complete={done.includes(id)}
    next={()=>{const missing=stops.findIndex((_,i)=>!done.includes("escale"+i));if(missing<0)location.assign(at("cartable")+"#insignes");else move(step<5?step+1:missing)}}/>
   {step>=3&&<p>Pour l’enseignant · Dictée {step-2} du guide.</p>}
   <Book id={book}/>
  </article>
 </div>
 <div className="voy-between"><span>{choice(stops.map((_,i)=>"escale"+i),done)} / 6 escales réussies</span><Link prefetch={false} href="/voyage">Le carnet de dictées →</Link></div>
 </>;
}
function People({done}:{done:string[]}){
 return <div className="voy-gallery">{people.map(([name,img,role,story,task,book,mission])=>
 <article key={name}>
 <Picture name={img}/><div>
 <small>{role}</small><h2>{name}</h2><p>{story}</p>
 <p><b>{task}</b></p>
 <Link prefetch={false} className="voy-cta" href={at("aventures")+"#"+mission}>{done.includes(mission)?"Rejouer":"Ma mission"} →</Link>
 <Book id={book}/></div></article>)}</div>
}
function Awards({done}:{done:string[]}){
 const groups=[...trails.map(([,badge,img],i)=>({badge,img,keys:quests.slice(i*3,i*3+3).map(q=>String(q[0])),href:at("aventures")+"#"+quests[i*3][0]})),
 {badge:"Boussole du voyage",img:"carte",keys:stops.map((_,i)=>"escale"+i),href:at("voyage")}];
 return <section id="insignes">
 <h2>Mes insignes · {awardCount(done)} / 4</h2>
 <div className="voy-medals">{groups.map(({badge,img,keys,href})=>{
  const n=choice(keys,done),won=n===keys.length;
  return <Link key={badge} prefetch={false} href={href} className={won?"won":""}>
   <Picture name={img}/><strong>{badge}</strong><span>{won?"★ Obtenu":n+" / "+keys.length+" réussites"}</span>
  </Link>
 })}</div>
 </section>;
}
function Adventures({done}:{done:string[]}){
 const [selected,select]=useState(0);
 const target=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  function sync(){
    const n=quests.findIndex(q=>q[0]===location.hash.slice(1));
    if(n>=0){select(n);target.current?.focus()}
    else {const first=quests.findIndex(q=>!progress.get().includes(q[0]));select(first===-1?0:first)}
  }
  sync();
  window.addEventListener("hashchange",sync);
  return ()=>window.removeEventListener("hashchange",sync);
 },[]);
 const [id,title,img,grade,ask,a,b,c,answer,why,book]=quests[selected];
 function next(){
  const missing=quests.findIndex(q=>!done.includes(q[0]));
  if(missing<0)location.assign(at("cartable")+"#insignes");
  else go(quests[selected<8&&!done.includes(quests[selected+1][0])?selected+1:missing][0]);
 }
 return <>
 <div className="voy-quest">
  <div className="voy-list">{trails.map(([label,prize],i)=><section key={label}>
   <h3>{label}</h3>
   <small>{prize} · {choice(quests.slice(i*3,i*3+3).map(q=>q[0]),done)} / 3</small>
   {quests.slice(i*3,i*3+3).map(([key,title],n)=><button key={key} aria-pressed={id===key} onClick={()=>{select(i*3+n);go(key);target.current?.focus()}}>{done.includes(key)?"✓":i*3+n+1+"."} {title}</button>)}
  </section>)}</div>
  <div className="voy-mission" ref={target} tabIndex={-1}>
   <Picture name={img} first/><small>Mission {selected+1} / 9 · {grade}</small>
   <h2>{title}</h2>
   <Question key={id} id={id} ask={ask} options={[a,b,c]} answer={answer} why={why} next={next} complete={done.includes(id)}/>
   <Book id={book}/>
  </div>
 </div>
 <Awards done={done}/>
 </>;
}
function Bag({done}:{done:string[]}){
 const activity=useActivity(), list=useList();
 const books=(items:{kind:string;id:string}[])=>
  items.filter(x=>x.kind==="ressource").map(x=>getResource(x.id)).filter((x):x is ResourceUnit=>!!x);
 const liked=books(activity?.favorites??[]), recents=books(activity?.recents??[]).slice(0,6);
 return <>
  <div className="voy-between"><Link prefetch={false} className="voy-cta" href="/pochette">Ma pochette · {list.length} PDF →</Link><a className="voy-link" href="/cartable/index.html">Mes PDF hors connexion →</a>
  <button onClick={()=>window.print()}>Imprimer mon carnet</button></div>
  <Passport done={done}/>
  <Awards done={done}/>
  <h2>Mes favoris · {liked.length}</h2>
  {!liked.length&&<p>Choisis « ☆ Favori » dans <Link prefetch={false} href={at("bibliotheque")}>la bibliothèque</Link> pour retrouver une fiche ici.</p>}
  <Cards books={liked}/>
  {recents.length>0&&<><h2>Dernières consultations</h2><Cards books={recents}/></>}
  <div className="voy-between"><Link prefetch={false} href={at("bibliotheque")}>Choisir une fiche</Link><Link prefetch={false} href={at("aventures")}>Reprendre les aventures →</Link></div>
 </>;
}
export function Explorer({place}:{place:Place}){
 const done=useLocalStore(progress)??[];
 const [,title,img,intro]=places.find(v=>v[0]===place)!;
 return <main id="contenu-principal" className="voy">
  <nav aria-label="Les six espaces">{places.map(([id,label])=><Link key={id} prefetch={false} href={at(id)} aria-current={id===place?"page":undefined}>{id==="plan"?"Plan de l’école":label}</Link>)}</nav>
  <header><Picture name={img} first/><div><small>Académie Kerboeuf · {String(places.findIndex(x=>x[0]===place)+1).padStart(2,"0")} / 06</small><h1>{title}</h1><p>{intro}</p></div></header>
  {place==="plan"?<MapSchool done={done}/>:place==="voyage"?<Journey done={done}/>:place==="bibliotheque"?<Library/>:place==="compagnons"?<People done={done}/>:place==="cartable"?<Bag done={done}/>:<Adventures done={done}/>}
  <div className="index-tools"><Link prefetch={false} href="/">Choisir un niveau</Link><Link prefetch={false} href="/decouvrir/illustrations">Les illustrations de l’Académie</Link></div>
  <p className="voy-privacy">{HERE}</p>
 </main>
}
