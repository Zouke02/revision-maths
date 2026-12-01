import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Niveau, Question } from '../content/schema.ts';
import type { ExerciceGenere } from '../generateurs/types.ts';
import type { Provenance } from '../items.ts';
import { corriger, estAuto, saisieVide, type Resultat, type Saisie } from '../lib/correction.ts';
import { enregistrerTentative } from '../progression/store.ts';
import { BadgeNiveau, BadgeProvenance } from './Badges.tsx';
import { Md } from './Markdown.tsx';
import { AideSaisie, SaisieReponse } from './Saisies.tsx';

type AutoEval = 'juste' | 'partiel' | 'faux';
const SCORE_AUTOEVAL: Record<AutoEval, number> = { juste: 1, partiel: 0.5, faux: 0 };

function estRemplie(q: Question, s: Saisie): boolean {
  const r = q.reponse;
  if (r.type === 'numerique') return typeof s === 'string' && s.trim() !== '';
  if (r.type === 'vecteur' || r.type === 'expression') return Array.isArray(s) && (s as string[]).every((x) => x.trim() !== '');
  if (r.type === 'matrice') return Array.isArray(s) && (s as string[][]).every((l) => l.every((x) => x.trim() !== ''));
  if (r.type === 'choix') return typeof s === 'number';
  return true;
}

export interface ExerciceVueProps {
  exercice: ExerciceGenere & { niveau: Niveau };
  cle: string;
  chapitre: string;
  provenance: Provenance;
  source?: string;
  mode?: 'libre' | 'erreurs';
  /** Boutons supplémentaires (ex. « Nouvel énoncé »). */
  actions?: ReactNode;
  titreNiveau?: 'h1' | 'h2';
}

