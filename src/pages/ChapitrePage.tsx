import { useMemo, useState } from 'react';
import { Link, NavLink, Navigate, useParams } from 'react-router-dom';
import { BadgeEtat, BadgeNiveau, BadgeProvenance } from '../composants/Badges.tsx';
import { ancre, Md } from '../composants/Markdown.tsx';
import { QcmCarte } from '../composants/QcmCarte.tsx';
import { trouverChapitre, type Chapitre } from '../content/chargement.ts';
import type { Niveau } from '../content/schema.ts';
import { generateursDuChapitre } from '../generateurs/index.ts';
import { cleExercice, cleQcm } from '../items.ts';
import { dernieresParCle, pourcent, statsChapitre } from '../progression/stats.ts';
import { useProgression } from '../progression/store.ts';

const ONGLETS = [
  { id: 'lecon', nom: '📘 Leçon' },
  { id: 'fiche', nom: '📝 Fiche mémo' },
  { id: 'qcm', nom: '☑️ QCM' },
  { id: 'exercices', nom: '✏️ Exercices' },
] as const;

export function ChapitrePage() {
  const { chapitreId, onglet } = useParams();
  const ch = trouverChapitre(chapitreId);
  if (!ch) return <p className="carte">Chapitre introuvable. <Link to="/">Retour</Link></p>;
  if (!ONGLETS.some((o) => o.id === onglet)) return <Navigate to={`/chapitre/${ch.id}/lecon`} replace />;

  return (
    <>
      <header className="chapitre-entete">
        <div className="chapitre-numero">Chapitre {ch.meta.ordre}</div>
        <h1>{ch.meta.titre}</h1>
        <p className="discret">{ch.meta.resume}</p>
      </header>
      <nav className="onglets" aria-label="Parties du chapitre">
        {ONGLETS.map((o) => (
          <NavLink key={o.id} to={`/chapitre/${ch.id}/${o.id}`} className={({ isActive }) => (isActive ? 'actif' : undefined)}>
            {o.nom}
          </NavLink>
        ))}
      </nav>
      {onglet === 'lecon' && <Lecon ch={ch} />}
      {onglet === 'fiche' && <Fiche ch={ch} />}
      {onglet === 'qcm' && <ListeQcm ch={ch} />}
      {onglet === 'exercices' && <ListeExercices ch={ch} />}
    </>
  );
}

