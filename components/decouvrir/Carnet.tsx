"use client";
import Link from "next/link";
import Image from "next/image";
import {useEffect,useState} from "react";
import {createLocalStore,useLocalStore} from "@/lib/workspace/store";
import {places,dir,stops,at} from "./contenu";

const names=["Manchot","Hérisson","Écureuil","Grenouille","Lynx","Castor"];
const inks=["#185c73","#a04325","#714175","#2d6648","#8e3927","#234d80"];
const icons=["⚓","▲","☀","♣","✦","☾"];

const alias=createLocalStore("ak.passeport.v1",()=>"",v=>typeof v==="string"?v.slice(0,22):null);

export function School({plan}:{plan:React.ReactNode}){
 const [map,toggle]=useState(false);
 return <>
  <div className="voy-between ak-choice"><b>{map?"Les chemins de la cour":"Les fenêtres de l’école"}</b><button aria-pressed={map} onClick={()=>toggle(!map)}>{map?"Voir la façade":"Voir le plan"}</button></div>
  {map?plan:<div className="voy-school ak-campus">
    <div className="ak-roof" aria-hidden="true"><i/></div>
    <div className="ak-windows">{places.slice(1).map(([id,title,img])=>
     <Link key={id} href={at(id)} prefetch={false} className="voy-door ak-pane">
      <Image alt="" width={300} height={260} unoptimized src={dir+"mini-"+img+".webp"}/>
      <strong>{title}</strong>
     </Link>)}</div>
  </div>}
 </>;
}
export function Scenery({step}:{step:number}){
 return <Image alt="" key={step} width={600} height={300} unoptimized src={dir+["esteban","gaston","amis","noisette","carte","explorer"][step]+".webp"}/>;
}
export function Passport({done}:{done:string[]}){
 const nickname=useLocalStore(alias)??"";
 const total=stops.filter((_,i)=>done.includes("escale"+i)).length;
 const [writing,edit]=useState(false);
 const [draft,set]=useState("");
 return <section className="ak-passport" aria-label="Passeport de voyage">
 <div><small>Académie Kerboeuf · {total} / 6</small><h2>Mon passeport</h2>
 <p className="ak-signed">{nickname||"Voyageur mystère"}</p>
 {writing?<form onSubmit={e=>{e.preventDefault();alias.set(draft.trim());edit(false)}}>
 <label>Choisis un surnom, sans ton vrai nom<input autoFocus maxLength={22} placeholder={names[0]+" bleu"} value={draft} onChange={e=>set(e.target.value)}/></label>
 <button>Enregistrer</button> <button type="button" onClick={()=>edit(false)}>Annuler</button>
 </form>:<button onClick={()=>{set(nickname);edit(true)}}>{nickname?"Modifier":"Choisir un surnom"}</button>}
 {nickname&&!writing&&<button onClick={()=>alias.set("")}>Effacer le surnom</button>}
 <p>Ce surnom est visible sur ce navigateur partagé.</p></div>
 <div className="ak-stamps">{stops.map(([city],i)=>{
 const won=done.includes("escale"+i);
 return <Link key={city} href={at("voyage")+"#escale"+i} prefetch={false} style={{color:won?inks[i]:"#665d51"}} className={won?"ink":""}>
 <span aria-hidden="true">{won?icons[i]:"·"}</span><b>{city}</b><em>{won?"Validé":"À explorer"}</em></Link>})}</div>
 </section>;
}
export function Album({pages,folder,title}:{pages:[string,string][];folder:string;title:string}){
 const [index,select]=useState(0);
 useEffect(()=>{
  function read(){
   const i=pages.findIndex(([id])=>"#p"+id===location.hash);
   select(i<0?0:i);
  }
  read();window.addEventListener("hashchange",read);
  return ()=>window.removeEventListener("hashchange",read);
 },[pages]);
 const [id,label]=pages[index]??pages[0];
 const url="/originaux/"+folder+"/"+id+".png";
 function move(i:number){
  select(i);window.history.replaceState(null,"","#p"+pages[i][0]);
 }
 return <div className="index-reader">
 <div className="index-bar"><button disabled={index===0} onClick={()=>move(index-1)} aria-label="Image précédente">←</button>
 <select aria-label="Choisir une image" value={index} onChange={e=>move(Number(e.target.value))}>{pages.map(([file,text],i)=><option value={i} key={file}>{text}</option>)}</select>
 <button disabled={index===pages.length-1} onClick={()=>move(index+1)} aria-label="Image suivante">→</button></div>
 <div className="index-readtools"><a href={url}>Agrandir</a><a href={url} download={title+" - "+label+".png"}>Télécharger le PNG</a><button onClick={()=>window.print()}>Imprimer</button></div>
 <a href={url} className="index-sheet"><Image key={id} src={url} alt={title+" · "+label} loading="eager" unoptimized width={1000} height={1400}/></a>
 <div className="index-pages">{pages.map(([file,text],i)=><button type="button" key={file} aria-pressed={i===index} onClick={()=>{move(i);document.querySelector(".index-bar")?.scrollIntoView({block:"start"})}}>{text}</button>)}</div>
 </div>;
}
