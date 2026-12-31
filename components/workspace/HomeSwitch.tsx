"use client";
import dynamic from "next/dynamic";
import type {ReactNode} from "react";
import {useProfile} from "@/lib/workspace/profile";
const Cockpit=dynamic(()=>import("./HomeCockpit").then(m=>m.Cockpit));
/** Accueil : page explicative pour un nouveau venu, cockpit dès que le profil est connu. */
export function HomeSwitch({ landing }: { landing: ReactNode }) {
  const profile = useProfile();
  if (!profile?.role) return <>{landing}</>;
  return <Cockpit />;
}

