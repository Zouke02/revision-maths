import { useState } from 'react';
import type { Qcm, ValeurMachine } from '../content/schema.ts';
import { F } from '../lib/fraction.ts';
import { texMatrice } from '../lib/tex.ts';
import { enregistrerTentative } from '../progression/store.ts';
import { BadgeNiveau } from './Badges.tsx';
import { Md } from './Markdown.tsx';

/** Texte affiché pour une option : son texte, ou sa valeur mise en forme (nombre ou matrice). */
export function texteOption(o: { texte?: string; valeur?: ValeurMachine }): string {
  if (o.texte) return o.texte;
  const v = o.valeur!;
  if (Array.isArray(v)) return `$${texMatrice(v.map((l) => l.map((x) => F(x))))}$`;
  try {
    return `$${F(v).toTex()}$`;
  } catch {
    return `$${v}$`;
  }
}

function melanger<T>(t: T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function QcmCarte({
  qcm,
  cle,
  chapitre,
  numero,
  mode = 'libre',
}: {
  qcm: Qcm;
  cle: string;
  chapitre: string;
  numero?: number;
  mode?: 'libre' | 'erreurs';
}) {
  // Les options sont mélangées à chaque affichage pour ne pas retenir une position.
  const [ordre, setOrdre] = useState(() => melanger(qcm.options.map((_, i) => i)));
  const [choix, setChoix] = useState<number | null>(null);
  const [valide, setValide] = useState(false);

  const valider = () => {
    if (choix === null) return;
    setValide(true);
    enregistrerTentative({
      cle,
      chapitre,
      type: 'qcm',
      provenance: 'ajoute',
      niveau: qcm.niveau,
      score: qcm.options[choix].correct ? 1 : 0,
      mode,
    });
  };

  const recommencer = () => {
    setOrdre(melanger(qcm.options.map((_, i) => i)));
    setChoix(null);
    setValide(false);
  };

  const juste = valide && choix !== null && qcm.options[choix].correct;
  const bonne = qcm.options.findIndex((o) => o.correct);

  return (
    <article className="carte qcm">
      <header className="qcm-entete">
        {numero !== undefined ? <span className="qcm-num">Q{numero}</span> : null}
        <BadgeNiveau niveau={qcm.niveau} />
      </header>
      <Md className="md qcm-question">{qcm.question}</Md>
      <div className="choix-liste" role="radiogroup">
        {ordre.map((i) => {
          const o = qcm.options[i];
          const classes = ['choix'];
          if (choix === i) classes.push('choisi');
          if (valide && o.correct) classes.push('case-ok');
          if (valide && choix === i && !o.correct) classes.push('case-ko');
          return (
            <label key={i} className={classes.join(' ')}>
              <input type="radio" name={cle} checked={choix === i} onChange={() => !valide && setChoix(i)} disabled={valide} />
              <Md enLigne>{texteOption(o)}</Md>
            </label>
          );
        })}
      </div>
      {!valide ? (
        <div className="barre-actions">
          <button type="button" className="bouton principal" onClick={valider} disabled={choix === null}>
            Valider
          </button>
        </div>
      ) : (
        <div className={`retour ${juste ? 'ok' : 'ko'}`}>
          <p className="verdict">{juste ? '✔ Bonne réponse !' : '✘ Ce n’est pas la bonne réponse.'}</p>
          {!juste && choix !== null ? (
            <div className="explication">
              <strong>L’erreur commise :</strong>
              <Md>{qcm.options[choix].explication}</Md>
            </div>
          ) : null}
          <div className="explication">
            <strong>La bonne réponse ({<Md enLigne>{texteOption(qcm.options[bonne])}</Md>}) :</strong>
            <Md>{qcm.options[bonne].explication}</Md>
          </div>
          {qcm.explication ? <Md>{qcm.explication}</Md> : null}
          <button type="button" className="bouton petit" onClick={recommencer}>
            ↺ Refaire
          </button>
        </div>
      )}
    </article>
  );
}
