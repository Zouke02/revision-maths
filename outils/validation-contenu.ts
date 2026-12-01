// Validation du dossier content/ (exécutée au build par vite.config.ts et par `npm test`).
// Repère tout de suite : JSON mal formé, champ manquant, formule KaTeX invalide, bloc ::: inconnu ou mal fermé.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import katex from 'katex';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import type { z } from 'zod';
import { NOMS_BLOCS } from '../src/content/blocs.ts';
import { separerFrontmatter } from '../src/content/frontmatter.ts';
import {
  ExercicesFichierSchema,
  MetaLeconSchema,
  QcmFichierSchema,
  type Exercice,
  type MetaLecon,
  type Qcm,
} from '../src/content/schema.ts';

export interface ChapitreLu {
  id: string;
  meta: MetaLecon;
  lecon: string;
  fiche: string;
  qcm: Qcm[];
  exercices: Exercice[];
}

export interface RapportValidation {
  erreurs: string[];
  avertissements: string[];
  chapitres: ChapitreLu[];
}

const QCM_MIN = 10;
const EXERCICES_MIN = 8;
const FICHIERS = ['lecon.md', 'fiche.md', 'qcm.json', 'exercices.json'] as const;

const analyseurMd = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkDirective);

/** Vérifie un texte Markdown : formules KaTeX, blocs ::: connus et bien fermés. */
export function verifierMarkdown(md: string, lieu: string, erreurs: string[]) {
  let arbre;
  try {
    arbre = analyseurMd.parse(md);
  } catch (e) {
    erreurs.push(`${lieu} : Markdown illisible (${(e as Error).message})`);
    return;
  }
  visit(arbre, (noeud) => {
    const n = noeud as unknown as { type: string; value?: string; name?: string };
    if (n.type === 'math' || n.type === 'inlineMath') {
      try {
        katex.renderToString(n.value ?? '', { throwOnError: true, displayMode: n.type === 'math', strict: 'ignore' });
      } catch (e) {
        const msg = (e as Error).message.replace(/^KaTeX parse error: /, '');
        erreurs.push(`${lieu} : formule invalide « ${tronquer(n.value ?? '')} » → ${msg}`);
      }
    }
    if (n.type === 'containerDirective' && n.name && !NOMS_BLOCS.includes(n.name)) {
      erreurs.push(`${lieu} : bloc « :::${n.name} » inconnu (blocs permis : ${NOMS_BLOCS.join(', ')})`);
    }
    if (n.type === 'text' && n.value?.includes(':::')) {
      erreurs.push(`${lieu} : « ::: » isolé dans le texte → un bloc est mal ouvert ou mal fermé`);
    }
  });
}

