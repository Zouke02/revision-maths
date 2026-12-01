// Charge automatiquement chaque dossier content/<chapitre>/ (aucun code à modifier pour ajouter un chapitre).
import { separerFrontmatter } from './frontmatter.ts';
import {
  ExercicesFichierSchema,
  MetaLeconSchema,
  QcmFichierSchema,
  type Exercice,
  type MetaLecon,
  type Qcm,
} from './schema.ts';

export interface Chapitre {
  id: string;
  meta: MetaLecon;
  lecon: string;
  fiche: string;
  qcm: Qcm[];
  exercices: Exercice[];
}

const lecons = import.meta.glob('/content/*/lecon.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const fiches = import.meta.glob('/content/*/fiche.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const qcms = import.meta.glob('/content/*/qcm.json', { import: 'default', eager: true }) as Record<string, unknown>;
const exos = import.meta.glob('/content/*/exercices.json', { import: 'default', eager: true }) as Record<string, unknown>;

function idDepuisChemin(chemin: string): string {
  return chemin.split('/')[2];
}

function charger(): Chapitre[] {
  const res: Chapitre[] = [];
  for (const [chemin, src] of Object.entries(lecons)) {
    const id = idDepuisChemin(chemin);
    if (id.startsWith('_')) continue;
    const base = `/content/${id}`;
    const { meta, corps } = separerFrontmatter(src);
    const m = MetaLeconSchema.safeParse(meta);
    const q = QcmFichierSchema.safeParse(qcms[`${base}/qcm.json`]);
    const e = ExercicesFichierSchema.safeParse(exos[`${base}/exercices.json`]);
    if (!m.success || !q.success || !e.success) {
      console.error(`Chapitre « ${id} » ignoré : contenu invalide (lancer « npm test » pour le détail).`);
      continue;
    }
    res.push({
      id,
      meta: m.data,
      lecon: corps,
      fiche: separerFrontmatter(fiches[`${base}/fiche.md`] ?? '').corps,
      qcm: q.data.qcm,
      exercices: e.data.exercices,
    });
  }
  return res.sort((a, b) => a.meta.ordre - b.meta.ordre);
}

export const CHAPITRES: Chapitre[] = charger();

export function trouverChapitre(id: string | undefined): Chapitre | undefined {
  return CHAPITRES.find((c) => c.id === id);
}
