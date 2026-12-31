"use client";
import {useEffect,useRef,useState} from "react";
import dynamic from "next/dynamic";

const Start = dynamic(()=>import("./Onboarding").then(m=>m.Onboarding));

/** Keep the optional profile editor off the initial rendering path. */
export function StartWhenVisible(){
 const section=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(false);
 useEffect(()=>{
   const el=section.current;
   if(!el)return;
   if(!("IntersectionObserver" in window)){
     const timer=setTimeout(()=>setActive(true),0);
     return ()=>clearTimeout(timer);
   }
   const observer=new IntersectionObserver(entries=>{
     if(entries.some(entry=>entry.isIntersecting)){
       observer.disconnect();
       setActive(true);
     }
   },{rootMargin:"240px"});
   observer.observe(el);
   return ()=>observer.disconnect();
 },[]);
 return <div ref={section} className="min-h-48">{active?<Start/>:<button type="button" className="btn btn-secondary" onClick={()=>setActive(true)}>Configurer mon espace</button>}</div>;
}