export function ExerciceVue({ exercice, cle, chapitre, provenance, source, mode = 'libre', actions, titreNiveau = 'h1' }: ExerciceVueProps) {
  const qs = exercice.questions;
  const [saisies, setSaisies] = useState<Record<string, Saisie>>(() =>
    Object.fromEntries(qs.map((q) => [q.id, saisieVide(q.reponse)])),
  );
  const [resultats, setResultats] = useState<Record<string, Resultat> | null>(null);
  const [nbIndices, setNbIndices] = useState(0);
  const [corrigeOuvert, setCorrigeOuvert] = useState(false);
  const [abandon, setAbandon] = useState(false);
  const [autoEval, setAutoEval] = useState<Record<string, AutoEval>>({});
  const [enregistre, setEnregistre] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const auto = qs.filter((q) => estAuto(q.reponse));
  const rediges = qs.filter((q) => !estAuto(q.reponse));
  const toutRempli = auto.every((q) => estRemplie(q, saisies[q.id]));
  const termineAuto = resultats !== null || abandon;
  const peutAutoEvaluer = corrigeOuvert && (termineAuto || auto.length === 0);

  const score = useMemo(() => {
    if (!(termineAuto || auto.length === 0)) return null;
    if (rediges.some((q) => !autoEval[q.id])) return null;
    const total = qs.reduce((s, q) => {
      if (!estAuto(q.reponse)) return s + SCORE_AUTOEVAL[autoEval[q.id]];
      return s + (resultats?.[q.id]?.etat === 'juste' ? 1 : 0);
    }, 0);
    return total / qs.length;
  }, [termineAuto, auto.length, rediges, autoEval, qs, resultats]);

  // Enregistre la tentative une seule fois, dès que le score est connu.
  const dejaEnregistre = useRef(false);
  useEffect(() => {
    if (score === null || dejaEnregistre.current) return;
    dejaEnregistre.current = true;
    setEnregistre(true);
    enregistrerTentative({ cle, chapitre, type: 'exercice', provenance, niveau: exercice.niveau, score, mode });
  }, [score, cle, chapitre, provenance, exercice.niveau, mode]);

  const verifier = () => {
    const r: Record<string, Resultat> = {};
    for (const q of auto) r[q.id] = corriger(q.reponse, saisies[q.id]);
    if (Object.values(r).some((x) => x.etat === 'invalide')) {
      setMessage('Une écriture n’est pas reconnue (case en rouge). Exemples acceptés : −3, 3/4, 0,75.');
      return;
    }
    setMessage(null);
    setResultats(r);
  };

  const voirCorrige = () => {
    if (!termineAuto && auto.length > 0) setAbandon(true);
    setCorrigeOuvert(true);
  };

  const H = titreNiveau;
  const nbJustes = resultats ? auto.filter((q) => resultats[q.id]?.etat === 'juste').length : 0;

  return (
    <article className="exercice">
      <header className="exercice-entete">
        <H className="exercice-titre">
          <Md enLigne>{exercice.titre}</Md>
        </H>
        <div className="badges">
          <BadgeNiveau niveau={exercice.niveau} />
          <BadgeProvenance provenance={provenance} source={source} />
        </div>
      </header>

      <section className="carte enonce">
        <Md>{exercice.enonce}</Md>
      </section>

      {qs.map((q) => {
        const res = resultats?.[q.id];
        return (
          <section key={q.id} className="carte question">
            {q.enonce ? <Md className="md question-enonce">{q.enonce}</Md> : null}
            <SaisieReponse
              reponse={q.reponse}
              valeur={saisies[q.id]}
              onChange={(s) => setSaisies({ ...saisies, [q.id]: s })}
              resultat={res}
              desactive={termineAuto}
              nom={`${cle}-${q.id}`}
            />
            {res ? (
              <p className={`verdict ${res.etat === 'juste' ? 'ok' : 'ko'}`}>
                {res.etat === 'juste' ? '✔ Juste !' : '✘ Pas tout à fait. Regarde le corrigé.'}
              </p>
            ) : null}
            {abandon && estAuto(q.reponse) ? <p className="verdict ko">Question passée (comptée fausse).</p> : null}
            {peutAutoEvaluer && !estAuto(q.reponse) ? (
              <div className="autoeval">
                <span>Après lecture du corrigé, ta réponse était :</span>
                {(['juste', 'partiel', 'faux'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`bouton petit autoeval-${v} ${autoEval[q.id] === v ? 'actif' : ''}`}
                    onClick={() => !enregistre && setAutoEval({ ...autoEval, [q.id]: v })}
                    disabled={enregistre}
                  >
                    {v === 'juste' ? '✔ Juste' : v === 'partiel' ? '◐ Partielle' : '✘ Fausse'}
                  </button>
                ))}
              </div>
            ) : null}
          </section>
        );
      })}

      {auto.some((q) => q.reponse.type !== 'choix') && !termineAuto ? (
        <AideSaisie expressions={auto.some((q) => q.reponse.type === 'expression')} />
      ) : null}
      {message ? <p className="verdict ko">{message}</p> : null}

      <div className="barre-actions">
        {auto.length > 0 && !termineAuto ? (
          <button type="button" className="bouton principal" onClick={verifier} disabled={!toutRempli}>
            Vérifier mes réponses
          </button>
        ) : null}
        {exercice.indices.length > 0 && nbIndices < exercice.indices.length && !corrigeOuvert ? (
          <button type="button" className="bouton" onClick={() => setNbIndices(nbIndices + 1)}>
            💡 Indice {nbIndices + 1}/{exercice.indices.length}
          </button>
        ) : null}
        {!corrigeOuvert ? (
          <button type="button" className="bouton" onClick={voirCorrige}>
            {termineAuto || auto.length === 0 ? '📖 Voir le corrigé' : '🏳️ Je sèche : voir le corrigé'}
          </button>
        ) : null}
        {actions}
      </div>

      {resultats && auto.length > 1 ? (
        <p className="bilan">
          {nbJustes}/{auto.length} question(s) juste(s).
        </p>
      ) : null}

      {nbIndices > 0 ? (
        <section className="indices">
          {exercice.indices.slice(0, nbIndices).map((ind, k) => (
            <div key={k} className="indice">
              <span className="indice-num">Indice {k + 1}</span>
              <Md>{ind}</Md>
            </div>
          ))}
        </section>
      ) : null}

      {corrigeOuvert ? (
        <section className="carte corrige">
          <h2>Corrigé détaillé</h2>
          <Md>{exercice.corrige}</Md>
        </section>
      ) : null}

      {rediges.length > 0 && !corrigeOuvert && (termineAuto || auto.length === 0) ? (
        <p className="aide">Ouvre le corrigé pour t’auto-évaluer sur les questions rédigées.</p>
      ) : null}
      {enregistre && score !== null ? (
        <p className={`bilan ${score >= 1 ? 'ok' : ''}`}>Résultat enregistré : {Math.round(score * 100)} %.</p>
      ) : null}
    </article>
  );
}
