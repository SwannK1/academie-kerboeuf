import {collections,type Collection} from "@/components/decouvrir/collections";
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
const subjects=[...RESOURCE_SUBJECTS,{id:"methodes",label:"Méthodes et bilans"},{id:"univers",label:"Univers illustré"}];
const codes:Record<string,string>={francais:"f",maths:"m",langage:"l",sciences:"s","hg-emc":"h",arts:"a",eps:"e",univers:"u",methodes:"t"};
const order:Record<string,string[]>={
 ce1:"ffmmfhffmmfsffmmfhffmmfaffmm-hf".split(""),
 ce2:"f h f m f m s t f m h s m f s fm h m f m s f m s fs m s m f s m t f h m s f m sh fm f m s f f ah t t".split(" "),
 cm1:"ffmmfhffmmfsffmmfsffmmfsffmmfhffmmfhffmmfsffmmft".split(""),
 cm2:"f f m h f m f h f m ms f ms f s m f h m f h m h h f h m f h m m m f s m f h m f m h m f h m f f t".split(" ")
};
const scenes:Record<string,string>={ce1:"4m 10m 14f 15f 19m 23f 27f 37m 39u 47f 48m 56f 57s 58m 67f",ce2:"11s 26f 29h 30m 40u 59m 60s 68f",cm1:"24f 28m 31m 34f 41u 53h 55s 66h",cm2:"8m 9m 20h 25f 36m 38t 42u 61s 64u",cp:"43u 49m",gs:"44u",ms:"45u",ps:"46u 69u"};
function groups(level:string):Collection[]{
 const book=notebooks.find(b=>b[0]===level);
 const result=Object.values(collections).filter(v=>v.level===level);
 if(book) result.push({level,title:book[2],pages:sheets(level).map(([id,name])=>[id,name,order[level][parseInt(id,10)-1]])});
 const common="1u 2u 3u 5u 6u 7u 12u 13u 16u 17u 18u 21u 22u 35u 50u 51u 52u 62u 63u 65u";
 result.push({level,title:"Illustrations de l’Académie",pages:((scenes[level]??"")+" "+common).trim().split(" ").map(ref=>{
 const id=ref.slice(0,-1);
 return [id,gallery[Number(id)-1],ref.slice(-1)];
 })});
 return result;
}
function bySubject(level:string,subject:string){
 return groups(level).map(g=>({...g,pages:g.pages.filter(p=>p[2].includes(codes[subject]??"-none-"))})).filter(g=>g.pages.length);
}
for(const [id,g] of Object.entries(collections))routes.set("album-"+id,g.title);
for(const level of levels){
 routes.set(level.id,level.label);
 for(const s of subjects) if(bySubject(level.id,s.id).length||units.some(u=>u.level===level.id&&u.subject===s.id))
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
 const album=lieu.startsWith("album-")?collections[lieu.slice(6)]:undefined;
 const level=album?.level??(reader?lieu.slice(7):lieu.split("-")[0]);
 const extras=Object.entries(collections).filter(([,g])=>g.level===level);
 const subject=album||reader?"":lieu.slice(level.length+1);
 const groupsHere=bySubject(level,subject);
 const items=units.filter(u=>u.level===level);
 const list=items.filter(u=>u.subject===subject);
 const book=notebooks.find(b=>b[0]===level);
 const label=levels.find(l=>l.id===level)?.label;
 const longLabel:Record<string,string>={ps:"petite section",ms:"moyenne section",gs:"grande section"};
 const illustration=gallery.indexOf("Niveau "+(longLabel[level]??label))+1;
 return <main className="index-ak" id="contenu-principal">
 <nav aria-label="Retour"><Link href="/" prefetch={false}>← Niveaux</Link>
 {label&&(album||reader||subject)&&<Link href={at(level)} prefetch={false}>← {label} · Matières</Link>}
 {isGallery&&<Link href={at("plan")} prefetch={false}>L’univers</Link>}</nav>
 <h1>{title}</h1>
 {album?<>{level==="ps"&&<p>Illustrations des écrans d’origine. Les boutons dessinés font partie de l’image.</p>}<Album folder="collections" title={title} pages={album.pages.map(([id,n])=>[id,n])}/></>:isGallery||reader?<>{level==="ce1"&&<p>La page 29 manque dans les originaux disponibles.</p>}
 <Album folder={isGallery?"galerie":level} title={title} pages={isGallery?gallery.flatMap((text,i):[string,string][]=>text?[[String(i+1),text]]:[]):sheets(level)}/></>:subject?
 <><p>Choisis une image ou un document pour l’ouvrir.</p>
 {list.length>0&&groupsHere.length>0&&<a className="index-book" href="#documents">Aller aux {list.length} ressources de classe ↓</a>}
 {groupsHere.map(g=><section key={g.title}><h2>{g.title}</h2><div className="origin-grid">{g.pages.map(([id,n])=>{
 const folder=id.length===16?"collections":g.title==="Illustrations de l’Académie"?"galerie":level;
 return <a key={id} className="origin-link" href={"/originaux/"+folder+"/"+id+".png"}>{n}<span aria-hidden="true">↗</span></a>
 })}</div></section>)}
 {list.length>0&&<h2 id="documents">Ressources de classe</h2>}
 <div className="index-files">{list.map(u=>{
 const originals=sourcesCE1[u.id]??[];
 return <article key={u.id}>
 <a className="first-file" href={originals.length?"/originaux/fiches-ce1/"+originals[0]+".png":u.files[0].href}><b>{u.title}</b><span>{u.domain} · {originals.length?"Image originale":FILE_TYPE_LABELS[u.files[0].type]} ↗</span></a>
 {originals.slice(1).map((id,i)=><a key={id} href={"/originaux/fiches-ce1/"+id+".png"}>Image {i+2} ↗</a>)}
 {originals.length>0&&<a href={u.files[0].href}>Adaptation PDF</a>}
 {u.files.slice(1).map(f=><a key={f.href} href={f.href}>{FILE_TYPE_LABELS[f.type]} ↗</a>)}
 <Link prefetch={false} href={"/ressources?niveau="+level+"&matiere="+subject+"&voir="+u.id}>Aperçu et options</Link></article>})}</div></>:
 <><h2>Choisis une matière</h2>
 <div className="index-notes">{subjects.map(s=>{
 const count=items.filter(u=>u.subject===s.id).length;
 const images=bySubject(level,s.id).reduce((n,g)=>n+g.pages.length,0);
 return count+images?<Link key={s.id} prefetch={false} href={at(level+"-"+s.id)}><b>{s.label}</b><span>{[count?count+" ressource"+(count>1?"s":""):"",images?images+" image"+(images>1?"s":""):""].filter(Boolean).join(" · ")} →</span></Link>:null})}</div>
 {nursery[level]&&<><h2>Domaines de maternelle</h2><div className="index-notes">{nursery[level].filter(d=>d.href&&getPublicStatusKey(d.status)!=="upcoming").map(d=><Link key={d.id} href={d.href!} prefetch={false}><b>{d.shortLabel}</b><span>Explorer le domaine →</span></Link>)}</div></>}
 {extras.length>0&&<h2>Carnets et collections</h2>}
 {book&&<Link className="index-book" prefetch={false} href={at("carnet-"+level)}>Carnet de voyage · {book[1]} · {book[2]} →</Link>}
 {extras.length>0&&<div className="index-notes">{extras.map(([id,g])=><Link key={id} prefetch={false} href={at("album-"+id)}><b>{g.title}</b><span>{g.pages.length} images →</span></Link>)}</div>}
 <div className="index-tools">{items.length>0&&<Link prefetch={false} href={"/ressources?niveau="+level}>Recherche et filtres</Link>}
 {illustration>0&&<Link prefetch={false} href={"/decouvrir/illustrations#p"+illustration}>Illustration {label}</Link>}
 <Link prefetch={false} href={(nursery[level]?"/maternelle/":level.endsWith("e")?"/college/":"/primaire/")+level}>Espace {label}</Link></div></>}
 </main>;
}
