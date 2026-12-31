import Image from "next/image";
import Link from "next/link";
import {notFound} from "next/navigation";
import units from "@/content/voyage.json";
import {buildPageMetadata,getAbsoluteUrl} from "@/content/seo";
import {Pick} from "@/components/ressources/Pocket";
type Props={params:Promise<{fiche:string}>};
export const generateStaticParams=()=>units.map(u=>({fiche:u.id}));
async function find({params}:Props){const {fiche}=await params;return units.find(u=>u.id===fiche)??notFound()}
export async function generateMetadata(props:Props){const u=await find(props);return buildPageMetadata({title:u.title+" · "+u.level.toUpperCase(),description:u.objective,path:"/fiches/"+u.id})}
export default async function Page(props:Props){
 const u=await find(props),pdf=u.files[0].href,base=pdf.slice(0,-4),ce=u.level==="ce1",next=units[units.indexOf(u)+1];
 return <main className="mx-auto max-w-5xl px-5 pt-28 pb-24" id="contenu-principal">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"LearningResource",name:u.title,description:u.objective,inLanguage:"fr",educationalLevel:u.level.toUpperCase(),url:getAbsoluteUrl("/fiches/"+u.id)})}}/>
 <Link href={ce?"/voyage":"/ressources?niveau=cm2"} className="underline">{ce?"Le grand voyage":"Ressources CM2"}</Link>
 <div className="mt-5 grid gap-7 md:grid-cols-2"><section className="space-y-5">
 <p className="font-semibold text-jade">{u.level.toUpperCase()} conseillé · {u.domain} · Environ 15 min</p>
 <h1 className="font-serif text-4xl">{u.title}</h1><p>{u.objective}</p>
 <p>{u.subject==="francais"?"Après la lecture des mots, cachez le modèle et dictez le texte du guide. En famille, un adulte peut lire la dictée.":ce?"Prévoir un crayon et rappeler le regroupement de dix unités en une dizaine.":"Relire le tableau des classes avant de travailler en autonomie."}</p>
 <div className="flex flex-wrap items-center gap-4"><a className="btn btn-primary px-4 py-3" download href={pdf}>PDF A5 · 1 page</a><a href={pdf} target="_blank" rel="noopener" className="py-3 underline">Ouvrir et imprimer</a>
 <a download href={base+"-duo.pdf"} className="py-3 underline">PDF · 2 fiches sur A4</a><a download href={base+".png"} className="py-3 underline">Image PNG · 300 ppp</a>
 <Pick href={pdf}/></div>
 <aside className="rounded-xl border border-line p-4"><b>Pour l’enseignant</b><br/><a className="inline-block py-3 underline" href={base+"-guide.pdf"} download>Guide et correction · PDF séparé</a></aside>
 <details><summary className="cursor-pointer py-3 font-semibold">Lire la fiche en texte</summary>{u.transcript.map(([a,b])=><div key={a} className="mb-3"><strong>{a}</strong><p>{b}</p></div>)}</details>
 {ce&&next?.level==="ce1"&&<Link className="block py-3 underline" href={"/fiches/"+next.id}>Étape suivante · {next.title}</Link>}</section>
 <a href={base+".png"}><Image unoptimized src={base+".jpg"} width={670} height={950} alt={"Agrandir la fiche "+u.title+". Texte accessible dans la rubrique Lire la fiche."} className="w-full rounded-xl border border-line shadow-md"/></a></div></main>}
