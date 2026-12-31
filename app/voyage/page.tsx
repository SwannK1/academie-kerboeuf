/* eslint-disable @next/next/no-img-element -- WebP déjà dimensionnés, sans traitement client */
import Link from "next/link";
import {buildPageMetadata} from "@/content/seo";
import units from "@/content/voyage.json";
export const metadata=buildPageMetadata({path:"/voyage",title:"Le grand voyage d’Esteban et Gaston",description:"Trois dictées et un défi de calcul pour le CE1, de Marseille à Dakar."});
export default function Voyage(){return <main id="contenu-principal" className="mx-auto max-w-5xl px-5 pt-28 pb-24">
<Link prefetch={false} href="/ressources" className="underline">Toutes les ressources</Link>
<header className="ak-route mt-5 grid items-center gap-6 rounded-3xl bg-[#163d38] p-6 text-[#fff7e6] sm:grid-cols-2 sm:p-10">
<div><p className="text-sm font-bold uppercase tracking-widest text-[#ffdb92]">Carnet de route · CE1</p>
<h1 className="my-4 font-serif text-4xl sm:text-5xl">Le grand voyage d’Esteban et Gaston</h1>
<p className="leading-7">Suivez Esteban le manchot et Gaston le hérisson de Marseille à Dakar. Préparez trois dictées, puis retrouvez les deux amis au port pour un défi de calcul.</p></div>
<div className="grid gap-3">{["esteban","gaston"].map(n=><img loading="eager" decoding="async" key={n} className="aspect-[2.4] w-full rounded-2xl object-cover" width={540} height={225} src={"/images/academie-kerboeuf/recits/mini-"+n+".webp"} alt={n==="esteban"?"Esteban dans son atelier":"Gaston dans sa bibliothèque"}/>)}</div></header>
<Link prefetch={false} href="/decouvrir/voyage" className="ak-pass">Déplier la carte du monde · 6 escales →</Link>
<ol className="ak-stops my-6 grid gap-4 sm:grid-cols-2">{units.filter(u=>u.level==="ce1").map((u,i)=><li key={u.id}><Link prefetch={false} className="flex items-center gap-5 rounded-2xl border border-line bg-panel-soft p-5 hover:border-jade" href={"/fiches/"+u.id}><span className="font-serif text-4xl text-jade">0{i+1}</span><div><h2 className="font-serif text-2xl">{u.title}</h2><p className="mt-1 text-sm">{u.domain} · A5 · Guide séparé</p></div></Link></li>)}</ol>
<div className="mb-6 rounded-xl bg-panel-soft p-5"><h2 className="mb-2 font-serif text-2xl">Poursuivre le voyage en Afrique</h2><p>Cameroun, Kenya et Ouganda · Trois dictées avec aides et parcours différenciés.</p><Link prefetch={false} className="inline-block py-3 underline" href="/ressources?q=Trois+dictées+Afrique">Ouvrir le guide enseignant</Link></div>
<Link prefetch={false} className="underline" href="/fiches/cm2-millions">Pour les CM2 · Les classes des grands nombres</Link></main>}