function Lecon({ ch }: { ch: Chapitre }) {
  const sommaire = useMemo(
    () =>
      ch.lecon
        .split('\n')
        .filter((l) => /^## /.test(l))
        .map((l) => l.slice(3).trim()),
    [ch.lecon],
  );
  return (
    <>
      {sommaire.length > 1 ? (
        <nav className="carte sommaire" aria-label="Sommaire de la leçon">
          <strong>Sommaire</strong>
          <ol>
            {sommaire.map((t) => (
              <li key={t}>
                <button
                  type="button"
                  className="lien"
                  onClick={() => document.getElementById(ancre(t))?.scrollIntoView({ behavior: 'smooth' })}
                >
                  {t}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <article className="carte lecon">
        <Md>{ch.lecon}</Md>
      </article>
      {ch.meta.sources.length ? (
        <p className="discret sources">Sources : {ch.meta.sources.join(' · ')}</p>
      ) : null}
      <div className="barre-actions">
        <Link className="bouton" to={`/chapitre/${ch.id}/fiche`}>
          📝 Fiche mémo
        </Link>
        <Link className="bouton principal" to={`/chapitre/${ch.id}/qcm`}>
          ☑️ Passer aux QCM
        </Link>
      </div>
    </>
  );
}

function Fiche({ ch }: { ch: Chapitre }) {
  return (
    <>
      <div className="barre-actions non-imprime">
        <button type="button" className="bouton" onClick={() => window.print()}>
          🖨️ Imprimer la fiche
        </button>
      </div>
      <article className="carte fiche">
        <h1 className="seulement-impression">{ch.meta.titre} — fiche mémo</h1>
        <Md>{ch.fiche}</Md>
      </article>
    </>
  );
}

function FiltreNiveau({ valeur, onChange }: { valeur: Niveau | 0; onChange: (n: Niveau | 0) => void }) {
  return (
    <div className="filtres-ligne" role="group" aria-label="Filtrer par niveau">
      {([0, 1, 2, 3] as const).map((n) => (
        <button key={n} type="button" className={`puce ${valeur === n ? 'actif' : ''}`} onClick={() => onChange(n)}>
          {n === 0 ? 'Tous' : `Niveau ${n}`}
        </button>
      ))}
    </div>
  );
}

function ListeQcm({ ch }: { ch: Chapitre }) {
  const p = useProgression();
  const [niveau, setNiveau] = useState<Niveau | 0>(0);
  const dernieres = dernieresParCle(p);
  const liste = ch.qcm.filter((q) => niveau === 0 || q.niveau === niveau);
  const faits = ch.qcm.filter((q) => dernieres.has(cleQcm(ch.id, q.id)));
  const justes = faits.filter((q) => dernieres.get(cleQcm(ch.id, q.id))!.score === 1);
  return (
    <>
      <div className="carte bandeau">
        <span>
          {faits.length}/{ch.qcm.length} QCM déjà faits · {justes.length} juste(s) la dernière fois · réussite globale{' '}
          {pourcent(statsChapitre(p, ch.id).parType.qcm.taux)}
        </span>
        <FiltreNiveau valeur={niveau} onChange={setNiveau} />
      </div>
      {liste.map((q) => (
        <QcmCarte key={q.id} qcm={q} cle={cleQcm(ch.id, q.id)} chapitre={ch.id} numero={ch.qcm.indexOf(q) + 1} />
      ))}
    </>
  );
}

function ListeExercices({ ch }: { ch: Chapitre }) {
  const p = useProgression();
  const [niveau, setNiveau] = useState<Niveau | 0>(0);
  const dernieres = dernieresParCle(p);
  const exos = ch.exercices.filter((e) => niveau === 0 || e.niveau === niveau);
  const gens = generateursDuChapitre(ch.id).filter((g) => niveau === 0 || g.niveau === niveau);
  return (
    <>
      <div className="carte bandeau">
        <span>
          {ch.exercices.length} exercices · {generateursDuChapitre(ch.id).length} générateurs (nouvel énoncé à chaque fois)
        </span>
        <FiltreNiveau valeur={niveau} onChange={setNiveau} />
      </div>
      {gens.length ? (
        <>
          <h2>🎲 Exercices générés</h2>
          <div className="grille-items">
            {gens.map((g) => (
              <Link key={g.id} to={`/generateur/${g.id}`} className="carte item">
                <strong>{g.titre}</strong>
                <span className="discret">{g.description}</span>
                <span className="badges">
                  <BadgeNiveau niveau={g.niveau} />
                  <BadgeProvenance provenance="genere" />
                </span>
              </Link>
            ))}
          </div>
        </>
      ) : null}
      {exos.length ? <h2>🎓 Exercices du prof</h2> : null}
      <div className="grille-items">
        {exos.map((e) => {
          const d = dernieres.get(cleExercice(ch.id, e.id));
          return (
            <Link key={e.id} to={`/chapitre/${ch.id}/exercice/${e.id}`} className="carte item">
              <strong>
                <Md enLigne>{e.titre}</Md>
              </strong>
              <span className="badges">
                <BadgeNiveau niveau={e.niveau} />
                <BadgeProvenance
                  provenance={e.provenance.type === 'prof' ? 'prof' : 'ajoute'}
                  source={e.provenance.type === 'prof' ? e.provenance.source : undefined}
                />
                <BadgeEtat score={d?.score} />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
