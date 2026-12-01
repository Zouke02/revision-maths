import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeNiveau, BadgeProvenance } from '../composants/Badges.tsx';
import { Md } from '../composants/Markdown.tsx';
import { texteOption } from '../composants/QcmCarte.tsx';
import { AideSaisie, SaisieReponse } from '../composants/Saisies.tsx';
import { CHAPITRES, trouverChapitre } from '../content/chargement.ts';
import type { Niveau, Qcm } from '../content/schema.ts';
import { generateursDuChapitre } from '../generateurs/index.ts';
import type { ExerciceGenere } from '../generateurs/types.ts';
import { cleExercice, cleGenere, cleQcm, type Provenance } from '../items.ts';
import { corriger, saisieVide, type Saisie } from '../lib/correction.ts';
import { creerRng, nouvelleGraine } from '../lib/rng.ts';
import { dateCourte } from '../progression/stats.ts';
import { enregistrerExamen, enregistrerTentative, useProgression } from '../progression/store.ts';

type QuestionExamen =
  | { kind: 'qcm'; cle: string; chapitre: string; niveau: Niveau; qcm: Qcm; ordre: number[] }
  | {
      kind: 'exercice';
      cle: string;
      chapitre: string;
      niveau: Niveau;
      provenance: Provenance;
      source?: string;
      exercice: ExerciceGenere;
    };

type Reponses = Record<number, number | Record<string, Saisie>>;

function construireSujet(chapitres: string[], nb: number, graine: number): QuestionExamen[] {
  const rng = creerRng(graine);
  const pool: (() => QuestionExamen)[] = [];
  for (const id of chapitres) {
    const ch = trouverChapitre(id);
    if (!ch) continue;
    for (const q of ch.qcm)
      pool.push(() => ({
        kind: 'qcm',
        cle: cleQcm(id, q.id),
        chapitre: id,
        niveau: q.niveau,
        qcm: q,
        ordre: rng.shuffle(q.options.map((_, i) => i)),
      }));
    // Seuls les exercices corrigés automatiquement entrent dans l'examen (pas de réponse rédigée).
    for (const e of ch.exercices.filter((x) => x.questions.every((q) => q.reponse.type !== 'redige')))
      pool.push(() => ({
        kind: 'exercice',
        cle: cleExercice(id, e.id),
        chapitre: id,
        niveau: e.niveau,
        provenance: e.provenance.type === 'prof' ? 'prof' : 'ajoute',
        source: e.provenance.type === 'prof' ? e.provenance.source : undefined,
        exercice: e,
      }));
    for (const g of generateursDuChapitre(id))
      for (let k = 0; k < 2; k++)
        pool.push(() => {
          const s = rng.int(1, 2 ** 31 - 1);
          return { kind: 'exercice', cle: cleGenere(g.id, s), chapitre: id, niveau: g.niveau, provenance: 'genere', exercice: g.generer(s) };
        });
  }
  return rng.shuffle(pool).slice(0, nb).map((f) => f());
}

function noter(q: QuestionExamen, r: Reponses[number] | undefined): number {
  if (q.kind === 'qcm') return typeof r === 'number' && q.qcm.options[r].correct ? 1 : 0;
  const saisies = (r ?? {}) as Record<string, Saisie>;
  const ok = q.exercice.questions.filter((qq) => corriger(qq.reponse, saisies[qq.id] ?? saisieVide(qq.reponse)).etat === 'juste');
  return ok.length / q.exercice.questions.length;
}

