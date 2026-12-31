"use client";
import {useState,useSyncExternalStore} from "react";
import Link from "next/link";
import {publishedResources,FILE_TYPE_LABELS} from "@/lib/resources/library";
const catalog=new Map(publishedResources.flatMap(u=>u.files.map(f=>[f.href,u.level.toUpperCase()+" · "+u.title+" · "+FILE_TYPE_LABELS[f.type]] as const)));
const key="ak.pochette.1";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(key,fn);return ()=>{window.removeEventListener("storage",fn);window.removeEventListener(key,fn)}}
function read(){try{return localStorage.getItem(key)||"[]"}catch{return "[]"}}
function useList(){
 const raw=useSyncExternalStore(subscribe,read,()=>"[]");
 try{return Array.from(new Set((JSON.parse(raw) as string[]).filter(f=>catalog.has(f))))}catch{return []}
}
function save(files:string[]){try{localStorage.setItem(key,JSON.stringify(files));window.dispatchEvent(new Event(key))}catch{alert("Stockage local indisponible. Autorisez le stockage pour conserver votre sélection.")}}
export function Pick({href}:{href:string}){
 const files=useList(),on=files.includes(href);
 return <><button className="btn btn-primary px-4 min-h-11" aria-pressed={on} onClick={()=>save(on?files.filter(f=>f!==href):[...files,href])}>{on?"Retirer de la pochette":"Ajouter à ma pochette"}</button>
 <Link className="py-3 underline" href="/pochette">Ma pochette ({files.length})</Link></>
}
export function Pocket(){
 const files=useList(),[msg,status]=useState(""),[busy,setBusy]=useState(false);
 const move=(i:number,j:number)=>{const a=[...files];[a[i],a[j]]=[a[j],a[i]];save(a)};
 async function keep(f:string){
 try{
 const reg=await navigator.serviceWorker.register("/cartable/sw.js");
 if(!reg.active){const w=reg.installing||reg.waiting;if(w) await new Promise<void>((ok,fail)=>{w.onstatechange=()=>{if(w.state==="activated")ok();if(w.state==="redundant")fail()}})}
 const r=await fetch(f,{cache:"no-store"});
 if(!r.ok||!r.headers.get("content-type")?.includes("application/pdf"))throw Error();
 await (await caches.open("ak-pdf-1")).put(f,new Response(await r.blob(),{headers:{"Content-Type":"application/pdf","x-label":encodeURIComponent(catalog.get(f)!)}}));
 status("PDF enregistré dans le cartable.");
 }catch{status("Enregistrement impossible. Téléchargez le fichier directement.")}
 }
 async function combine(){
 setBusy(true);status("Assemblage sur cet appareil…");
 try{
 const {PDFDocument}=await import("pdf-lib");const out=await PDFDocument.create();let shape="",bytes=0;
 for(const f of files){
 const res=await fetch(f);if(!res.ok)throw Error();
 const data=await res.arrayBuffer();bytes+=data.byteLength;if(bytes>60000000){status("Plus de 60 Mo. Préparez deux pochettes plus petites.");return}
 const doc=await PDFDocument.load(data);
 for(const p of doc.getPages()){
 const format=[Math.round(p.getWidth()),Math.round(p.getHeight()),p.getRotation().angle].join("/");
 if(shape&&shape!==format){status("Formats ou orientations différents. Téléchargez les PDF séparément ou regroupez les mêmes formats.");return}shape=format}
 for(const p of await out.copyPages(doc,doc.getPageIndices()))out.addPage(p);
 }
 const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([new Uint8Array(await out.save())],{type:"application/pdf"}));link.download="ma-pochette.pdf";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);status("PDF prêt pour l’impression.");
 }catch{status("Assemblage impossible. Utilisez les liens individuels ci-dessous.")}finally{setBusy(false)}
 }
 return <div className="space-y-5"><p>Sélection conservée dans ce navigateur sur cet appareil. Les guides du voyage restent séparés.</p>
 <Link className="inline-block py-3 underline" href="/ressources">Choisir des ressources</Link> · <a className="underline" href="/cartable/index.html">Ouvrir le cartable hors connexion</a>
 {!files.length?<p>Ouvrez une fiche et choisissez « Ajouter à ma pochette ».</p>:<>
 <ol>{files.map((f,i)=><li className="border-t border-line py-4" key={f}><a href={f} download className="font-semibold underline">{i+1}. {catalog.get(f)} (PDF)</a>
 <div className="flex flex-wrap gap-4">{i>0&&<button className="py-3" onClick={()=>move(i,i-1)}>Monter</button>}{i+1<files.length&&<button className="py-3" onClick={()=>move(i,i+1)}>Descendre</button>}<button className="py-3" onClick={()=>save(files.filter(x=>x!==f))}>Retirer</button>
 {!f.startsWith("/studio/")&&<button className="py-3 underline" onClick={()=>keep(f)}>Enregistrer hors connexion</button>}
 {f.startsWith("/voyage/")&&<a className="py-3 underline" download href={f.replace(".pdf","-guide.pdf")}>Guide enseignant</a>}</div></li>)}</ol>
 <button disabled={busy} className="btn btn-primary px-4 py-3" onClick={combine}>Télécharger la pochette en PDF</button></>}
 <p role="status">{msg}</p></div>
}
