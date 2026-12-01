// Catalogue de tout ce qui peut être travaillé : QCM, exercices fixes, générateurs.
import { CHAPITRES, trouverChapitre, type Chapitre } from './content/chargement.ts';
import type { Exercice, Niveau, Qcm } from './content/schema.ts';
import { GENERATEURS, trouverGenerateur } from './generateurs/index.ts';
import type { Generateur } from './generateurs/types.ts';

export type Provenance = 'prof' | 'genere' | 'ajoute';

export type Item =
  | { kind: 'qcm'; cle: string; chapitre: Chapitre; niveau: Niveau; provenance: Provenance; qcm: Qcm }
  | { kind: 'exercice'; cle: string; chapitre: Chapitre; niveau: Niveau; provenance: Provenance; exercice: Exercice }
  | { kind: 'generateur'; cle: string; chapitre: Chapitre; niveau: Niveau; provenance: Provenance; generateur: Generateur };

export const cleQcm = (chapitre: string, id: string) => `qcm:${chapitre}:${id}`;
export const cleExercice = (chapitre: string, id: string) => `ex:${chapitre}:${id}`;
export const cleGenere = (generateur: string, graine: number) => `gen:${generateur}:${graine}`;

export function tousLesItems(): Item[] {
  const res: Item[] = [];
  for (const ch of CHAPITRES) {
    for (const q of ch.qcm)
      res.push({ kind: 'qcm', cle: cleQcm(ch.id, q.id), chapitre: ch, niveau: q.niveau, provenance: 'ajoute', qcm: q });
    for (const e of ch.exercices)
      res.push({
        kind: 'exercice',
        cle: cleExercice(ch.id, e.id),
        chapitre: ch,
        niveau: e.niveau,
        provenance: e.provenance.type === 'prof' ? 'prof' : 'ajoute',
        exercice: e,
      });
  }
  for (const g of GENERATEURS) {
    const ch = trouverChapitre(g.chapitre);
    if (ch) res.push({ kind: 'generateur', cle: `gen:${g.id}`, chapitre: ch, niveau: g.niveau, provenance: 'genere', generateur: g });
  }
  return res;
}

export function lienItem(item: Item): string {
  switch (item.kind) {
    case 'qcm':
      return `/chapitre/${item.chapitre.id}/qcm/${item.qcm.id}`;
    case 'exercice':
      return `/chapitre/${item.chapitre.id}/exercice/${item.exercice.id}`;
    case 'generateur':
      return `/generateur/${item.generateur.id}`;
  }
}

/** Lien et titre à partir d'une clé enregistrée dans la progression. */
export function decrireCle(cle: string): { lien: string; titre: string } | null {
  const [type, a, b] = cle.split(':');
  if (type === 'qcm') {
    const q = trouverChapitre(a)?.qcm.find((x) => x.id === b);
    return q ? { lien: `/chapitre/${a}/qcm/${b}`, titre: `QCM — ${resumer(q.question)}` } : null;
  }
  if (type === 'ex') {
    const e = trouverChapitre(a)?.exercices.find((x) => x.id === b);
    return e ? { lien: `/chapitre/${a}/exercice/${b}`, titre: e.titre } : null;
  }
  if (type === 'gen') {
    const g = trouverGenerateur(a);
    return g ? { lien: `/generateur/${a}?graine=${b}`, titre: `${g.titre} (énoncé n° ${b})` } : null;
  }
  return null;
}

/** Version courte d'un texte Markdown (sans formules) pour un titre de liste. */
export function resumer(md: string, n = 70): string {
  const t = md
    .replace(/\$\$[\s\S]*?\$\$/g, '[formule]')
    .replace(/\$[^$]*\$/g, '…')
    .replace(/[*_#>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

export const NOM_NIVEAU: Record<Niveau, string> = { 1: 'facile', 2: 'moyen', 3: 'difficile' };
export const NOM_PROVENANCE: Record<Provenance, string> = {
  prof: 'Exercice du prof',
  genere: 'Exercice généré',
  ajoute: 'Ajouté pour le site',
};
