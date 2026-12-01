import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeEtat, BadgeNiveau, BadgeProvenance } from '../composants/Badges.tsx';
import { Md } from '../composants/Markdown.tsx';
import { CHAPITRES } from '../content/chargement.ts';
import type { Niveau } from '../content/schema.ts';
import { lienItem, NOM_PROVENANCE, resumer, tousLesItems, type Item, type Provenance } from '../items.ts';
import { dernieresParCle } from '../progression/stats.ts';
import { useProgression } from '../progression/store.ts';

type TypeItem = 'qcm' | 'exercice';

function basculer<T>(ens: Set<T>, v: T): Set<T> {
  const r = new Set(ens);
  if (r.has(v)) r.delete(v);
  else r.add(v);
  return r;
}

function titreItem(it: Item): string {
  if (it.kind === 'qcm') return resumer(it.qcm.question);
  if (it.kind === 'exercice') return it.exercice.titre;
  return `${it.generateur.titre} — ${it.generateur.description}`;
}

export function Entrainement() {
  const p = useProgression();
  const naviguer = useNavigate();
  const items = useMemo(() => tousLesItems(), []);
  const [chapitres, setChapitres] = useState<Set<string>>(new Set(CHAPITRES.map((c) => c.id)));
  const [niveaux, setNiveaux] = useState<Set<Niveau>>(new Set([1, 2, 3]));
  const [provenances, setProvenances] = useState<Set<Provenance>>(new Set(['prof', 'genere', 'ajoute']));
  const [types, setTypes] = useState<Set<TypeItem>>(new Set(['qcm', 'exercice']));
  const dernieres = dernieresParCle(p);

  const filtres = items.filter(
    (it) =>
      chapitres.has(it.chapitre.id) &&
      niveaux.has(it.niveau) &&
      provenances.has(it.provenance) &&
      types.has(it.kind === 'qcm' ? 'qcm' : 'exercice'),
  );

  const auHasard = () => {
    if (!filtres.length) return;
    const it = filtres[Math.floor(Math.random() * filtres.length)];
    naviguer(lienItem(it));
  };

  return (
    <>
      <h1>Entraînement</h1>
      <section className="carte filtres">
        <div>
          <strong>Chapitres</strong>
          <div className="filtres-ligne">
            {CHAPITRES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`puce ${chapitres.has(c.id) ? 'actif' : ''}`}
                onClick={() => setChapitres(basculer(chapitres, c.id))}
              >
                {c.meta.titre}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>Niveau</strong>
          <div className="filtres-ligne">
            {([1, 2, 3] as const).map((n) => (
              <button key={n} type="button" className={`puce ${niveaux.has(n) ? 'actif' : ''}`} onClick={() => setNiveaux(basculer(niveaux, n))}>
                Niveau {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>Provenance</strong>
          <div className="filtres-ligne">
            {(['prof', 'genere', 'ajoute'] as const).map((pv) => (
              <button
                key={pv}
                type="button"
                className={`puce ${provenances.has(pv) ? 'actif' : ''}`}
                onClick={() => setProvenances(basculer(provenances, pv))}
              >
                {NOM_PROVENANCE[pv]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>Type</strong>
          <div className="filtres-ligne">
            {(['qcm', 'exercice'] as const).map((t) => (
              <button key={t} type="button" className={`puce ${types.has(t) ? 'actif' : ''}`} onClick={() => setTypes(basculer(types, t))}>
                {t === 'qcm' ? 'QCM' : 'Exercices'}
              </button>
            ))}
          </div>
        </div>
        <div className="barre-actions">
          <button type="button" className="bouton principal" onClick={auHasard} disabled={!filtres.length}>
            🎲 Une question au hasard
          </button>
          <span className="discret">{filtres.length} élément(s) correspondent.</span>
        </div>
      </section>

      <div className="grille-items">
        {filtres.map((it) => (
          <Link key={it.cle} to={lienItem(it)} className="carte item">
            <span className="discret">
              {it.kind === 'qcm' ? 'QCM' : it.kind === 'generateur' ? 'Générateur' : 'Exercice'} · {it.chapitre.meta.titre}
            </span>
            <strong>
              <Md enLigne>{titreItem(it)}</Md>
            </strong>
            <span className="badges">
              <BadgeNiveau niveau={it.niveau} />
              <BadgeProvenance provenance={it.provenance} />
              {it.kind !== 'generateur' ? <BadgeEtat score={dernieres.get(it.cle)?.score} /> : null}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
