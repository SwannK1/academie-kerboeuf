"use client";
import {useSyncExternalStore} from "react";
import Link from "next/link";
const key="ak.pochette.1";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(key,fn);return ()=>{window.removeEventListener("storage",fn);window.removeEventListener(key,fn)}}
function read(){try{return localStorage.getItem(key)||"[]"}catch{return "[]"}}
export function useList(){
 const raw=useSyncExternalStore(subscribe,read,()=>"[]");
 try{return Array.from(new Set((JSON.parse(raw) as string[]).filter(f=>typeof f==="string" && f.startsWith("/") && !f.startsWith("//"))))}catch{return []}
}
export function save(files:string[]){try{localStorage.setItem(key,JSON.stringify(files));window.dispatchEvent(new Event(key))}catch{alert("Stockage local indisponible. Autorisez le stockage pour conserver votre sélection.")}}
export function Pick({href}:{href:string}){
 const files=useList(),on=files.includes(href);
 return <><button className="btn btn-primary px-4 min-h-11" aria-pressed={on} onClick={()=>save(on?files.filter(f=>f!==href):[...files,href])}>{on?"Retirer de la pochette":"Ajouter à ma pochette"}</button>
 <Link prefetch={false} className="py-3 underline" href="/pochette">Ma pochette ({files.length})</Link></>
}
