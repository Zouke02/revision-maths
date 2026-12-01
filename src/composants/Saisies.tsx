import type { Reponse } from '../content/schema.ts';
import { lire, versLatex } from '../lib/analyse.ts';
import type { Etat, Resultat, Saisie } from '../lib/correction.ts';
import { Md } from './Markdown.tsx';

const classeEtat = (e: Etat | undefined) => (e === 'juste' ? 'case-ok' : e === 'faux' || e === 'invalide' ? 'case-ko' : '');

function Case({
  valeur,
  onChange,
  etat,
  desactive,
  label,
}: {
  valeur: string;
  onChange: (v: string) => void;
  etat?: Etat;
  desactive?: boolean;
  label: string;
}) {
  return (
    <input
      className={`case ${classeEtat(etat)}`}
      value={valeur}
      onChange={(e) => onChange(e.target.value)}
      disabled={desactive}
      aria-label={label}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      inputMode="text"
    />
  );
}

export function SaisieReponse({
  reponse,
  valeur,
  onChange,
  resultat,
  desactive,
  nom,
}: {
  reponse: Reponse;
  valeur: Saisie;
  onChange: (s: Saisie) => void;
  resultat?: Resultat;
  desactive?: boolean;
  nom: string;
}) {
  switch (reponse.type) {
    case 'numerique':
      return (
        <div className="saisie-ligne">
          <span className="saisie-prefixe">Réponse :</span>
          <Case
            valeur={typeof valeur === 'string' ? valeur : ''}
            onChange={onChange}
            etat={resultat?.etat}
            desactive={desactive}
            label="Réponse"
          />
          {reponse.unite ? <span className="saisie-unite">{reponse.unite}</span> : null}
        </div>
      );
    case 'vecteur': {
      const v = Array.isArray(valeur) ? (valeur as string[]) : [];
      const cases = resultat?.cases as Etat[] | undefined;
      return (
        <div className="saisie-vecteur">
          {reponse.valeurs.map((_, i) => {
            const nomVar = reponse.noms?.[i] ?? `x${i + 1}`;
            return (
              <label key={i} className="saisie-ligne">
                <span className="saisie-prefixe">
                  <Md enLigne>{`$${nomVar} =$`}</Md>
                </span>
                <Case
                  valeur={v[i] ?? ''}
                  onChange={(x) => onChange(v.map((y, k) => (k === i ? x : y)))}
                  etat={cases?.[i]}
                  desactive={desactive}
                  label={nomVar}
                />
              </label>
            );
          })}
        </div>
      );
    }
    case 'matrice': {
      const g = Array.isArray(valeur) ? (valeur as string[][]) : [];
      const cases = resultat?.cases as Etat[][] | undefined;
      const p = reponse.valeurs[0].length;
      return (
        <div className="saisie-matrice" style={{ gridTemplateColumns: `repeat(${p}, minmax(3.2rem, 4.5rem))` }}>
          {reponse.valeurs.map((ligne, i) =>
            ligne.map((_, j) => (
              <Case
                key={`${i}-${j}`}
                valeur={g[i]?.[j] ?? ''}
                onChange={(x) => onChange(g.map((l, a) => (a === i ? l.map((y, b) => (b === j ? x : y)) : l)))}
                etat={cases?.[i]?.[j]}
                desactive={desactive}
                label={`ligne ${i + 1}, colonne ${j + 1}`}
              />
            )),
          )}
        </div>
      );
    }
    case 'expression': {
      const v = Array.isArray(valeur) ? (valeur as string[]) : [];
      const cases = resultat?.cases as Etat[] | undefined;
      return (
        <div className="saisie-expressions">
          {reponse.attendus.map((_, k) => (
            <div key={k} className="saisie-expression">
              <label className="saisie-ligne">
                {reponse.noms?.[k] ? (
                  <span className="saisie-prefixe">
                    <Md enLigne>{`$${reponse.noms[k]} =$`}</Md>
                  </span>
                ) : null}
                <input
                  className={`case case-large ${classeEtat(cases?.[k])}`}
                  value={v[k] ?? ''}
                  onChange={(e) => onChange(v.map((y, i) => (i === k ? e.target.value : y)))}
                  disabled={desactive}
                  aria-label={reponse.noms?.[k] ?? 'expression'}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder={reponse.variables.length ? `en fonction de ${reponse.variables.join(', ')}` : ''}
                />
              </label>
              <Apercu texte={v[k] ?? ''} variables={reponse.variables} />
            </div>
          ))}
        </div>
      );
    }
    case 'choix':
      return (
        <div className="choix-liste" role="radiogroup">
          {reponse.options.map((o, k) => {
            const choisi = valeur === k;
            const etat = resultat && choisi ? resultat.etat : undefined;
            const bonne = resultat && resultat.etat !== 'vide' && k === reponse.bonne;
            return (
              <label key={k} className={`choix ${choisi ? 'choisi' : ''} ${classeEtat(etat)} ${bonne ? 'case-ok' : ''}`}>
                <input type="radio" name={nom} checked={choisi} onChange={() => onChange(k)} disabled={desactive} />
                <Md enLigne>{o.texte}</Md>
              </label>
            );
          })}
        </div>
      );
    case 'redige':
      return <p className="aide">Réponse rédigée : écris-la sur papier, puis compare avec le corrigé.</p>;
  }
}

/** Aperçu de ce qui a été compris (pour vérifier sa saisie avant de valider). */
function Apercu({ texte, variables }: { texte: string; variables: string[] }) {
  if (!texte.trim()) return null;
  try {
    return (
      <p className="apercu">
        Lu : <Md enLigne>{`$${versLatex(lire(texte, variables))}$`}</Md>
      </p>
    );
  } catch (e) {
    return <p className="apercu ko">{(e as Error).message}</p>;
  }
}

export function AideSaisie({ expressions = false }: { expressions?: boolean }) {
  return (
    <p className="aide">
      Tu peux écrire un entier (−3), une fraction (3/4), un décimal arrondi (0,75) ou une valeur exacte (pi/3, sqrt(2), 4ln(2) − 11/4).
      {expressions
        ? ' Pour une fonction : 2xy + 3, x^2, e^(2x), sin(x), sqrt(x)… (l’aperçu « Lu » montre ce qui a été compris).'
        : ''}
    </p>
  );
}
