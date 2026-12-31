"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultPrintFile, defaultProjectFile, printPdf } from "./print";
import dynamic from "next/dynamic";
const ResourcePanel = dynamic(()=>import("./ResourcePanel").then(m=>m.ResourcePanel));
import { RESOURCE_DRAG } from "@/lib/workspace/dnd";
import { useActivity } from "@/lib/workspace/activity";
import { Icon } from "@/components/icons/Icon";
import { ActionMenu, Button, ChipGroup } from "@/components/workspace/ui";
import { FILE_TYPE_LABELS, RESOURCE_SUBJECTS, TYPE_FILTERS, subjectLabel } from "@/lib/resources/labels";
import type { ResourceFileType, ResourceUnit, initialCatalogue } from "@/lib/resources/library";
import { levelLabel, type ResourceLevel } from "@/lib/workspace/levels";
type Initial = ReturnType<typeof initialCatalogue>;
type Catalogue = typeof import("@/lib/resources/library");
import { useProfile } from "@/lib/workspace/profile";
import { dayLabel, formatShortDate } from "@/lib/workspace/school-year";
const SessionResources=dynamic(()=>import("./SessionResources").then(m=>m.SessionResources));

// The server supplies the first page. Load the complete index only for a
// search, a saved profile, a deep link or a request for more cards.
function useCatalogue(needed:boolean) {
 const [data,setData]=useState<Catalogue|null>(null);
 const [failed,setFailed]=useState(false);
 const [attempt,retry]=useState(0);
 useEffect(()=>{
   if(!needed||data)return;
   let current=true;
   import("@/lib/resources/library").then(mod=>{
     if(current)setData(mod);
   }).catch(()=>{if(current)setFailed(true)});
   return ()=>{current=false};
 },[needed,data,attempt]);
 return {data,failed,reload:()=>{setFailed(false);retry(n=>n+1)}};
}

// Keep the initial collection in the HTML. Only the URL observer needs client rendering.
function QueryObserver({onChange}:{onChange:(query:string)=>void}) {
  const params=useSearchParams();
  useEffect(()=>onChange(params.toString()),[params,onChange]);
  return null;
}

