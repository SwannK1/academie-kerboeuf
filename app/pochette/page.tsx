import Link from "next/link";
import {Chapter} from "@/components/academy/Univers";
import {Pocket} from "@/components/ressources/Pocket";
export const metadata={title:"Ma pochette de séance",robots:{index:false}};
export default function Page(){return <main id="contenu-principal" className="mx-auto max-w-3xl px-5 pt-28 pb-24"><Chapter art="carte" label="Le cartable"><h1 className=" font-serif text-4xl">Ma pochette de séance</h1></Chapter><Link prefetch={false} className="ak-pass" href="/decouvrir/cartable">Mes favoris et mes insignes →</Link><Pocket/></main>}
