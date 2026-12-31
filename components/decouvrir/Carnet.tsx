import Link from "next/link";
import Image from "next/image";
import {useState} from "react";
import {createLocalStore,useLocalStore} from "@/lib/workspace/store";
import {places,dir,stops,at} from "./contenu";

const names=["Manchot","Hérisson","Écureuil","Grenouille","Lynx","Castor"];
const inks=["#185c73","#a04325","#714175","#2d6648","#8e3927","#234d80"];
const icons=["⚓","▲","☀","♣","✦","☾"];
const landscapes=["Le Vieux-Port","Les sommets de l’Atlas","La côte de Dakar","La forêt","La savane","Le lac au crépuscule"];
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
 return <div key={step} className="ak-postcard">
   <Image src={"/exploration/escale-"+step+".svg"} width={600} height={234} alt={landscapes[step]} unoptimized loading="eager"/>
   <Image src={dir+"mini-"+(step%2?"gaston":"esteban")+".webp"} alt={step%2?"Gaston":"Esteban"} width={100} height={100} unoptimized/>
 </div>;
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