export function ResourceLibrary({initial}:{initial:Initial}){
 const [search,setSearch]=useState("");
 const params=useMemo(()=>new URLSearchParams(search),[search]);
 const profile=useProfile();
 const level=params.get("niveau") as ResourceLevel|null;
 return <>
 <Suspense fallback={null}><QueryObserver onChange={setSearch}/></Suspense>
 {params.has("notion")||params.has("seance")
  ? <SessionResources level={level??profile?.level??null} notionId={params.get("notion")} sessionId={params.get("seance")}/>
  : <LibraryResults initial={initial} params={params}/>}
 </>;
}
export function LibraryResults({initial,params,notion,session}:{
 initial:Initial;
 params:URLSearchParams;
 notion?: {label:string;domainLabel:string;subject?:string}|null;
 session?: {date:string;id:string;title:string}|null;
}) {

  const {levels:levelsWithResources,collections,first}=initial;
  const PAGE=initial.pageSize;
  const typing = useRef(false);
  const [editing, setEditing] = useState(false);
  const profile = useProfile();
  const activity = useActivity();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [limit, setLimit] = useState(PAGE);
  const [showTypes, setShowTypes] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const levelParam = params.get("niveau") as ResourceLevel | null;
  const subject = params.get("matiere");
  const type = params.get("type") as ResourceFileType | null;
  const collection = params.get("collection");
  const favorites = params.get("favoris") === "1";
  const viewing = params.get("voir");
  const q = params.get("q") ?? "";
  const [lastQuery,setLastQuery]=useState(q);
  if(lastQuery!==q){
    setLastQuery(q);
    if (!editing) setQuery(q);
    if (q===query) setEditing(false);
  }

  // Niveau du profil proposé par défaut, sans l'imposer (« tous » reste un clic).
  const level =
    levelParam === null && !q && !collection && !params.has("tous") && !params.has("recents") && !params.has("favoris") && profile?.level
      ? profile.level
      : levelParam;

  function resetFilters(search: string) {
    typing.current = false;
    setEditing(false);
    setLimit(PAGE);
    setQuery("");
    window.history.replaceState(null, "", "/ressources?" + search);
  }

  const setParam=useCallback((patch: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    // Une prévisualisation ne change pas les résultats déjà affichés avec « Voir plus ».
    if (Object.keys(patch).some((key) => key !== "voir")) setLimit(PAGE);
    // These are local display filters. Next synchronises useSearchParams with native history.
    window.history.replaceState(null, "", `/ressources?${next.toString()}`);
  },[PAGE]);

  useEffect(() => {
    if (!typing.current) return;
    if (query === (new URLSearchParams(location.search).get("q") ?? "")) { typing.current=false; return; }
    const handle = setTimeout(() => {
      if (!typing.current) return;
      typing.current = false;
      setParam({ q: query || null, voir: null });
    }, 250);
    return () => clearTimeout(handle);
  }, [query,setParam]);

  const format=params.get("format");
  const needsIndex=Boolean(notion||level||subject||type||collection||favorites||viewing||format||q||params.has("recents")||limit>PAGE);
  const {data,failed,reload}=useCatalogue(needsIndex);
  const pending=needsIndex&&!data;
  const { results:matches, inferred } = useMemo(() => {
    if (!data) return {results:first,inferred:{}};
    if (notion && level) {
      const units = data.suggestResources({
        level,
        resourceSubject: notion.subject,
        domain: notion.domainLabel,
        text: notion.label,
        limit: 12,
      });
      return { results: units, inferred: {} };
    }
    return data.searchResources({ q, level, subject, type, collection });
  }, [data, first, notion, q, level, subject, type, collection]);
  const results=!format?matches:matches.filter(u=>format==="png"?u.png:format==="duo"?u.duo:format==="guide"?u.guide:true);
  const levelName = level ? levelLabel(level) : inferred.level ? levelLabel(inferred.level) : "Tous niveaux";
  const objectsFirst = Boolean(profile?.level);
  const favoriteIds = new Set(activity?.favorites.filter((f) => f.kind === "ressource").map((f) => f.id));
  const recentIds = (activity?.recents ?? []).filter((r) => r.kind === "ressource").map((r) => r.id);
  const recentsOnly = params.get("recents") === "1";
  const shown = recentsOnly
    ? recentIds.map((id) => results.find((u) => u.id === id)).filter((u): u is ResourceUnit => Boolean(u))
    : favorites
      ? results.filter((u) => favoriteIds.has(u.id))
      : results;

  const subjectsHere = useMemo(()=>!data?initial.subjects:RESOURCE_SUBJECTS.filter((s) =>
    data.publishedResources.some((u) => u.subject === s.id && (!level || u.level === level)),
  ),[data,initial.subjects,level]);

  const count=data?shown.length:initial.count;
  const viewed = viewing ? data?.getResource(viewing) : undefined;

  return (
    <>
      {session ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/30 bg-gold/[0.06] px-4 py-3 text-sm">
          <span>
            Ajout à la séance <strong>{session.title}</strong> · {dayLabel(session.date)} {formatShortDate(session.date)}
          </span>
          <Link href="/enseigner/semaine" className="font-semibold text-gold hover:underline">
            Retour à la semaine
          </Link>
        </div>
      ) : null}

      {notion ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel-soft px-4 py-3 text-sm">
          <span>
            Ressources proches de la notion <strong>{notion.label}</strong>
          </span>
          <button type="button" className="text-muted underline" onClick={() => setParam({ notion: null })}>
            Voir toute la bibliothèque
          </button>
        </div>
      ) : null}

      {/* Profil connu : les objets (récents, favoris, matières, niveau) d'abord, la recherche ensuite. */}
      {objectsFirst ? (
        <>
      <div className={`grid gap-3 ${objectsFirst ? "" : "mt-5"}`}>
        <ChipGroup
          label="Afficher"
          hideLabel
          allowEmpty
          options={[
            ...(recentIds.length ? [{ id: "recents", label: "Récents" }] : []),
            ...(favoriteIds.size ? [{ id: "favoris", label: "★ Favoris" }] : []),
            ...subjectsHere,
          ]}
          value={recentsOnly ? "recents" : favorites ? "favoris" : subject ?? inferred.subject ?? null}
          onChange={(v) =>
            setParam({
              recents: v === "recents" ? "1" : null,
              favoris: v === "favoris" ? "1" : null,
              matiere: v && v !== "recents" && v !== "favoris" ? v : null,
            })
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <ActionMenu
            label={`Changer de niveau · ${levelName}`}
            align="left"
            triggerContent={
              <span className="chip chip-sm">
                {levelName}
                <Icon name="chevron-right" className="h-3.5 w-3.5 rotate-90" />
              </span>
            }
            sections={[
              {
                title: "Niveau",
                actions: [
                  { label: "Tous niveaux", onSelect: () => setParam({ niveau: null, tous: "1", matiere: null }) },
                  ...levelsWithResources.map((l) => ({ label: l.label, onSelect: () => setParam({ niveau: l.id, tous: null, matiere: null }) })),
                ],
              },
            ]}
          />
          {showTypes || type ? (
            <ChipGroup
              label="Type"
              hideLabel
              size="sm"
              allowEmpty
              options={TYPE_FILTERS}
              value={type ?? inferred.type ?? null}
              onChange={(v) => setParam({ type: v })}
            />
          ) : (
            <button type="button" onClick={() => setShowTypes(true)} className="btn btn-quiet">
              Leçon, exercices…
            </button>
          )}
        </div>
      </div>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          typing.current = false;
          setParam({ q: query || null });
          inputRef.current?.blur();
        }}
        className={`relative ${objectsFirst ? "mt-4 max-w-xl" : ""}`}
      >
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          ref={inputRef}
          type="search" name="q"
          value={query}
          onChange={(event) => { typing.current = true; setEditing(event.target.value!==q); setQuery(event.target.value); }}
          aria-label="Que cherchez-vous ?"
          placeholder={objectsFirst ? "Rechercher une notion…" : "Que cherchez-vous ? « soustraction CE1 », « imparfait »…"}
          className={`w-full border border-line bg-panel-soft pl-12 pr-4 text-base placeholder:text-muted/70 focus:outline-2 focus:outline-gold ${objectsFirst ? "h-12 rounded-xl" : "h-14 rounded-2xl shadow-[0_12px_30px_-24px_rgba(43,36,32,0.5)]"}`}
        />
      </form>

        </>
      ) : (
        <>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          typing.current = false;
          setParam({ q: query || null });
          inputRef.current?.blur();
        }}
        className={`relative ${objectsFirst ? "mt-4 max-w-xl" : ""}`}
      >
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          ref={inputRef}
          type="search" name="q"
          value={query}
          onChange={(event) => { typing.current = true; setEditing(event.target.value!==q); setQuery(event.target.value); }}
          aria-label="Que cherchez-vous ?"
          placeholder={objectsFirst ? "Rechercher une notion…" : "Que cherchez-vous ? « soustraction CE1 », « imparfait »…"}
          className={`w-full border border-line bg-panel-soft pl-12 pr-4 text-base placeholder:text-muted/70 focus:outline-2 focus:outline-gold ${objectsFirst ? "h-12 rounded-xl" : "h-14 rounded-2xl shadow-[0_12px_30px_-24px_rgba(43,36,32,0.5)]"}`}
        />
      </form>

      <div className={`grid gap-3 ${objectsFirst ? "" : "mt-5"}`}>
        <ChipGroup
          label="Afficher"
          hideLabel
          allowEmpty
          options={[
            ...(recentIds.length ? [{ id: "recents", label: "Récents" }] : []),
            ...(favoriteIds.size ? [{ id: "favoris", label: "★ Favoris" }] : []),
            ...subjectsHere,
          ]}
          value={recentsOnly ? "recents" : favorites ? "favoris" : subject ?? inferred.subject ?? null}
          onChange={(v) =>
            setParam({
              recents: v === "recents" ? "1" : null,
              favoris: v === "favoris" ? "1" : null,
              matiere: v && v !== "recents" && v !== "favoris" ? v : null,
            })
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <ActionMenu
            label={`Changer de niveau · ${levelName}`}
            align="left"
            triggerContent={
              <span className="chip chip-sm">
                {levelName}
                <Icon name="chevron-right" className="h-3.5 w-3.5 rotate-90" />
              </span>
            }
            sections={[
              {
                title: "Niveau",
                actions: [
                  { label: "Tous niveaux", onSelect: () => setParam({ niveau: null, tous: "1", matiere: null }) },
                  ...levelsWithResources.map((l) => ({ label: l.label, onSelect: () => setParam({ niveau: l.id, tous: null, matiere: null }) })),
                ],
              },
            ]}
          />
          {showTypes || type ? (
            <ChipGroup
              label="Type"
              hideLabel
              size="sm"
              allowEmpty
              options={TYPE_FILTERS}
              value={type ?? inferred.type ?? null}
              onChange={(v) => setParam({ type: v })}
            />
          ) : (
            <button type="button" onClick={() => setShowTypes(true)} className="btn btn-quiet">
              Leçon, exercices…
            </button>
          )}
        </div>
      </div>

        </>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Collection
          <select className="field max-w-full sm:max-w-xs" value={collection??""} onChange={e=>setParam({collection:e.target.value||null,tous:"1",niveau:null})}>
            <option value="">Toutes les collections</option>
            {collections.map(c=><option key={c.id} value={c.id}>{c.title} ({c.count})</option>)}
          </select>
        </label>
        <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Format ou complément
          <select className="field" value={format??""} onChange={e=>setParam({format:e.target.value||null})}>
            <option value="">Tous les PDF</option><option value="png">Image PNG</option>
            <option value="duo">Deux fiches sur A4</option><option value="guide">Avec guide séparé</option>
          </select>
        </label>
        <button type="button" className="btn btn-quiet min-h-11" onClick={()=>{resetFilters("tous=1")}}>Tout effacer</button>
      </div>
      {collection ? (
        <div className="mt-6 flex items-center gap-3 text-sm">
          <span className="font-semibold">{collections.find((c) => c.id === collection)?.title}</span>
          <button type="button" className="text-muted underline" onClick={() => setParam({ collection: null })}>
            Retirer
          </button>
        </div>
      ) : null}

      {pending?<div role="status" className="mt-8 min-h-64">{failed?<button className="btn btn-primary" onClick={reload}>Réessayer le chargement des ressources</button>:"Recherche des ressources…"}</div>:<>
      <p className="mt-8 text-sm text-muted" aria-live="polite">
        {count} ressource{count > 1 ? "s" : ""}
        {level ? ` · ${levelLabel(level)}` : ""}
        {q ? ` pour « ${q} »` : ""}
      </p>

      <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.slice(0, limit).map((unit) => (
          <li key={unit.id} className="min-w-0 library-card">
            <Suspense><ResourceCard unit={unit} favorite={favoriteIds.has(unit.id)} onOpen={() => setParam({ voir: unit.id })} /></Suspense>
          </li>
        ))}
      </ul>
      {count > limit ? (
        <div className="mt-6 flex justify-center">
          <Button onClick={() => setLimit((l) => l + PAGE)}>Voir plus ({count - limit})</Button>
        </div>
      ) : null}
      {!shown.length ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
          <p className="text-foreground">Pas encore de fiche ici.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {level ? (
              <button type="button" className="btn btn-secondary" onClick={() => resetFilters(`niveau=${level}`)}>
                Toutes les ressources {levelLabel(level)}
              </button>
            ) : null}
            {subject ? (
              <button type="button" className="btn btn-secondary" onClick={() => resetFilters(`matiere=${subject}&tous=1`)}>
                Toutes les ressources {subjectLabel(subject)}
              </button>
            ) : null}
            <button type="button" className="btn btn-quiet" onClick={() => {resetFilters("tous=1")}}>
              Effacer les filtres
            </button>
          </div>
        </div>
      ) : null}

      </>}
      {viewed && <ResourcePanel unit={viewed} targetSessionId={session?.id ?? null} onClose={() => setParam({ voir: null })} onNavigate={(id) => setParam({ voir: id })} />}
    </>
  );
}

