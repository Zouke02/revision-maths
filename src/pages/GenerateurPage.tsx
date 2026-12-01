import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ExerciceVue } from '../composants/ExerciceVue.tsx';
import { trouverChapitre } from '../content/chargement.ts';
import { trouverGenerateur } from '../generateurs/index.ts';
import { cleGenere } from '../items.ts';
import { nouvelleGraine } from '../lib/rng.ts';

export function GenerateurPage() {
  const { generateurId } = useParams();
  const [params, setParams] = useSearchParams();
  const g = trouverGenerateur(generateurId);
  const graine = Number(params.get('graine'));
  const graineValide = Number.isInteger(graine) && graine > 0;

  useEffect(() => {
    if (g && !graineValide) setParams({ graine: String(nouvelleGraine() + 1) }, { replace: true });
  }, [g, graineValide, setParams]);

  const exercice = useMemo(() => (g && graineValide ? { ...g.generer(graine), niveau: g.niveau } : null), [g, graine, graineValide]);

  if (!g) return <p className="carte">Générateur introuvable. <Link to="/">Retour</Link></p>;
  if (!exercice) return null;
  const ch = trouverChapitre(g.chapitre);
  const nouveau = () => setParams({ graine: String(nouvelleGraine() + 1) });

  return (
    <>
      <p className="fil">
        <Link to={`/chapitre/${g.chapitre}/exercices`}>← {ch?.meta.titre ?? g.chapitre} · exercices</Link>
      </p>
      <ExerciceVue
        key={graine}
        exercice={exercice}
        cle={cleGenere(g.id, graine)}
        chapitre={g.chapitre}
        provenance="genere"
        source={`énoncé n° ${graine}`}
        mode={params.get('mode') === 'erreurs' ? 'erreurs' : 'libre'}
        actions={
          <button type="button" className="bouton" onClick={nouveau}>
            🎲 Nouvel énoncé
          </button>
        }
      />
    </>
  );
}
