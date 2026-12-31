"use client";

import { useEffect, useRef, useState } from "react";
import { operations, score, serie, type Operation } from "./exercices";

const card = "scroll-mt-24 rounded-2xl border border-line bg-panel-soft p-5 sm:p-7";
const heading = "text-3xl font-semibold";
const label = "grid gap-1 text-sm font-semibold";
const field = "field min-h-11 border-ink/40 font-normal";
const actions = "mt-5 flex flex-wrap gap-2";

export function Timer() {
  const [duration, setDuration] = useState(60);
  const [left, setLeft] = useState(60000);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      setLeft(diff);
      if (!diff) setEnd(null);
    };
    const interval = window.setInterval(tick, 150);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [end]);

  function reset(value: number) {
    setEnd(null);
    setDuration(value);
    setLeft(value * 1000);
  }
  function toggle() {
    if (end !== null) {
      setLeft(Math.max(0, end - Date.now()));
      setEnd(null);
    } else {
      const ms = left || duration * 1000;
      setLeft(ms);
      setEnd(Date.now() + ms);
    }
  }
  const seconds = Math.ceil(left / 1000);
  const paused = left > 0 && left < duration * 1000;
  return (
    <section id="minuteur" className={card}>
      <h2 className={heading}>Minuteur</h2>
      <label className={label + " mt-4"}>Durée
        <select className={field} disabled={end !== null} value={duration} onChange={e => reset(+e.target.value)}>
          {[30, ...Array.from({ length: 60 }, (_, i) => (i + 1) * 60)].map(n =>
            <option key={n} value={n}>{n === 30 ? "30 secondes" : n / 60 + " min"}</option>)}
        </select>
      </label>
      <div role="timer" aria-label="Temps restant" className="mt-4 text-center text-[clamp(3.75rem,12vw,6.5rem)] font-bold leading-tight tabular-nums text-jade">
        {[Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":")}
      </div>
      <progress className="block h-3 w-full accent-jade" aria-label="Part du temps restant" max={duration * 1000} value={left} />
      <p role="status" className="mt-2 text-center font-semibold">{left === 0 ? "Temps écoulé !" : end ? "En cours" : paused ? "En pause" : "Prêt"}</p>
      <div className={actions}>
        <button className="btn btn-primary" onClick={toggle}>{end ? "Pause" : paused ? "Reprendre" : "Démarrer"}</button>
        <button className="btn btn-secondary" onClick={() => reset(duration)}>Réinitialiser</button>
      </div>
    </section>
  );
}

export function Fluence() {
  const [words, setWords] = useState("");
  const [errors, setErrors] = useState("0");
  const [seconds, setSeconds] = useState("60");
  const value = score(words, errors, seconds);
  return (
    <section id="fluence" className={card}>
      <h2 className={heading}>Fluence</h2>
      <p className="mt-2 text-sm text-muted">Comptez tous les mots parcourus, erreurs comprises. Les saisies restent ici, sans enregistrement.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {([["Mots parcourus", words, setWords], ["Erreurs", errors, setErrors], ["Durée en secondes", seconds, setSeconds]] as const).map(([name, v, change], i) =>
          <label key={name} className={label + (i === 2 ? " col-span-2" : "")}>{name}
            <input autoComplete="off" className={field} inputMode="numeric" maxLength={4} value={v} onChange={e => change(e.target.value)} />
          </label>)}
      </div>
      <p className="mt-4 rounded-lg bg-panel px-3 py-2 font-semibold" role="status">
        {value !== null ? value + " mots correctement lus par minute" : !words ? "Saisissez le nombre de mots." : +errors > +words ? "Il y a plus d’erreurs que de mots." : "Utilisez des entiers et une durée supérieure à zéro."}
      </p>
      <p className="mt-2 text-sm text-muted">(Mots parcourus − erreurs) × 60 ÷ durée en secondes, arrondi à l’unité.</p>
      <button className="btn btn-secondary mt-3" onClick={() => {setWords(""); setErrors("0"); setSeconds("60");}}>Effacer les saisies</button>
    </section>
  );
}

export function Calcul() {
  const [op, setOp] = useState<Operation>("+");
  const [max, setMax] = useState(20);
  const [count, setCount] = useState(10);
  const [seed, setSeed] = useState(1);
  const [reveal, setReveal] = useState(false);
  const paper = useRef<HTMLDivElement>(null);
  const items = serie(op, max, count, seed);

  function refresh() {
    setSeed(n => n + 1);
    setReveal(false);
  }

  function print(key: boolean) {
    // Default browser printing must always produce the student sheet.
    const node = paper.current;
    if (!node) return;
    if (key) node.dataset.correction = "yes";
    try { window.print(); } finally { delete node.dataset.correction; }
  }

  return (
    <section id="calcul" className={card + " print-sheet"}>
      <h2 className={heading}>Calcul mental</h2>
      <div className="print:hidden">
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className={label}>Opération
            <select className={field} value={op} onChange={e => {
              const next = e.target.value as Operation;
              setOp(next);
              setMax(next === "×" ? 10 : 20);
              refresh();
            }}>
              {operations.map((symbol, i) => <option key={symbol} value={symbol}>{["Addition", "Soustraction", "Multiplication"][i]}</option>)}
            </select>
          </label>
          <label className={label}>{op === "×" ? "Facteurs de 1 à" : "Nombres jusqu’à"}
            <select className={field} value={max} onChange={e => { setMax(+e.target.value); refresh(); }}>
              {(op === "×" ? [6, 8, 10, 12] : [10, 20, 50, 100]).map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label className={label}>Nombre de calculs
            <select className={field} value={count} onChange={e => { setCount(+e.target.value); refresh(); }}>
              {[5, 10, 15, 20].map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <div className={actions}>
          <button className="btn btn-primary" onClick={refresh}>Nouvelle série</button>
          <button className="btn btn-secondary" aria-pressed={reveal} onClick={() => setReveal(!reveal)}>{reveal ? "Masquer" : "Voir"} les réponses</button>
        </div>
      </div>
      <div ref={paper} className="group mt-5">
        <p className="mb-4 font-semibold" role="status">Série {seed} · {count} calculs</p>
        <p className="hidden print:block print:group-data-[correction=yes]:hidden">Prénom ____________________　 Date ____________</p>
        <p className="mt-4 print:group-data-[correction=yes]:hidden">Calcule de tête et écris chaque résultat.</p>
        <p className="hidden font-bold print:group-data-[correction=yes]:block">Corrigé enseignant</p>
        <ol className="mt-3 grid gap-x-6 text-xl tabular-nums sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2 print:text-[15pt]">
          {items.map(({ a, b, result }, index) =>
            <li className="flex items-center gap-2 border-b border-line py-3 print:py-2" key={index}>
              <span className="w-6 text-sm text-muted">{index + 1}.</span>
              {a} {op} {b} =
              <span className="print:hidden">{reveal ? <b className="text-jade">{result}</b> : "____"}</span>
              <span className="hidden print:block print:group-data-[correction=yes]:hidden">_____</span>
              <b className="hidden print:group-data-[correction=yes]:block">{result}</b>
            </li>)}
        </ol>
      </div>
      <div className={actions + " print:hidden"}>
        <button className="btn btn-primary" onClick={() => print(false)}>Imprimer la fiche élève</button>
        <button className="btn btn-secondary" onClick={() => print(true)}>Imprimer le corrigé</button>
      </div>
    </section>
  );
}