function ResourceCard({ unit, favorite, onOpen }: { unit: ResourceUnit; favorite: boolean; onOpen: () => void }) {
  const printFile = defaultPrintFile(unit);
  const projectFile = defaultProjectFile(unit);
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel-soft transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_18px_40px_-28px_rgba(43,36,32,0.6)]">
      <button
        type="button"
        draggable
        onDragStart={(event) => event.dataTransfer.setData(RESOURCE_DRAG, unit.id)}
        onClick={onOpen}
        className="flex min-w-0 flex-1 flex-col text-left"
      >
        <span className="relative block aspect-[4/3] w-full overflow-hidden border-b border-line bg-white">
          {unit.preview ? (
            <Image loading="lazy" src={unit.preview} alt="" fill sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw" className="object-cover object-top transition group-hover:scale-[1.02]" />
          ) : null}
          {favorite ? (
            <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-background/90 text-gold">
              <Icon name="star" className="h-4 w-4" />
              <span className="sr-only">Favori</span>
            </span>
          ) : null}
        </span>
        <span className="flex flex-1 flex-col px-4 pb-2 pt-3">
          <span className="text-xs text-muted">
            {levelLabel(unit.level)} · {subjectLabel(unit.subject)}
          </span>
          <span className="mt-1 line-clamp-2 font-medium leading-snug text-foreground">{unit.title}</span>
          <span className="mt-auto pt-2 text-xs text-muted">
            {unit.files.map((f) => FILE_TYPE_LABELS[f.type]).join(" · ")}
            {unit.files.length === 1 && printFile && printFile.pages > 0
              ? ` · ${printFile.pages} page${printFile.pages > 1 ? "s" : ""}`
              : null}
          </span>
        </span>
      </button>
      <div className="resource-card-actions flex flex-wrap items-center justify-center gap-1 border-t border-line px-2 py-1.5 transition hover-reveal">
        <button type="button" onClick={onOpen} className="btn btn-quiet min-h-11 flex-1 px-2 text-[13px] md:min-h-9" aria-label={`Aperçu : ${unit.title}`}>
          <Icon name="image" className="h-4 w-4" /> Aperçu
        </button>
        {printFile ? (
          <span className="flex items-center">
            <button
              type="button"
              onClick={() => printPdf(printFile.href)}
              className="btn btn-quiet min-h-11 px-2 text-[13px] md:min-h-9"
              aria-label={`Imprimer : ${unit.title} (${FILE_TYPE_LABELS[printFile.type]})`}
              title={`Imprimer : ${FILE_TYPE_LABELS[printFile.type]}`}
            >
              <Icon name="printer" className="h-4 w-4" /> Imprimer
            </button>
            {unit.files.length > 1 ? (
              <ActionMenu
                label={`Imprimer un autre document : ${unit.title}`}
                trigger="chevron-right"
                buttonClassName="size-11 md:size-9 rotate-90"
                sections={[{ title: "Imprimer", actions: unit.files.map((f) => ({ label: FILE_TYPE_LABELS[f.type], icon: "printer" as const, onSelect: () => printPdf(f.href) })) }]}
              />
            ) : null}
          </span>
        ) : null}
        {projectFile ? (
          <a href={`${projectFile.href}#view=Fit`} target="_blank" rel="noopener noreferrer" className="btn btn-quiet min-h-11 px-2 text-[13px] md:min-h-9" aria-label={`Projeter : ${unit.title}`}>
            <Icon name="presentation" className="h-4 w-4" /> Projeter
          </a>
        ) : null}
      </div>
    </div>
  );
}
