import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ExerciceVue } from '../composants/ExerciceVue.tsx';
import { trouverChapitre } from '../content/chargement.ts';
import { cleExercice } from '../items.ts';

export function ExercicePage() {
  const { chapitreId, exerciceId } = useParams();
  const [params] = useSearchParams();
  const ch = trouverChapitre(chapitreId);
  const idx = ch?.exercices.findIndex((e) => e.id === exerciceId) ?? -1;
  if (!ch || idx < 0) return <p className="carte">Exercice introuvable. <Link to="/">Retour</Link></p>;
  const e = ch.exercices[idx];
  const precedent = ch.exercices[idx - 1];
  const suivant = ch.exercices[idx + 1];
  const mode = params.get('mode') === 'erreurs' ? 'erreurs' : 'libre';
  return (
    <>
      <p className="fil">
        <Link to={`/chapitre/${ch.id}/exercices`}>← {ch.meta.titre} · exercices</Link>
      </p>
      <ExerciceVue
        key={e.id}
        exercice={e}
        cle={cleExercice(ch.id, e.id)}
        chapitre={ch.id}
        provenance={e.provenance.type === 'prof' ? 'prof' : 'ajoute'}
        source={e.provenance.type === 'prof' ? e.provenance.source : undefined}
        mode={mode}
      />
      <nav className="pagination">
        {precedent ? <Link to={`/chapitre/${ch.id}/exercice/${precedent.id}`}>← Exercice précédent</Link> : <span />}
        {suivant ? <Link to={`/chapitre/${ch.id}/exercice/${suivant.id}`}>Exercice suivant →</Link> : <span />}
      </nav>
    </>
  );
}
