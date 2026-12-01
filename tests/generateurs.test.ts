// Chaque générateur est testé sur 300 énoncés : réponses recalculées, formules valides, valeurs « faisables à la main ».
import { describe, expect, it } from 'vitest';
import { verifierMarkdown } from '../outils/validation-contenu.ts';
import { verifierChapitre } from '../outils/verification-reponses.ts';
import { ExerciceSchema } from '../src/content/schema.ts';
import { GENERATEURS } from '../src/generateurs/index.ts';
import { construireEnvironnement, evaluer } from '../src/lib/expr.ts';
import { F } from '../src/lib/fraction.ts';

const GRAINES = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

describe.each(GENERATEURS)('générateur $id', (g) => {
  it('est déterministe (même graine → même énoncé)', () => {
    expect(g.generer(42)).toEqual(g.generer(42));
  });

  it('produit des exercices valides, des réponses justes et des valeurs simples', () => {
    const erreurs: string[] = [];
    for (const graine of GRAINES) {
      const e = g.generer(graine);
      const lieu = `${g.id}#${graine}`;
      // Format identique aux exercices du JSON.
      const forme = ExerciceSchema.safeParse({ ...e, id: 'genere', niveau: g.niveau, provenance: { type: 'ajoute' } });
      if (!forme.success) erreurs.push(`${lieu} : format invalide ${forme.error.message}`);
      // Formules.
      for (const [k, t] of [['enonce', e.enonce], ['corrige', e.corrige], ['titre', e.titre], ...e.indices.map((x, i) => [`indice${i}`, x])])
        verifierMarkdown(t, `${lieu}.${k}`, erreurs);
      // Réponses recalculées.
      const res = verifierChapitre({
        id: g.chapitre,
        meta: { titre: '', ordre: 0, resume: 'x', sources: [] },
        lecon: '',
        fiche: '',
        qcm: [],
        exercices: [{ ...e, id: 'genere', niveau: g.niveau, provenance: { type: 'ajoute' }, tags: [] }],
      });
      for (const r of res) if (r.statut !== 'ok') erreurs.push(`${lieu} : ${r.statut} ${r.message ?? ''}`);
      // Pour les systèmes : la solution annoncée vérifie vraiment AX = B (contrôle indépendant de solve).
      for (const q of e.questions) {
        if (q.reponse.type === 'vecteur' && q.verif?.type === 'matrices' && q.verif.expr.startsWith('solve')) {
          const env = construireEnvironnement({ ...q.verif.donnees, X: q.reponse.valeurs.map((x) => [x]) });
          const ecart = evaluer('A*X - B', env);
          if (ecart.k !== 'm' || ecart.v.some((l) => l.some((x) => !x.isZero()))) erreurs.push(`${lieu} : AX ≠ B`);
        }
        // Valeurs faisables à la main : dénominateur ≤ 4, valeur absolue ≤ 200.
        const valeurs =
          q.reponse.type === 'numerique'
            ? q.reponse.valeur !== undefined && q.reponse.tolerance === undefined ? [q.reponse.valeur] : []
            : q.reponse.type === 'vecteur'
              ? q.reponse.valeurs
              : q.reponse.type === 'matrice'
                ? q.reponse.valeurs.flat()
                : [];
        for (const v of valeurs) {
          const f = F(v);
          if (f.d > BigInt(g.denominateurMax ?? 4) || Math.abs(f.toNumber()) > 200)
            erreurs.push(`${lieu} : valeur peu pratique ${f.toString()}`);
        }
      }
    }
    expect(erreurs.slice(0, 10)).toEqual([]);
  });
});