function formatDuree(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function Examen() {
  const p = useProgression();
  const [chapitres, setChapitres] = useState<Set<string>>(new Set(CHAPITRES.map((c) => c.id)));
  const [nb, setNb] = useState(10);
  const [chrono, setChrono] = useState(0);
  const [sujet, setSujet] = useState<QuestionExamen[] | null>(null);
  const [debut, setDebut] = useState(0);
  const [termine, setTermine] = useState<{ notes: number[]; reponses: Reponses; duree: number } | null>(null);

  if (termine && sujet) return <Resultats sujet={sujet} {...termine} recommencer={() => { setSujet(null); setTermine(null); }} />;

  if (sujet)
    return (
      <EnCours
        sujet={sujet}
        finMs={chrono ? debut + chrono * 60_000 : null}
        terminer={(reponses) => {
          const notes = sujet.map((q, i) => noter(q, reponses[i]));
          const duree = Math.round((Date.now() - debut) / 1000);
          sujet.forEach((q, i) =>
            enregistrerTentative({
              cle: q.cle,
              chapitre: q.chapitre,
              type: q.kind === 'qcm' ? 'qcm' : 'exercice',
              provenance: q.kind === 'qcm' ? 'ajoute' : q.provenance,
              niveau: q.niveau,
              score: notes[i],
              mode: 'examen',
            }),
          );
          const note = (20 * notes.reduce((s, x) => s + x, 0)) / notes.length;
          enregistrerExamen({ chapitres: [...new Set(sujet.map((q) => q.chapitre))], note, nb: sujet.length, dureeSec: duree });
          setTermine({ notes, reponses, duree });
        }}
      />
    );

  const commencer = () => {
    const s = construireSujet([...chapitres], nb, nouvelleGraine() + 1);
    if (!s.length) return;
    setSujet(s);
    setDebut(Date.now());
  };

  return (
    <>
      <h1>Examen blanc</h1>
      <p>Des questions mélangées, sans correction pendant l’épreuve. La note sur 20 s’affiche à la fin, avec le corrigé.</p>
      <section className="carte filtres">
        <div>
          <strong>Chapitres</strong>
          <div className="filtres-ligne">
            {CHAPITRES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`puce ${chapitres.has(c.id) ? 'actif' : ''}`}
                onClick={() => {
                  const s = new Set(chapitres);
                  if (s.has(c.id)) s.delete(c.id);
                  else s.add(c.id);
                  setChapitres(s);
                }}
              >
                {c.meta.titre}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>Nombre de questions</strong>
          <div className="filtres-ligne">
            {[5, 10, 15, 20].map((n) => (
              <button key={n} type="button" className={`puce ${nb === n ? 'actif' : ''}`} onClick={() => setNb(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>Chronomètre</strong>
          <div className="filtres-ligne">
            {[0, 10, 20, 30, 45, 60].map((n) => (
              <button key={n} type="button" className={`puce ${chrono === n ? 'actif' : ''}`} onClick={() => setChrono(n)}>
                {n === 0 ? 'Sans' : `${n} min`}
              </button>
            ))}
          </div>
        </div>
        <div className="barre-actions">
          <button type="button" className="bouton principal" onClick={commencer} disabled={chapitres.size === 0}>
            ▶ Commencer l’examen
          </button>
        </div>
      </section>
      {p.examens.length ? (
        <section className="carte">
          <h2>Examens précédents</h2>
          <ul className="liste-simple">
            {[...p.examens].reverse().slice(0, 8).map((e) => (
              <li key={e.t}>
                <strong>{e.note.toFixed(1).replace('.', ',')}/20</strong> — {dateCourte(e.t)} · {e.nb} questions ·{' '}
                {formatDuree(e.dureeSec)} · {e.chapitres.map((c) => trouverChapitre(c)?.meta.titre ?? c).join(', ')}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function EnCours({ sujet, finMs, terminer }: { sujet: QuestionExamen[]; finMs: number | null; terminer: (r: Reponses) => void }) {
  const [i, setI] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [maintenant, setMaintenant] = useState(Date.now());
  const fini = useRef(false);
  const reponsesRef = useRef(reponses);
  reponsesRef.current = reponses;

  const finir = () => {
    if (fini.current) return;
    fini.current = true;
    terminer(reponsesRef.current);
  };

  useEffect(() => {
    if (!finMs) return;
    const id = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(id);
  }, [finMs]);

  const restant = finMs ? Math.max(0, Math.round((finMs - maintenant) / 1000)) : null;
  useEffect(() => {
    if (restant === 0) finir();
  });

  const q = sujet[i];
  const nbRepondues = Object.keys(reponses).length;

  return (
    <>
      <div className="examen-barre">
        <span>
          Question {i + 1}/{sujet.length}
        </span>
        {restant !== null ? <span className={`chrono ${restant < 60 ? 'urgent' : ''}`}>⏱️ {formatDuree(restant)}</span> : null}
      </div>
      <div className="examen-points">
        {sujet.map((_, k) => (
          <button
            key={k}
            type="button"
            className={`point ${k === i ? 'courant' : ''} ${reponses[k] !== undefined ? 'repondu' : ''}`}
            onClick={() => setI(k)}
            aria-label={`Aller à la question ${k + 1}`}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <article className="carte" key={i}>
        <div className="badges">
          <span className="discret">{trouverChapitre(q.chapitre)?.meta.titre}</span>
          <BadgeNiveau niveau={q.niveau} />
          {q.kind === 'exercice' ? <BadgeProvenance provenance={q.provenance} /> : null}
        </div>
        {q.kind === 'qcm' ? (
          <>
            <Md>{q.qcm.question}</Md>
            <div className="choix-liste" role="radiogroup">
              {q.ordre.map((k) => (
                <label key={k} className={`choix ${reponses[i] === k ? 'choisi' : ''}`}>
                  <input type="radio" name={`exam-${i}`} checked={reponses[i] === k} onChange={() => setReponses({ ...reponses, [i]: k })} />
                  <Md enLigne>{texteOption(q.qcm.options[k])}</Md>
                </label>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2>
              <Md enLigne>{q.exercice.titre}</Md>
            </h2>
            <Md>{q.exercice.enonce}</Md>
            {q.exercice.questions.map((qq) => {
              const actuelles = (reponses[i] ?? {}) as Record<string, Saisie>;
              return (
                <div key={qq.id} className="question">
                  {qq.enonce ? <Md>{qq.enonce}</Md> : null}
                  <SaisieReponse
                    reponse={qq.reponse}
                    valeur={actuelles[qq.id] ?? saisieVide(qq.reponse)}
                    onChange={(s) => setReponses({ ...reponses, [i]: { ...actuelles, [qq.id]: s } })}
                    nom={`exam-${i}-${qq.id}`}
                  />
                </div>
              );
            })}
            <AideSaisie expressions={q.exercice.questions.some((qq) => qq.reponse.type === 'expression')} />
          </>
        )}
      </article>
      <div className="barre-actions">
        <button type="button" className="bouton" onClick={() => setI(i - 1)} disabled={i === 0}>
          ← Précédente
        </button>
        {i < sujet.length - 1 ? (
          <button type="button" className="bouton principal" onClick={() => setI(i + 1)}>
            Suivante →
          </button>
        ) : null}
        <button
          type="button"
          className="bouton"
          onClick={() => {
            if (nbRepondues < sujet.length && !window.confirm(`Tu as répondu à ${nbRepondues}/${sujet.length} questions. Terminer quand même ?`)) return;
            finir();
          }}
        >
          ✅ Terminer et voir ma note
        </button>
      </div>
    </>
  );
}

function Resultats({
  sujet,
  notes,
  reponses,
  duree,
  recommencer,
}: {
  sujet: QuestionExamen[];
  notes: number[];
  reponses: Reponses;
  duree: number;
  recommencer: () => void;
}) {
  const note = useMemo(() => (20 * notes.reduce((s, x) => s + x, 0)) / notes.length, [notes]);
  return (
    <>
      <h1>Résultat de l’examen blanc</h1>
      <section className="carte note-finale">
        <div className="note">{note.toFixed(1).replace('.', ',')}/20</div>
        <p className="discret">
          {notes.filter((n) => n === 1).length} réponse(s) entièrement juste(s) sur {notes.length} · durée {formatDuree(duree)}
        </p>
        <div className="barre-actions">
          <button type="button" className="bouton principal" onClick={recommencer}>
            ↺ Nouvel examen
          </button>
          <Link className="bouton" to="/erreurs">
            🔁 Revoir mes erreurs
          </Link>
        </div>
      </section>
      {sujet.map((q, i) => (
        <details key={i} className={`carte resultat ${notes[i] === 1 ? 'ok' : 'ko'}`}>
          <summary>
            {notes[i] === 1 ? '✔' : notes[i] > 0 ? '◐' : '✘'} Question {i + 1} —{' '}
            {q.kind === 'qcm' ? 'QCM' : <Md enLigne>{q.exercice.titre}</Md>}
          </summary>
          {q.kind === 'qcm' ? (
            <>
              <Md>{q.qcm.question}</Md>
              <p>
                Ta réponse :{' '}
                {typeof reponses[i] === 'number' ? <Md enLigne>{texteOption(q.qcm.options[reponses[i] as number])}</Md> : 'aucune'}
              </p>
              {typeof reponses[i] === 'number' && !q.qcm.options[reponses[i] as number].correct ? (
                <div className="explication">
                  <strong>L’erreur commise :</strong>
                  <Md>{q.qcm.options[reponses[i] as number].explication}</Md>
                </div>
              ) : null}
              <div className="explication">
                <strong>Bonne réponse :</strong> <Md enLigne>{texteOption(q.qcm.options.find((o) => o.correct)!)}</Md>
                <Md>{q.qcm.options.find((o) => o.correct)!.explication}</Md>
              </div>
            </>
          ) : (
            <>
              <Md>{q.exercice.enonce}</Md>
              <h3>Corrigé</h3>
              <Md>{q.exercice.corrige}</Md>
            </>
          )}
        </details>
      ))}
    </>
  );
}