function tronquer(s: string, n = 60) {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

function formaterZod(fichier: string, err: z.ZodError): string[] {
  return err.issues.map((i) => {
    const chemin = i.path
      .map((p, k) => (typeof p === 'number' ? `[${p}]` : `${k === 0 ? '' : '.'}${String(p)}`))
      .join('');
    return `${fichier} › ${chemin || '(racine)'} : ${i.message}`;
  });
}

function lireJson(chemin: string, nom: string, erreurs: string[]): unknown {
  try {
    return JSON.parse(readFileSync(chemin, 'utf8').replace(/^﻿/, ''));
  } catch (e) {
    erreurs.push(`${nom} : JSON invalide (${(e as Error).message})`);
    return undefined;
  }
}

function idsUniques(ids: string[], lieu: string, erreurs: string[]) {
  const vus = new Set<string>();
  for (const id of ids) {
    if (vus.has(id)) erreurs.push(`${lieu} : identifiant « ${id} » utilisé deux fois`);
    vus.add(id);
  }
}

/**
 * Valide tout le dossier content/.
 * @param generateursParChapitre nombre de générateurs aléatoires par chapitre (pour les avertissements).
 */
export function validerContenu(
  racineProjet: string,
  generateursParChapitre: Record<string, number> = {},
): RapportValidation {
  const erreurs: string[] = [];
  const avertissements: string[] = [];
  const chapitres: ChapitreLu[] = [];
  const dossier = join(racineProjet, 'content');
  if (!existsSync(dossier)) return { erreurs: ['Dossier content/ introuvable'], avertissements, chapitres };

  const noms = readdirSync(dossier).filter(
    (n) => !n.startsWith('.') && !n.startsWith('_') && statSync(join(dossier, n)).isDirectory(),
  );
  for (const id of noms) {
    const rep = join(dossier, id);
    const rel = (f: string) => relative(racineProjet, join(rep, f)).replace(/\\/g, '/');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
      erreurs.push(`content/${id} : nom de dossier attendu en minuscules-avec-tirets`);
      continue;
    }
    const manquants = FICHIERS.filter((f) => !existsSync(join(rep, f)));
    if (manquants.length) {
      erreurs.push(`content/${id} : fichier(s) manquant(s) : ${manquants.join(', ')}`);
      continue;
    }
    const nbErreursAvant = erreurs.length;

    // Leçon
    const { meta, corps } = separerFrontmatter(readFileSync(join(rep, 'lecon.md'), 'utf8'));
    const metaOk = MetaLeconSchema.safeParse(meta);
    if (!metaOk.success) erreurs.push(...formaterZod(`${rel('lecon.md')} (en-tête ---)`, metaOk.error));
    verifierMarkdown(corps, rel('lecon.md'), erreurs);

    // Fiche
    const fiche = separerFrontmatter(readFileSync(join(rep, 'fiche.md'), 'utf8')).corps;
    verifierMarkdown(fiche, rel('fiche.md'), erreurs);

    // QCM
    const qcmBrut = lireJson(join(rep, 'qcm.json'), rel('qcm.json'), erreurs);
    let qcm: Qcm[] = [];
    if (qcmBrut !== undefined) {
      const r = QcmFichierSchema.safeParse(qcmBrut);
      if (!r.success) erreurs.push(...formaterZod(rel('qcm.json'), r.error));
      else {
        qcm = r.data.qcm;
        idsUniques(qcm.map((q) => q.id), rel('qcm.json'), erreurs);
        qcm.forEach((q) => {
          const lieu = `${rel('qcm.json')} › ${q.id}`;
          verifierMarkdown(q.question, `${lieu}.question`, erreurs);
          if (q.explication) verifierMarkdown(q.explication, `${lieu}.explication`, erreurs);
          q.options.forEach((o, k) => {
            if (o.texte) verifierMarkdown(o.texte, `${lieu}.options[${k}].texte`, erreurs);
            verifierMarkdown(o.explication, `${lieu}.options[${k}].explication`, erreurs);
          });
        });
      }
    }

    // Exercices
    const exBrut = lireJson(join(rep, 'exercices.json'), rel('exercices.json'), erreurs);
    let exercices: Exercice[] = [];
    if (exBrut !== undefined) {
      const r = ExercicesFichierSchema.safeParse(exBrut);
      if (!r.success) erreurs.push(...formaterZod(rel('exercices.json'), r.error));
      else {
        exercices = r.data.exercices;
        idsUniques(exercices.map((e) => e.id), rel('exercices.json'), erreurs);
        exercices.forEach((e) => {
          const lieu = `${rel('exercices.json')} › ${e.id}`;
          idsUniques(e.questions.map((q) => q.id), `${lieu}.questions`, erreurs);
          verifierMarkdown(e.enonce, `${lieu}.enonce`, erreurs);
          verifierMarkdown(e.corrige, `${lieu}.corrige`, erreurs);
          e.indices.forEach((ind, k) => verifierMarkdown(ind, `${lieu}.indices[${k}]`, erreurs));
          e.questions.forEach((q) => {
            const lq = `${lieu}.${q.id}`;
            if (q.enonce) verifierMarkdown(q.enonce, `${lq}.enonce`, erreurs);
            const rep = q.reponse;
            if (rep.type === 'choix') {
              if (rep.bonne >= rep.options.length) erreurs.push(`${lq} : « bonne » = ${rep.bonne} mais seulement ${rep.options.length} options`);
              rep.options.forEach((o, k) => verifierMarkdown(o.texte, `${lq}.options[${k}]`, erreurs));
            }
            if (rep.type === 'vecteur' && rep.noms && rep.noms.length !== rep.valeurs.length)
              erreurs.push(`${lq} : ${rep.noms.length} noms pour ${rep.valeurs.length} valeurs`);
            if (rep.type === 'matrice' && rep.valeurs.some((l) => l.length !== rep.valeurs[0].length))
              erreurs.push(`${lq} : les lignes de la matrice n'ont pas toutes la même longueur`);
            if (e.questions.length > 1 && !q.enonce)
              erreurs.push(`${lq} : plusieurs questions → chacune doit avoir un « enonce » (ex. « a) … »)`);
          });
        });
      }
    }

    if (erreurs.length === nbErreursAvant && metaOk.success) {
      chapitres.push({ id, meta: metaOk.data, lecon: corps, fiche, qcm, exercices });
      if (qcm.length < QCM_MIN) avertissements.push(`content/${id} : ${qcm.length} QCM (au moins ${QCM_MIN} attendus)`);
      if (exercices.length < EXERCICES_MIN)
        avertissements.push(
          `content/${id} : ${exercices.length} exercices fixes + ${generateursParChapitre[id] ?? 0} générateurs (au moins ${EXERCICES_MIN} exercices attendus)`,
        );
    }
  }

  const ordres = chapitres.map((c) => c.meta.ordre);
  if (new Set(ordres).size !== ordres.length) avertissements.push('Deux chapitres ont le même « ordre » dans lecon.md');
  for (const g of Object.keys(generateursParChapitre))
    if (!noms.includes(g)) avertissements.push(`Générateurs déclarés pour le chapitre « ${g} » qui n'existe pas dans content/`);
  return { erreurs, avertissements, chapitres };
}
