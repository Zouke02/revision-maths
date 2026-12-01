// Correction automatique des réponses saisies (fractions exactes, décimales bien arrondies, expressions).
import type { Reponse } from '../content/schema.ts';
import { lire, memesFonctions, valeurNumerique } from './analyse.ts';
import { F, lireNombre } from './fraction.ts';

export type Etat = 'juste' | 'faux' | 'invalide' | 'vide';

/** Saisie d'une question : texte, liste (vecteur, expressions), grille (matrice) ou numéro d'option (choix). */
export type Saisie = string | string[] | string[][] | number | null;

export function saisieVide(r: Reponse): Saisie {
  switch (r.type) {
    case 'numerique':
      return '';
    case 'vecteur':
      return r.valeurs.map(() => '');
    case 'matrice':
      return r.valeurs.map((l) => l.map(() => ''));
    case 'expression':
      return r.attendus.map(() => '');
    default:
      return null;
  }
}

/** Valeur attendue d'une réponse numérique (exacte ou calculée à partir de `expr`). */
export function valeurAttendue(r: Extract<Reponse, { type: 'numerique' }>): number {
  if (r.expr) return valeurNumerique(r.expr);
  return F(r.valeur!).toNumber();
}

/**
 * Compare un nombre tapé à la valeur attendue.
 * - Écriture exacte (entier, fraction, expression comme pi/3) : doit être égale.
 * - Écriture décimale : acceptée si c'est la valeur correctement arrondie (au moins 2 décimales),
 *   ou si elle est dans la tolérance donnée.
 */
export function corrigerNombre(saisie: string, attendu: string | number, tolerance?: number, attenduExpr?: string): Etat {
  if (saisie.trim() === '') return 'vide';
  const lu = lireNombre(saisie);
  let u: number;
  let decimales: number | null = null;
  if (lu) {
    if (!attenduExpr && lu.valeur.eq(F(attendu))) return 'juste';
    u = lu.valeur.toNumber();
    decimales = lu.decimales;
  } else {
    try {
      u = valeurNumerique(saisie);
    } catch {
      return 'invalide';
    }
    if (!Number.isFinite(u)) return 'invalide';
  }
  const a = attenduExpr ? valeurNumerique(attenduExpr) : F(attendu).toNumber();
  const ecart = Math.abs(u - a);
  if (decimales === null && ecart <= 1e-9 * (1 + Math.abs(a))) return 'juste';
  if (tolerance !== undefined && ecart <= tolerance + 1e-12) return 'juste';
  if (decimales !== null && decimales >= 2 && ecart <= 0.5 * 10 ** -decimales + 1e-12) return 'juste';
  return 'faux';
}

export function corrigerExpression(saisie: string, r: Extract<Reponse, { type: 'expression' }>, k: number): Etat {
  if (saisie.trim() === '') return 'vide';
  let u;
  try {
    u = lire(saisie, r.variables);
  } catch {
    return 'invalide';
  }
  const a = lire(r.attendus[k], r.variables);
  try {
    return memesFonctions(a, u, r.variables, r.domaine, r.constante) ? 'juste' : 'faux';
  } catch {
    return 'invalide';
  }
}

export interface Resultat {
  etat: Etat;
  /** Pour un vecteur, une matrice ou plusieurs expressions : état de chaque case. */
  cases?: Etat[] | Etat[][];
}

function bilan(etats: Etat[]): Etat {
  if (etats.every((e) => e === 'vide')) return 'vide';
  if (etats.some((e) => e === 'invalide')) return 'invalide';
  return etats.every((e) => e === 'juste') ? 'juste' : 'faux';
}

export function corriger(r: Reponse, saisie: Saisie): Resultat {
  switch (r.type) {
    case 'numerique':
      return { etat: corrigerNombre(typeof saisie === 'string' ? saisie : '', r.valeur ?? 0, r.tolerance, r.expr) };
    case 'vecteur': {
      const s = Array.isArray(saisie) ? (saisie as string[]) : [];
      const cases = r.valeurs.map((v, i) => corrigerNombre(s[i] ?? '', v, r.tolerance));
      return { etat: bilan(cases), cases };
    }
    case 'matrice': {
      const s = Array.isArray(saisie) ? (saisie as string[][]) : [];
      const cases = r.valeurs.map((l, i) => l.map((v, j) => corrigerNombre(s[i]?.[j] ?? '', v, r.tolerance)));
      return { etat: bilan(cases.flat()), cases };
    }
    case 'expression': {
      const s = Array.isArray(saisie) ? (saisie as string[]) : [];
      const cases = r.attendus.map((_, k) => corrigerExpression(s[k] ?? '', r, k));
      return { etat: bilan(cases), cases };
    }
    case 'choix':
      if (typeof saisie !== 'number') return { etat: 'vide' };
      return { etat: saisie === r.bonne ? 'juste' : 'faux' };
    case 'redige':
      return { etat: 'vide' };
  }
}

/** Une question est corrigée automatiquement sauf si la réponse est rédigée. */
export function estAuto(r: Reponse): boolean {
  return r.type !== 'redige';
}
