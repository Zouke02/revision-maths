import { Link } from 'react-router-dom';
import { trouverChapitre } from '../content/chargement.ts';
import { decrireCle } from '../items.ts';
import { dateCourte, erreursEnCours } from '../progression/stats.ts';
import { useProgression } from '../progression/store.ts';

export function Erreurs() {
  const p = useProgression();
  const erreurs = erreursEnCours(p)
    .map((t) => ({ t, d: decrireCle(t.cle) }))
    .filter((x) => x.d !== null);

  const lien = (l: string) => `${l}${l.includes('?') ? '&' : '?'}mode=erreurs`;

  return (
    <>
      <h1>Mes erreurs</h1>
      <p>
        Ici apparaissent les questions dont ta <strong>dernière</strong> réponse était fausse ou partielle. Refais-les :
        dès que tu réussis, elles disparaissent de la liste.
      </p>
      {erreurs.length === 0 ? (
        <p className="carte">🎉 Aucune erreur en attente. Continue à t’entraîner !</p>
      ) : (
        <>
          <div className="barre-actions">
            <Link className="bouton principal" to={lien(erreurs[0].d!.lien)}>
              🔁 Reprendre la plus récente
            </Link>
          </div>
          <ul className="liste-erreurs">
            {erreurs.map(({ t, d }) => (
              <li key={t.cle} className="carte item">
                <Link to={lien(d!.lien)}>
                  <strong>{d!.titre}</strong>
                </Link>
                <span className="discret">
                  {trouverChapitre(t.chapitre)?.meta.titre ?? t.chapitre} · {t.score > 0 ? 'partiel' : 'raté'} le{' '}
                  {dateCourte(t.t)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
