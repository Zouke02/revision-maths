import { Link } from 'react-router-dom';
import { CHAPITRES, trouverChapitre } from '../content/chargement.ts';
import { generateursDuChapitre } from '../generateurs/index.ts';
import { NOM_NIVEAU } from '../items.ts';
import { dateCourte, erreursEnCours, pointsFaibles, pourcent, sessions, statsChapitre } from '../progression/stats.ts';
import { useProgression } from '../progression/store.ts';

export function Barre({ taux }: { taux: number | null }) {
  const v = taux ?? 0;
  const couleur = taux === null ? 'neutre' : v >= 0.8 ? 'bien' : v >= 0.5 ? 'moyen' : 'faible';
  return (
    <div className="barre" role="img" aria-label={`Réussite : ${pourcent(taux)}`}>
      <div className={`barre-remplie ${couleur}`} style={{ width: `${Math.round(v * 100)}%` }} />
    </div>
  );
}

export function Accueil() {
  const p = useProgression();
  const faibles = pointsFaibles(p).slice(0, 5);
  const derniers = sessions(p).slice(0, 5);
  const nbErreurs = erreursEnCours(p).length;

  return (
    <>
      <section className="intro">
        <h1>Tableau de bord</h1>
        <p>
          Choisis un chapitre pour lire la leçon, puis entraîne-toi avec les QCM et les exercices. Ta progression reste
          enregistrée sur cet appareil.
        </p>
        <div className="raccourcis">
          <Link className="bouton principal" to="/entrainement">
            🎯 S’entraîner
          </Link>
          <Link className="bouton" to="/examen">
            ⏱️ Examen blanc
          </Link>
          <Link className="bouton" to="/erreurs">
            🔁 Mes erreurs ({nbErreurs})
          </Link>
        </div>
      </section>

      <h2>Chapitres</h2>
      {CHAPITRES.length === 0 ? <p className="carte">Aucun chapitre pour l’instant.</p> : null}
      <div className="grille-chapitres">
        {CHAPITRES.map((ch) => {
          const s = statsChapitre(p, ch.id);
          const nbGen = generateursDuChapitre(ch.id).length;
          return (
            <article key={ch.id} className="carte chapitre-carte">
              <div className="chapitre-numero">Chapitre {ch.meta.ordre}</div>
              <h3>
                <Link to={`/chapitre/${ch.id}/lecon`}>{ch.meta.titre}</Link>
              </h3>
              <p className="discret">{ch.meta.resume}</p>
              <div className="chapitre-stats">
                <Barre taux={s.taux} />
                <span>
                  {s.nb ? `${pourcent(s.taux)} de réussite · ${s.nb} réponse(s)` : 'Pas encore travaillé'}
                </span>
              </div>
              <div className="chapitre-liens">
                <Link to={`/chapitre/${ch.id}/lecon`}>📘 Leçon</Link>
                <Link to={`/chapitre/${ch.id}/fiche`}>📝 Fiche</Link>
                <Link to={`/chapitre/${ch.id}/qcm`}>☑️ {ch.qcm.length} QCM</Link>
                <Link to={`/chapitre/${ch.id}/exercices`}>
                  ✏️ {ch.exercices.length} exos{nbGen ? ` + ${nbGen} 🎲` : ''}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="deux-colonnes">
        <section className="carte">
          <h2>Points faibles</h2>
          {faibles.length === 0 ? (
            <p className="discret">
              Rien à signaler pour l’instant (il faut au moins 3 réponses sur un même niveau d’un chapitre).
            </p>
          ) : (
            <ul className="liste-simple">
              {faibles.map((f) => (
                <li key={`${f.chapitre}-${f.niveau}`}>
                  <Link to={`/chapitre/${f.chapitre}/exercices`}>{trouverChapitre(f.chapitre)?.meta.titre ?? f.chapitre}</Link>
                  {' '}— niveau {NOM_NIVEAU[f.niveau]} : <strong>{pourcent(f.taux)}</strong> ({f.nb} réponses)
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="carte">
          <h2>Dernières sessions</h2>
          {derniers.length === 0 ? (
            <p className="discret">Aucune session pour l’instant.</p>
          ) : (
            <ul className="liste-simple">
              {derniers.map((s) => (
                <li key={s.debut}>
                  <strong>{dateCourte(s.debut)}</strong> — {s.nb} réponse(s), {pourcent(s.taux)}
                  <span className="discret">
                    {' '}
                    · {s.chapitres.map((c) => trouverChapitre(c)?.meta.titre ?? c).join(', ')}
                    {s.modes.includes('examen') ? ' · examen blanc' : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
