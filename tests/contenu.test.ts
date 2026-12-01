// Vérifie tout le dossier content/ : format, formules, et recalcul de chaque réponse marquée « verif ».
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { validerContenu } from '../outils/validation-contenu.ts';
import { verifierChapitre } from '../outils/verification-reponses.ts';
import { compterGenerateursParChapitre } from '../src/generateurs/index.ts';

const racine = fileURLToPath(new URL('..', import.meta.url));
const rapport = validerContenu(racine, compterGenerateursParChapitre());

describe('contenu', () => {
  it('respecte les schémas (JSON, en-têtes, formules KaTeX, blocs :::)', () => {
    expect(rapport.erreurs).toEqual([]);
  });

  it('a au moins 10 QCM et 8 exercices par chapitre', () => {
    expect(rapport.avertissements.filter((a) => /QCM|exercices/.test(a))).toEqual([]);
  });

  for (const ch of rapport.chapitres) {
    describe(`chapitre ${ch.id}`, () => {
      const resultats = verifierChapitre(ch);
      it('toutes les réponses recalculées sont justes', () => {
        const erreurs = resultats.filter((r) => r.statut === 'erreur').map((r) => `${r.lieu} : ${r.message}`);
        expect(erreurs).toEqual([]);
      });
      it('bilan des vérifications', () => {
        const n = (s: string) => resultats.filter((r) => r.statut === s).length;
        console.log(
          `[${ch.id}] ${n('ok')} réponses recalculées OK · ${n('manuelle')} vérifiées à la main · ${n('absente')} sans calcul possible (définitions, rédaction)`,
        );
        expect(n('ok')).toBeGreaterThan(0);
      });
    });
  }
});
