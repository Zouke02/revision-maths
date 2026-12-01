// Progression enregistrée dans le navigateur (localStorage), avec export / import JSON.
import { useSyncExternalStore } from 'react';
import { z } from 'zod';

const CLE = 'revision-maths:progression:v1';

const TentativeSchema = z.object({
  /** Date (ms depuis 1970). */
  t: z.number(),
  /** Identifiant de l'item : « qcm:<chapitre>:<id> », « ex:<chapitre>:<id> » ou « gen:<générateur>:<graine> ». */
  cle: z.string(),
  chapitre: z.string(),
  type: z.enum(['qcm', 'exercice']),
  provenance: z.enum(['prof', 'genere', 'ajoute']),
  niveau: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** Score entre 0 et 1. */
  score: z.number().min(0).max(1),
  mode: z.enum(['libre', 'examen', 'erreurs']),
});
export type Tentative = z.infer<typeof TentativeSchema>;

const ExamenSchema = z.object({
  t: z.number(),
  chapitres: z.array(z.string()),
  /** Note sur 20. */
  note: z.number(),
  nb: z.number(),
  dureeSec: z.number(),
});
export type ExamenFait = z.infer<typeof ExamenSchema>;

const ProgressionSchema = z.object({
  version: z.literal(1),
  tentatives: z.array(TentativeSchema),
  examens: z.array(ExamenSchema),
});
export type Progression = z.infer<typeof ProgressionSchema>;

const VIDE: Progression = { version: 1, tentatives: [], examens: [] };

function lire(): Progression {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return VIDE;
    const r = ProgressionSchema.safeParse(JSON.parse(brut));
    return r.success ? r.data : VIDE;
  } catch {
    return VIDE;
  }
}

let etat: Progression = typeof localStorage === 'undefined' ? VIDE : lire();
const abonnes = new Set<() => void>();

function publier(nouveau: Progression) {
  etat = nouveau;
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage plein ou désactivé : la progression reste en mémoire pour cette visite.
  }
  abonnes.forEach((f) => f());
}

if (typeof window !== 'undefined') {
  // Synchronisation entre onglets.
  window.addEventListener('storage', (e) => {
    if (e.key === CLE) {
      etat = lire();
      abonnes.forEach((f) => f());
    }
  });
}

function abonner(f: () => void) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export function useProgression(): Progression {
  return useSyncExternalStore(abonner, () => etat, () => etat);
}

export function enregistrerTentative(t: Omit<Tentative, 't'>) {
  publier({ ...etat, tentatives: [...etat.tentatives, { ...t, t: Date.now() }] });
}

export function enregistrerExamen(e: Omit<ExamenFait, 't'>) {
  publier({ ...etat, examens: [...etat.examens, { ...e, t: Date.now() }] });
}

export function exporterProgression(): string {
  return JSON.stringify({ ...etat, exporteLe: new Date().toISOString() }, null, 2);
}

export function importerProgression(texte: string, mode: 'remplacer' | 'fusionner'): { ok: boolean; message: string } {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return { ok: false, message: 'Ce fichier n’est pas un JSON valide.' };
  }
  const r = ProgressionSchema.safeParse(donnees);
  if (!r.success) return { ok: false, message: 'Ce fichier ne ressemble pas à une progression exportée par ce site.' };
  if (mode === 'remplacer') {
    publier(r.data);
    return { ok: true, message: `Progression remplacée : ${r.data.tentatives.length} réponses importées.` };
  }
  const cleT = (t: Tentative) => `${t.t}|${t.cle}`;
  const vus = new Set(etat.tentatives.map(cleT));
  const nouvelles = r.data.tentatives.filter((t) => !vus.has(cleT(t)));
  const vusE = new Set(etat.examens.map((e) => e.t));
  const examens = r.data.examens.filter((e) => !vusE.has(e.t));
  publier({
    version: 1,
    tentatives: [...etat.tentatives, ...nouvelles].sort((a, b) => a.t - b.t),
    examens: [...etat.examens, ...examens].sort((a, b) => a.t - b.t),
  });
  return { ok: true, message: `Fusion terminée : ${nouvelles.length} nouvelles réponses ajoutées.` };
}

export function reinitialiserProgression() {
  publier(VIDE);
}
