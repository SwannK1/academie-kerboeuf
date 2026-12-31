import type {ResourceFileType} from "./library";

export const RESOURCE_SUBJECTS: { id: string; label: string }[] = [
  { id: "francais", label: "Français" },
  { id: "maths", label: "Maths" },
  { id: "langage", label: "Langage" },
  { id: "sciences", label: "Sciences" },
  { id: "hg-emc", label: "Histoire-géo · EMC" },
  { id: "langues", label: "Anglais" },
  { id: "arts", label: "Arts" },
  { id: "eps", label: "EPS" },
];

export function subjectLabel(id: string): string {
  return RESOURCE_SUBJECTS.find((s) => s.id === id)?.label ?? id;
}

export const FILE_TYPE_LABELS: Record<ResourceFileType, string> = {
  lecon: "Leçon",
  exercices: "Exercices",
  evaluation: "Évaluation",
  atelier: "Fiche atelier",
  grille: "Grille d'observation",
  parent: "Fiche parent",
  texte: "Texte à lire",
  fiche: "Fiche",
};

/** Filtres de type proposés en chips, dans l'ordre d'usage. */
export const TYPE_FILTERS: { id: ResourceFileType; label: string }[] = [
  { id: "lecon", label: "Leçon" },
  { id: "exercices", label: "Exercices" },
  { id: "evaluation", label: "Évaluation" },
  { id: "texte", label: "Texte à lire" },
  { id: "atelier", label: "Atelier" },
];
