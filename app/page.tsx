import Link from "next/link";
import { getImageProps } from "next/image";
import {StartWhenVisible} from "@/components/workspace/StartWhenVisible";
import {publishedResources} from "@/lib/resources/library";
import {notebooks} from "@/components/decouvrir/contenu";
const groups=[
 ["Maternelle",["ps","ms","gs"]],
 ["Élémentaire",["cp","ce1","ce2","cm1","cm2"]],
 ["Collège",["6e","5e","4e","3e"]]
] as const;
const preview:Record<string,string>={ps:"formes",ms:"arts",gs:"amis",cp:"zoe",ce1:"gaston",ce2:"esteban",cm1:"noisette",cm2:"amis", "6e":"carte","5e":"explorer","4e":"formes","3e":"arts"};
// Les cartes mesurent 32 à 55 px. Le serveur fournit les tailles 1x et 2x.
function LevelArt({ name }: { name: string }) {
  const { props } = getImageProps({
    src: "/images/academie-kerboeuf/recits/mini-" + name + ".webp",
    width: 64, height: 64, alt: "", loading: "eager", fetchPriority: "low",
  });
  // eslint-disable-next-line @next/next/no-img-element -- srcSet calculé par Next côté serveur
  return <img {...props} alt="" />;
}

export default function Home(){
 return <main className="index-ak" id="contenu-principal">
 <div className="index-title"><div><p>Académie Kerboeuf · {publishedResources.length} ressources</p>
 <h1>Choisis ton niveau</h1></div>
 <form role="search" action="/ressources"><input type="search" name="q" placeholder="Une leçon, une notion…" aria-label="Rechercher une ressource"/><button>Chercher</button></form></div>
 {groups.map(([group,levels])=><section key={group}><h2>{group}</h2>
 <div className="index-levels">{levels.map(l=><Link key={l} prefetch={false} href={"/decouvrir/"+l}>
 <LevelArt name={preview[l]}/>
 <strong>{l.length===2&&l.endsWith("e")?l:l.toUpperCase()}</strong><span aria-hidden="true">→</span>
 </Link>)}</div></section>)}
 <section><h2>Carnets de voyage</h2><div className="index-notes">{notebooks.map(([l,name,story])=><Link href={"/decouvrir/carnet-"+l} prefetch={false} key={l}><b>{l.toUpperCase()} · {name}</b><span>{story} →</span></Link>)}<Link href="/decouvrir/album-laponie" prefetch={false}><b>CE1 · Laponie</b><span>Gaston et Esteban →</span></Link></div></section>
 <div className="index-tools">{[["/ressources","Toutes les ressources"],["/decouvrir/plan","L’univers"],["/decouvrir/illustrations","Les illustrations"],["/direction","Direction"],["/enseigner","Enseigner"],["/pochette","Ma pochette"],["/atelier-outils","Outils de classe"]].map(([href,title])=><Link key={href} href={href} prefetch={false}>{title}</Link>)}</div>
 <StartWhenVisible/></main>
}
