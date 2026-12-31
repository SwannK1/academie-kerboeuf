import {psDomains} from "@/content/levels/maternelle/ps-domains";
import {msDomains} from "@/content/levels/maternelle/ms-domains";
import {gsDomains} from "@/content/levels/maternelle/gs-domains";
import {getPublicStatusKey} from "@/content/public-status";
import Link from "next/link";
import {notFound} from "next/navigation";
import {places,at,gallery,notebooks,sourcesCE1} from "@/components/decouvrir/contenu";
import {Explorer} from "@/components/decouvrir/Explorer";
import {Album} from "@/components/decouvrir/Carnet";
import {buildPageMetadata} from "@/content/seo";
import {publishedResources as units,RESOURCE_SUBJECTS,FILE_TYPE_LABELS} from "@/lib/resources/library";
import {RESOURCE_LEVELS} from "@/lib/workspace/levels";
import "./univers.css";
import "../album.css";

type Props={params:Promise<{lieu:string}>};
const routes=new Map<string,string>(places.map(([id,title])=>[id,title]));
routes.set("illustrations","Les illustrations");
for(const [l,name,story] of notebooks) routes.set("carnet-"+l,name+" · "+story);
const levels=RESOURCE_LEVELS;
const nursery:Record<string,typeof psDomains>={ps:psDomains,ms:msDomains,gs:gsDomains};
for(const level of levels){
 routes.set(level.id,level.label);
 for(const s of RESOURCE_SUBJECTS) if(units.some(u=>u.level===level.id&&u.subject===s.id))
  routes.set(level.id+"-"+s.id,level.label+" · "+s.label);
}
export const generateStaticParams=()=>Array.from(routes.keys(),lieu=>({lieu}));
export const dynamicParams=false;
export async function generateMetadata({params}:Props){
 const {lieu}=await params;
 const title=routes.get(lieu)??notFound();
 const description=places.find(v=>v[0]===lieu)?.[3]??("Ressources de l’Académie Kerboeuf · "+title);
 return {...buildPageMetadata({path:at(lieu),title,description}),...(lieu==="cartable"?{robots:{index:false}}:{})};
}
function sheets(l:string):[string,string][]{
 const variants:Record<string,string[]>={cm2:["09-bis","11-bis","24-bis","24-ter","35-bis","37-38","42-bis"],cm1:["38-bis"]};
 const out:[string,string][]=[];
 for(let n=1;n<=(l==="ce1"?31:48);n++){
   if(l==="ce1"&&n===29)continue;
   const id=String(n).padStart(2,"0");
   out.push([l==="cm2"&&n===7?"07-bis":id,"Page "+n]);
   for(const v of variants[l]??[]) if(v.startsWith(id+"-"))out.push([v,v==="37-38"?"Pages 37 et 38":"Page "+n+" "+v.split("-")[1]]);
 }
 return out;
}
export default async function Page({params}:Props){
 const {lieu}=await params;
 const place=places.find(v=>v[0]===lieu);
 if(place)return <Explorer place={place[0]}/>;
 const title=routes.get(lieu)??notFound();
 const isGallery=lieu==="illustrations";
 const reader=lieu.startsWith("carnet-");
 const level=reader?lieu.slice(7):lieu.split("-")[0];
 const subject=lieu.slice(level.length+1);
 const items=units.filter(u=>u.level===level);
 const list=items.filter(u=>u.subject===subject);
 const book=notebooks.find(b=>b[0]===level);
 const label=levels.find(l=>l.id===level)?.label;
 const longLabel:Record<string,string>={ps:"petite section",ms:"moyenne section",gs:"grande section"};
 const illustration=gallery.indexOf("Niveau "+(longLabel[level]??label))+1;
 return <main className="index-ak" id="contenu-principal">
 <nav aria-label="Retour"><Link href="/" prefetch={false}>← Niveaux</Link>
 {label&&(reader||subject)&&<Link href={at(level)} prefetch={false}>← {label} · Matières</Link>}
 {isGallery&&<Link href={at("plan")} prefetch={false}>L’univers</Link>}</nav>
 <h1>{title}</h1>
 {isGallery||reader?<>{level==="ce1"&&<p>La page 29 manque dans les originaux disponibles.</p>}
 <Album folder={isGallery?"galerie":level} title={title} pages={isGallery?gallery.flatMap((text,i):[string,string][]=>text?[[String(i+1),text]]:[]):sheets(level)}/></>:subject?
 <><p>{list.length} ressource{list.length>1?"s":""} · Choisis un document pour l’ouvrir.</p>
 <div className="index-files">{list.map(u=>{
 const originals=sourcesCE1[u.id]??[];
 return <article key={u.id}>
 <a className="first-file" href={originals.length?"/originaux/fiches-ce1/"+originals[0]+".png":u.files[0].href}><b>{u.title}</b><span>{u.domain} · {originals.length?"Image originale":FILE_TYPE_LABELS[u.files[0].type]} ↗</span></a>
 {originals.slice(1).map((id,i)=><a key={id} href={"/originaux/fiches-ce1/"+id+".png"}>Image {i+2} ↗</a>)}
 {originals.length>0&&<a href={u.files[0].href}>Adaptation PDF</a>}
 {u.files.slice(1).map(f=><a key={f.href} href={f.href}>{FILE_TYPE_LABELS[f.type]} ↗</a>)}
 <Link prefetch={false} href={"/ressources?niveau="+level+"&matiere="+subject+"&voir="+u.id}>Aperçu et options</Link></article>})}</div></>:
 <>{items.length>0&&<h2>Choisis une matière</h2>}
 <div className="index-notes">{RESOURCE_SUBJECTS.map(s=>{
 const count=items.filter(u=>u.subject===s.id).length;
 return count?<Link key={s.id} prefetch={false} href={at(level+"-"+s.id)}><b>{s.label}</b><span>{count} ressource{count>1?"s":""} →</span></Link>:null})}</div>
 {nursery[level]&&<><h2>Domaines de maternelle</h2><div className="index-notes">{nursery[level].filter(d=>d.href&&getPublicStatusKey(d.status)!=="upcoming").map(d=><Link key={d.id} href={d.href!} prefetch={false}><b>{d.shortLabel}</b><span>Explorer le domaine →</span></Link>)}</div></>}
 {book&&<Link className="index-book" prefetch={false} href={at("carnet-"+level)}>Carnet de voyage · {book[1]} · {book[2]} →</Link>}
 <div className="index-tools">{items.length>0&&<Link prefetch={false} href={"/ressources?niveau="+level}>Recherche et filtres</Link>}
 {illustration>0&&<Link prefetch={false} href={"/decouvrir/illustrations#p"+illustration}>Illustration {label}</Link>}
 <Link prefetch={false} href={(nursery[level]?"/maternelle/":level.endsWith("e")?"/college/":"/primaire/")+level}>Espace {label}</Link></div></>}
 </main>;
}
