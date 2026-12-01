// Registre des générateurs aléatoires. Un chapitre sans générateur fonctionne normalement.
// Pour un nouveau type de calcul : créer src/generateurs/<chapitre>.ts et l'ajouter ici.
import { GENERATEURS_EQUADIFF } from './equadiff.ts';
import { GENERATEURS_FONCTIONS } from './fonctions.ts';
import { GENERATEURS_INTEGRALES } from './integrales.ts';
import { GENERATEURS_MATRICES } from './matrices.ts';
import { GENERATEURS_NUMERIQUES } from './numeriques.ts';
import { GENERATEURS_OPERATEURS } from './operateurs.ts';
import type { Generateur } from './types.ts';

export const GENERATEURS: Generateur[] = [
  ...GENERATEURS_MATRICES,
  ...GENERATEURS_FONCTIONS,
  ...GENERATEURS_INTEGRALES,
  ...GENERATEURS_OPERATEURS,
  ...GENERATEURS_EQUADIFF,
  ...GENERATEURS_NUMERIQUES,
];

export function trouverGenerateur(id: string | undefined): Generateur | undefined {
  return GENERATEURS.find((g) => g.id === id);
}

export function generateursDuChapitre(chapitre: string): Generateur[] {
  return GENERATEURS.filter((g) => g.chapitre === chapitre);
}

export function compterGenerateursParChapitre(): Record<string, number> {
  const r: Record<string, number> = {};
  for (const g of GENERATEURS) r[g.chapitre] = (r[g.chapitre] ?? 0) + 1;
  return r;
}
