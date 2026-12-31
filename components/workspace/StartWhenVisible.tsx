"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const HomeSwitch = dynamic(() => import("./HomeSwitch").then((m) => m.HomeSwitch), {
  loading: () => <p role="status">Ouverture du tableau de bord…</p>,
});

/** Un panneau déjà déplié avant le démarrage de React doit aussi fonctionner.
 * Garder le formulaire monté ensuite permet de le replier sans perdre la saisie.
 */
export function StartWhenVisible() {
  const [started, setStarted] = useState(false);
  return (
    <details
      ref={(el) => { if (el?.open) setStarted(true); }}
      onToggle={(event) => { if (event.currentTarget.open) setStarted(true); }}
    >
      <summary>Mon tableau de bord</summary>
      {started && <HomeSwitch />}
    </details>
  );
}
