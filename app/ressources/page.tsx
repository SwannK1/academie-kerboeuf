import {getImageProps} from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ResourceLibrary } from "@/components/ressources/ResourceLibrary";
import { Skeleton } from "@/components/workspace/ui";
import { buildPageMetadata } from "@/content/seo";
import { publishedResources } from "@/lib/resources/library";

export const metadata = buildPageMetadata({
  title: "Ressources",
  description: "Leçons, exercices et évaluations en PDF de la PS à la 3e : cherchez, prévisualisez, imprimez, ajoutez à votre semaine.",
  path: "/ressources",
});

export default function RessourcesPage() {
  const cover=publishedResources[0]?.preview;
  const first=cover?getImageProps({src:cover,alt:"",fill:true,sizes:"(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"}).props:null;
  const files = publishedResources.reduce((sum, unit) => sum + unit.files.length, 0);

  return (
    <main id="contenu-principal" className="px-4 pb-24 pt-24 sm:px-6 lg:px-8">
      {first && <link rel="preload" as="image" imageSrcSet={first.srcSet} imageSizes={first.sizes} fetchPriority="high"/>}
      <div className="mx-auto max-w-7xl">
        <h1 className="font-serif text-3xl font-semibold text-foreground sm:text-4xl">Ressources</h1>
        <p className="mt-2 max-w-2xl text-muted">
          {publishedResources.length} ressources · {files} PDF
          </p><p className="flex flex-wrap gap-x-5 font-semibold text-jade">
          <Link prefetch={false} className="py-3 underline" href="/voyage">Le grand voyage</Link>
          <Link prefetch={false} className="py-3 underline" href="/pochette">Ma pochette</Link>
          <Link prefetch={false} className="py-3 underline" href="/atelier-outils">Outils de classe</Link>
        </p>
        <div className="mt-6 min-h-screen">
          <Suspense fallback={<div role="status" aria-label="Chargement des ressources"><Skeleton className="h-14" /><div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(n=><Skeleton key={n} className="h-72" />)}</div></div>}>
            <ResourceLibrary />
          </Suspense>
        </div>
        <nav aria-label="Parcourir par niveau" className="mt-16 border-t border-line pt-6 text-sm text-muted">
          Parcourir aussi par programme :{" "}
          <Link prefetch={false} href="/maternelle" className="inline-flex min-h-11 items-center underline decoration-ink/25 hover:text-foreground">maternelle</Link>,{" "}
          <Link prefetch={false} href="/primaire" className="inline-flex min-h-11 items-center underline decoration-ink/25 hover:text-foreground">élémentaire</Link>,{" "}
          <Link prefetch={false} href="/college" className="inline-flex min-h-11 items-center underline decoration-ink/25 hover:text-foreground">collège</Link>,{" "}
          <Link prefetch={false} href="/enseignants/liaison-cm2-6e" className="inline-flex min-h-11 items-center underline decoration-ink/25 hover:text-foreground">liaison CM2 → 6e</Link>.
        </nav>
      </div>
    </main>
  );
}
