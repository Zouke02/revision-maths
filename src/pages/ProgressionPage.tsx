import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAPITRES } from '../content/chargement.ts';
import { NOM_NIVEAU } from '../items.ts';
import { dateCourte, pourcent, sessions, statsChapitre } from '../progression/stats.ts';
import {
  exporterProgression,
  importerProgression,
  reinitialiserProgression,
  useProgression,
} from '../progression/store.ts';
import { Barre } from './Accueil.tsx';

export function ProgressionPage() {
  const p = useProgression();
  const fichier = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [mode, setMode] = useState<'fusionner' | 'remplacer'>('fusionner');

  const exporter = () => {
    const blob = new Blob([exporterProgression()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progression-maths-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importer = async (f: File | undefined) => {
    if (!f) return;
    if (mode === 'remplacer' && !window.confirm('Remplacer toute la progression actuelle par celle du fichier ?')) return;
    const r = importerProgression(await f.text(), mode);
    setMessage({ ok: r.ok, texte: r.message });
    if (fichier.current) fichier.current.value = '';
  };

  const toutes = sessions(p);

  return (
    <>
      <h1>Progression</h1>
      <section className="carte">
        <h2>Par chapitre</h2>
        <div className="table-defile">
          <table className="tableau">
            <thead>
              <tr>
                <th>Chapitre</th>
                <th>Réponses</th>
                <th>Réussite</th>
                <th>QCM</th>
                <th>Exercices</th>
                {([1, 2, 3] as const).map((n) => (
                  <th key={n}>Niv. {n}</th>
                ))}
                <th>Dernière fois</th>
              </tr>
            </thead>
            <tbody>
              {CHAPITRES.map((c) => {
                const s = statsChapitre(p, c.id);
                return (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/chapitre/${c.id}/lecon`}>{c.meta.titre}</Link>
                    </td>
                    <td>{s.nb}</td>
                    <td className="cellule-barre">
                      <Barre taux={s.taux} /> {pourcent(s.taux)}
                    </td>
                    <td>{pourcent(s.parType.qcm.taux)}</td>
                    <td>{pourcent(s.parType.exercice.taux)}</td>
                    {([1, 2, 3] as const).map((n) => (
                      <td key={n} title={`Niveau ${NOM_NIVEAU[n]} : ${s.parNiveau[n].nb} réponse(s)`}>
                        {pourcent(s.parNiveau[n].taux)}
                      </td>
                    ))}
                    <td>{s.derniere ? dateCourte(s.derniere) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="carte">
        <h2>Sessions</h2>
        {toutes.length === 0 ? (
          <p className="discret">Aucune session pour l’instant.</p>
        ) : (
          <ul className="liste-simple">
            {toutes.slice(0, 15).map((s) => (
              <li key={s.debut}>
                <strong>{dateCourte(s.debut)}</strong> — {s.nb} réponse(s), {pourcent(s.taux)} de réussite
                {s.modes.includes('examen') ? ' · examen blanc' : ''}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="carte">
        <h2>Sauvegarde</h2>
        <p>
          La progression est stockée dans ce navigateur uniquement. Exporte-la régulièrement (fichier JSON) pour ne rien
          perdre, ou pour la transférer du téléphone à l’ordinateur.
        </p>
        <div className="barre-actions">
          <button type="button" className="bouton principal" onClick={exporter}>
            ⬇️ Exporter (JSON)
          </button>
          <label className="bouton">
            ⬆️ Importer un fichier
            <input ref={fichier} type="file" accept="application/json,.json" hidden onChange={(e) => importer(e.target.files?.[0])} />
          </label>
          <select value={mode} onChange={(e) => setMode(e.target.value as 'fusionner' | 'remplacer')} aria-label="Mode d’import">
            <option value="fusionner">Fusionner avec l’actuelle</option>
            <option value="remplacer">Remplacer l’actuelle</option>
          </select>
        </div>
        {message ? <p className={`verdict ${message.ok ? 'ok' : 'ko'}`}>{message.texte}</p> : null}
        <p className="discret">
          {p.tentatives.length} réponse(s) et {p.examens.length} examen(s) enregistrés.{' '}
          <button
            type="button"
            className="lien danger"
            onClick={() => {
              if (window.confirm('Effacer toute la progression ? Pense à exporter avant. Cette action est définitive.')) reinitialiserProgression();
            }}
          >
            Tout effacer
          </button>
        </p>
      </section>
    </>
  );
}
