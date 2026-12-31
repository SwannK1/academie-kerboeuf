import Image from "next/image";
import Link from "next/link";
import {Icon} from "@/components/icons/Icon";

const paths=[
  ["esteban","Le grand voyage","Esteban et Gaston","/voyage"],
  ["amis","Les lectures de Félix","Portraits et récits · CM2","/ressources?collection=felix-hector"],
  ["carte","La carte oubliée","Feuilleton · CE1","/ressources?collection=ce1-esteban-et-gaston-la-carte-oubliee"],
  ["explorer","L’atelier de classe","Minuteur, fluence et calcul","/atelier-outils"],
] as const;

export function Frontispiece({count}:{count:number}){
 return <>
  <section className="ak-cover" aria-labelledby="titre-academie">
    <picture>
      <source media="(max-width:760px)" srcSet="/images/academie-kerboeuf/recits/classe-mobile.webp"/>
      <Image unoptimized fetchPriority="high" loading="eager" src="/images/academie-kerboeuf/recits/classe.webp" alt="Les cinq compagnons de l’Académie réunis autour d’un livre dans leur classe." width={1500} height={750}/>
    </picture>
    <div className="ak-caption">
      <p className="ak-label"><Icon name="book-open" className="size-5"/> La bibliothèque des professeurs</p>
      <h1 id="titre-academie" aria-label="L’Académie Kerboeuf">L’Académie<br/><em>Kerboeuf</em></h1>
      <p className="ak-intro">Des histoires à suivre, des fiches à imprimer et des outils pour préparer sa classe.</p>
      <form action="/ressources" role="search">
        <Icon name="search" className="size-5 shrink-0"/>
        <input name="q" aria-label="Rechercher une ressource" placeholder="Dictée CE1, fractions CM2…"/>
        <button type="submit" aria-label="Chercher"><Icon name="arrow-right" className="size-5"/></button>
      </form>
      <div className="ak-entrance"><Link prefetch={false} href="/decouvrir/plan"><Icon name="compass" className="size-5"/>Explorer l’école</Link>
      <Link prefetch={false} href="/ressources" className="ak-shelf">{count} ressources →</Link></div>
    </div>
  </section>
  <section aria-labelledby="ak-paths" className="ak-tales">
    <div className="ak-heading"><h2 id="ak-paths">À découvrir en classe</h2><i aria-hidden="true"/><Link prefetch={false} href="/pochette">Ma pochette <Icon name="arrow-right" className="size-4"/></Link></div>
    <ul>{paths.map(([img,title,desc,href],i)=><li key={img}>
      <Link href={href} prefetch={false}>
        <span className="ak-photo"><Image src={"/images/academie-kerboeuf/recits/mini-"+img+".webp"} alt="" width={560} height={360} unoptimized loading="lazy" fetchPriority="low"/><span aria-hidden="true">0{i+1}</span></span>
        <span className="ak-card-text"><strong>{title}</strong><small>{desc}</small></span>
      </Link>
    </li>)}</ul>
  </section>
 </>;
}

export function Chapter({art,label,children}:{art:string;label:string;children:React.ReactNode}){
 return <div className="ak-chapter">
  {/* eslint-disable-next-line @next/next/no-img-element -- WebP déjà dimensionné */}
  <img src={"/images/academie-kerboeuf/recits/mini-"+art+".webp"} alt="" width={580} height={386} loading="eager" fetchPriority="high" decoding="async"/>
  <div><p className="ak-label">{label}</p>{children}</div>
 </div>;
}
