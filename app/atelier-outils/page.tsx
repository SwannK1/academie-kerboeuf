import {Suspense} from "react";
import {Chapter} from "@/components/academy/Univers";
import Link from "next/link";
import { buildPageMetadata } from "@/content/seo";
import { Timer, Fluence, Calcul } from "./Atelier";

export const metadata = buildPageMetadata({
  title: "Atelier de classe · Minuteur, fluence et calcul mental",
  description: "Chronométrez une activité, calculez les mots correctement lus par minute et imprimez une série de calcul mental avec son corrigé séparé.",
  path: "/atelier-outils",
});

export default function AtelierPage() {
  return (
    <main id="contenu-principal" className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-8">
      <div className="mb-7 print:hidden">
        <Link prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-gold underline" href="/enseigner/outils">← Outils enseignants</Link>
        <Chapter art="explorer" label="Le bureau des expériences"><h1 className="font-serif text-4xl font-semibold sm:text-5xl">Atelier de classe</h1></Chapter>
        <nav aria-label="Dans l’atelier" className="mt-4 flex flex-wrap gap-2">
          <a className="btn btn-secondary" href="#minuteur">Minuteur</a>
          <a className="btn btn-secondary" href="#fluence">Fluence</a>
          <a className="btn btn-secondary" href="#calcul">Calcul mental</a>
        <Link prefetch={false} className="btn btn-secondary" href="/decouvrir/aventures">Les aventures</Link></nav>
      </div>
      <div className="mb-5 grid gap-5 md:grid-cols-2 print:hidden">
        <Suspense><Timer /></Suspense>
        <Suspense><Fluence /></Suspense>
      </div>
      <Suspense><Calcul /></Suspense>
    </main>
  );
}
