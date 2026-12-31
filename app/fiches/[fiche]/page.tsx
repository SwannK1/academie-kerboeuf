/* eslint-disable @next/next/no-img-element -- Aperçus déjà dimensionnés, sans traitement client */
import Link from "next/link";
import {notFound} from "next/navigation";
import {publishedResources,subjectLabel} from "@/lib/resources/library";
import texts from "@/content/atelier-textes.json";
const units=publishedResources.filter(u=>u.transcript || u.id.startsWith("fonds-"));
const transcripts:Record<string,string[][]>=texts;
import {buildPageMetadata,getAbsoluteUrl} from "@/content/seo";
import {Pick} from "@/components/ressources/Pick";
type Props={params:Promise<{fiche:string}>};
export const generateStaticParams=()=>units.map(u=>({fiche:u.id}));
async function find({params}:Props){const {fiche}=await params;return units.find(u=>u.id===fiche)??notFound()}
export async function generateMetadata(props:Props){const u=await find(props);return buildPageMetadata({title:u.title+" · "+u.level.toUpperCase(),description:u.objective,path:"/fiches/"+u.id})}
export default async function Page(props:Props){
 const u=await find(props),pdf=u.files[0].href,base=pdf.slice(0,-4),ce=u.collections.includes("voyage"),series=units.filter(i=>i.collections[0]&&i.collections[0]===u.collections[0]),next=series[series.indexOf(u)+1];
 const lines=u.transcript??transcripts[u.id]??[];
 const back=ce?"/voyage":u.collections.length?"/ressources?collection="+u.collections[0]:"/ressources?niveau="+u.level;
 return <main className="mx-auto max-w-5xl px-5 pt-28 pb-24" id="contenu-principal">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"LearningResource",name:u.title,description:u.objective,inLanguage:"fr",educationalLevel:u.level.toUpperCase(),url:getAbsoluteUrl("/fiches/"+u.id)})}}/>
 <Link prefetch={false} href={back} className="underline">{ce?"Le grand voyage":u.collectionTitle??"Ressources "+u.level.toUpperCase()}</Link>
 <div className="ak-leaf mt-5 grid gap-7 md:grid-cols-2"><section className="space-y-5">
 <div className="ak-keeper print:hidden"><img decoding="async" fetchPriority="low" src={"/images/academie-kerboeuf/recits/mini-"+(ce?"esteban":u.level==="cm2"?"amis":u.subject==="maths"?"formes":u.subject==="arts"?"arts":"zoe")+".webp"} width={110} height={110} alt=""/><span>{ce?"Carnet de voyage":u.collectionTitle??"Les fiches de l’Académie"}</span></div>
 <p className="font-semibold text-jade">{u.level.toUpperCase()} conseillé · {subjectLabel(u.subject)} · {u.domain}{u.transcript?" · Environ 15 min":""}</p>
 {u.files[0].type==="fiche"&&u.keywords?.includes("Progression")&&<strong>Pour l’enseignant</strong>}
 <h1 className="font-serif text-4xl">{u.title}</h1><p>{u.objective}</p>
 {u.transcript && <p>{u.subject==="francais"?"Après la lecture des mots, cachez le modèle et dictez le texte du guide. En famille, un adulte peut lire la dictée.":ce?"Prévoir un crayon et rappeler le regroupement de dix unités en une dizaine.":"Relire le tableau des classes avant de travailler en autonomie."}</p>}
 <div className="flex flex-wrap items-center gap-4"><a className="btn btn-primary px-4 py-3" download href={pdf}>PDF A5 · {u.files[0].pages} page</a><a href={pdf} target="_blank" rel="noopener" className="py-3 underline">Ouvrir et imprimer</a>
 {u.duo&&<a download href={base+"-duo.pdf"} className="py-3 underline">PDF · 2 fiches sur A4</a>}{u.png&&<a download href={base+".png"} className="py-3 underline">Image PNG</a>}{u.couleur&&<a className="underline py-3" href={base+"-couleur.pdf"} download>Version couleur · PDF</a>}
 <Pick href={pdf}/><Link prefetch={false} className="py-3 underline" href={ce?"/decouvrir/voyage":"/decouvrir/aventures"}>{ce?"Carte du voyage":"Les aventures"}</Link></div>
 {u.guide&&<aside className="rounded-xl border border-line p-4"><b>Pour l’enseignant</b><br/><a className="inline-block py-3 underline" href={base+"-guide.pdf"} download>Guide et correction · PDF séparé</a></aside>}
 <details><summary className="cursor-pointer py-3 font-semibold">Lire la fiche en texte</summary>{lines.map(([a,b],i)=><div key={i} className="mb-3"><strong>{a}</strong><p>{b}</p></div>)}</details>
 {next&&<Link prefetch={false} className="block py-3 underline" href={"/fiches/"+next.id}>Étape suivante · {next.title}</Link>}</section>
 <a href={u.png?base+".png":pdf}><img loading="eager" fetchPriority="high" decoding="async" src={base+".jpg"} width={670} height={950} alt={"Agrandir la fiche "+u.title+". Texte accessible dans la rubrique Lire la fiche."} className="w-full rounded-xl border border-line shadow-md"/></a></div></main>}
