"use client";

import dynamic from "next/dynamic";
import { useProfile } from "@/lib/workspace/profile";

function Opening() {
  return <p role="status">Ouverture du tableau de bord…</p>;
}

const Cockpit = dynamic(() => import("./HomeCockpit").then((m) => m.Cockpit), { loading: Opening });
const Onboarding = dynamic(() => import("./Onboarding").then((m) => m.Onboarding), { loading: Opening });

export function HomeSwitch() {
  const profile = useProfile();
  if (!profile) return <Opening />;
  return profile.role ? <Cockpit /> : <Onboarding />;
}
