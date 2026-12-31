import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Onboarding } from "@/components/workspace/Onboarding";
import { HomeSwitch } from "@/components/workspace/HomeSwitch";
import { getVisibleCollections, publishedResources } from "@/lib/resources/library";

const TODAY_ACTIONS: { href: string; title: string; text: string; icon: IconName }[] = [
  { href: "/ressources", title: "Trouver une ressource", text: "Leçons, exercices, évaluations prêts à imprimer.", icon: "search" },
  { href: "/enseigner", title: "Préparer ma journée", text: "Votre emploi du temps est déjà là.", icon: "calendar" },
  { href: "/enseigner/semaine", title: "Construire une séance", text: "Matière, notion, ressource : quelques clics.", icon: "presentation" },
  { href: "/enseigner/periode", title: "Voir ma progression", text: "Ce qui est prévu, commencé, travaillé.", icon: "check-circle" },
];

const LEVEL_GROUPS: { title: string; levels: string[] }[] = [
  { title: "Maternelle", levels: ["ps", "ms", "gs"] },
  { title: "Élémentaire", levels: ["cp", "ce1", "ce2", "cm1", "cm2"] },
  { title: "Collège", levels: ["6e", "5e", "4e", "3e"] },
];

export default function Home() {
  const count = (levels: string[]) =>
    publishedResources.filter((u) => levels.includes(u.level)).reduce((sum, u) => sum + u.files.length, 0);
  const liaison = getVisibleCollections().find((c) => c.id === "liaison-cm2-6e");

  return (
    <main id="contenu-principal" className="px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <HomeSwitch
          landing={
            <>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-gold">Académie Kerboeuf</p>
        <h1 className="mt-3 max-w-3xl font-serif text-[2.1rem] font-semibold leading-[1.12] text-foreground sm:text-5xl">
          Préparer sa classe. Piloter son école. Trouver les bonnes ressources.
        </h1>

        <form action="/ressources" role="search" className="mt-6 flex max-w-2xl flex-wrap gap-2">
          <input name="q" aria-label="Rechercher une ressource" className="min-w-0 flex-1 rounded-xl border border-line bg-panel-soft px-4 py-3" placeholder="Dictée CE1, conjugaison CM2…" />
          <button className="btn btn-primary px-4">Chercher</button>
        </form>
        <div className="mt-4 flex flex-wrap gap-x-6 text-sm font-semibold text-jade">
        <Link prefetch={false} className="py-3 underline" href="/voyage">Le grand voyage · CE1</Link>
        <Link prefetch={false} className="py-3 underline" href="/ressources?collection=ce1-esteban-et-gaston-la-carte-oubliee">La carte oubliée · CE1</Link>
        <Link prefetch={false} className="py-3 underline" href="/ressources?collection=felix-hector">Félix et Hector · CM2</Link>
        <Link prefetch={false} className="py-3 underline" href="/atelier-outils">Outils de classe</Link>
        <Link prefetch={false} className="py-3 underline" href="/pochette">Ma pochette</Link>
        <Link prefetch={false} className="py-3 underline" href="/a-propos-academie">À propos</Link></div>
        <section aria-labelledby="aujourdhui" className="mt-10">
          <h2 id="aujourdhui" className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Pour enseigner aujourd&apos;hui
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TODAY_ACTIONS.map((action) => (
              <li key={action.href}>
                <Link prefetch={false}
                  href={action.href}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-panel-soft p-5 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_18px_40px_-28px_rgba(43,36,32,0.6)]"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-gold/10 text-gold">
                    <Icon name={action.icon} className="h-5 w-5" />
                  </span>
                  <span className="mt-4 font-serif text-xl font-semibold leading-snug">{action.title}</span>
                  <span className="mt-1 text-sm leading-6 text-muted">{action.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10">
          <Onboarding />
        </div>

        <section aria-labelledby="diriger" className="mt-10 rounded-2xl border border-line p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="diriger" className="font-serif text-2xl font-semibold">Direction d&apos;école</h2>
              <p className="mt-1 text-sm text-muted">Savoir quoi préparer, anticiper et ne pas oublier. Sources officielles citées.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link prefetch={false} href="/direction" className="btn btn-primary">Tableau de bord</Link>
              <Link prefetch={false} href="/direction/reunions?nouveau=conseil-ecole" className="btn btn-secondary">Conseil d&apos;école</Link>
              <Link prefetch={false} href="/direction/demarches/sortie" className="btn btn-secondary">Organiser une sortie</Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="niveaux" className="mt-10">
          <h2 id="niveaux" className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Ressources par niveau</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LEVEL_GROUPS.map((group) => (
              <li key={group.title}>
                <section aria-label={group.title} className="flex h-full flex-col rounded-2xl border border-line bg-panel-soft p-5">
                  <h3 className="font-serif text-xl font-semibold">{group.title}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {group.levels.filter(l=>publishedResources.some(u=>u.level===l)).map((level) => {
                      const label = level.endsWith("e") ? level : level.toUpperCase();
                      return (
                        <li key={level}>
                          <Link href={{ pathname: "/ressources", query: { niveau: level } }} prefetch={false}
                            aria-label={`Ressources pour le niveau ${label}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-panel px-3 text-sm font-semibold text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
                            {label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <span className="mt-4 text-sm font-medium text-ink">{count(group.levels)} PDF pour ce cycle</span>
                </section>
              </li>
            ))}
            {liaison ? (
              <li>
                <Link prefetch={false} href="/ressources?collection=liaison-cm2-6e" className="flex h-full flex-col rounded-2xl border border-line bg-panel-soft p-5 transition hover:border-ink/25">
                  <span className="font-serif text-xl font-semibold">Liaison CM2 → 6e</span>
                  <span className="mt-1 text-sm text-muted">La continuité école-collège</span>
                  <span className="mt-4 text-sm font-medium text-gold">{liaison.count} ressources</span>
                </Link>
              </li>
            ) : null}
          </ul>
        </section>

        <p className="mt-10 text-sm text-muted">
          Sans inscription : vos préparations, favoris et récents restent sur cet appareil.{" "}
          <Link prefetch={false} href="/mon-espace" className="underline decoration-ink/25 hover:text-foreground">Mon espace</Link>
        </p>
            </>
          }
        />
      </div>
    </main>
  );
}
