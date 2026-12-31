import {notFound} from "next/navigation";
import {places,at} from "@/components/decouvrir/contenu";
import {Explorer} from "@/components/decouvrir/Explorer";
import {buildPageMetadata} from "@/content/seo";
import "./univers.css";
import "../album.css";
type Props={params:Promise<{lieu:string}>};
export const generateStaticParams=()=>places.map(([lieu])=>({lieu}));
export const dynamicParams=false;
async function place(p:Props){
 const {lieu}=await p.params;
 return places.find(v=>v[0]===lieu)??notFound();
}
export async function generateMetadata(p:Props){
 const [id,title,,description]=await place(p);
 return {...buildPageMetadata({path:at(id),title,description}),...(id==="cartable"?{robots:{index:false}}:{})};
}
export default async function Page(p:Props){
 const [id]=await place(p);
 return <Explorer place={id}/>;
}
