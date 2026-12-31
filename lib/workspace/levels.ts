import type { SchoolLevel } from "@/content/teacher-programming-curriculum";
export type TeachLevel = "ps" | "ms" | "gs" | SchoolLevel;
export type ResourceLevel = TeachLevel | "6e" | "5e" | "4e" | "3e";

export const TEACH_LEVELS: { id: TeachLevel; label: string }[] = [
  { id: "ps", label: "PS" },
  { id: "ms", label: "MS" },
  { id: "gs", label: "GS" },
  { id: "cp", label: "CP" },
  { id: "ce1", label: "CE1" },
  { id: "ce2", label: "CE2" },
  { id: "cm1", label: "CM1" },
  { id: "cm2", label: "CM2" },
];

export const RESOURCE_LEVELS: { id: ResourceLevel; label: string }[] = [
  ...TEACH_LEVELS,
  { id: "6e", label: "6e" },
  { id: "5e", label: "5e" },
  { id: "4e", label: "4e" },
  { id: "3e", label: "3e" },
];

export function levelLabel(level: string): string {
  return RESOURCE_LEVELS.find((l) => l.id === level)?.label ?? level.toUpperCase();
}

export function isTeachLevel(value: unknown): value is TeachLevel {
  return typeof value === "string" && TEACH_LEVELS.some((l) => l.id === value);
}

