// Recalcule chaque réponse qui porte un champ « verif » et la compare à la réponse écrite dans le JSON.
import type { Reponse, ValeurMachine, Verif } from '../src/content/schema.ts';
import { evaluer as evaluerAnalyse, lire, type Env } from '../src/lib/analyse.ts';
import { valeurAttendue } from '../src/lib/correction.ts';
import { construireEnvironnement, evaluer, valeurEnTexte, valeursEgales, type Valeur } from '../src/lib/expr.ts';
import { F, Fraction } from '../src/lib/fraction.ts';
import { creerRng } from '../src/lib/rng.ts';
import type { ChapitreLu } from './validation-contenu.ts';

export interface ResultatVerif {
  lieu: string;
  statut: 'ok' | 'erreur' | 'manuelle' | 'absente';
  message?: string;
}

function valeurMachineVersValeur(v: ValeurMachine): Valeur {
  if (Array.isArray(v)) return { k: 'm', v: v.map((l) => l.map((x) => F(x))) };
  return { k: 's', v: F(v) };
}

function reponseVersValeur(r: Reponse): Valeur | null {
  switch (r.type) {
    case 'numerique':
      return r.valeur !== undefined ? { k: 's', v: F(r.valeur) } : null;
    case 'matrice':
      return { k: 'm', v: r.valeurs.map((l) => l.map((x) => F(x))) };
    case 'vecteur':
      return { k: 'm', v: r.valeurs.map((x) => [F(x)]) };
    default:
      return null;
  }
}

function procheAvecTolerance(a: Valeur, b: Valeur, tol: number): boolean {
  const plat = (x: Valeur) => (x.k === 's' ? [x.v] : x.v.flat());
  const pa = plat(a);
  const pb = plat(b);
  return pa.length === pb.length && pa.every((x, i) => Math.abs(x.toNumber() - pb[i].toNumber()) <= tol + 1e-12);
}

function estZero(v: Valeur): boolean {
  return v.k === 's' ? v.v.isZero() : v.v.every((l) => l.every((x) => x.isZero()));
}

/** Vérifie une identité (doit valoir 0) pour 6 tirages aléatoires des paramètres. */
function verifierIdentite(verif: Extract<Verif, { type: 'identite' }>): string | null {
  const rng = creerRng(12345);
  for (let essai = 0; essai < 6; essai++) {
    const params: Record<string, Fraction> = {};
    for (const p of verif.parametres) params[p] = F(rng.int(-7, 7));
    const v = evaluer(verif.expr, construireEnvironnement(verif.donnees, params));
    if (!estZero(v)) {
      return `identité fausse pour ${JSON.stringify(Object.fromEntries(Object.entries(params).map(([k, x]) => [k, x.toString()])))} : ${valeurEnTexte(v)}`;
    }
  }
  return null;
}

// ---------- Vérification « analyse » (calcul numérique) ----------

type Analyse = Extract<Verif, { type: 'analyse' }>;

/** Lie la réponse aux noms R, R1, R2… */
function lierReponse(r: Reponse | null): Env {
  const env: Env = {};
  if (!r) return env;
  if (r.type === 'numerique') env.R = env.R1 = valeurAttendue(r);
  if (r.type === 'vecteur') r.valeurs.forEach((v, i) => (env[`R${i + 1}`] = F(v).toNumber()));
  if (r.type === 'expression') r.attendus.forEach((a, i) => (env[`R${i + 1}`] = lire(a, r.variables)));
  if (env.R1 !== undefined) env.R = env.R1;
  return env;
}

function environnementAnalyse(v: Analyse, r: Reponse | null): Env {
  const env: Env = { ...lierReponse(r) };
  for (const [nom, src] of Object.entries(v.definitions)) env[nom] = lire(src);
  return env;
}

/** Tirages des variables (8 points), ou un seul environnement s'il n'y a pas de variable. */
function tirages(v: Analyse): Record<string, number>[] {
  const noms = Object.keys(v.variables);
  if (!noms.length) return [{}];
  const rng = creerRng(2024);
  return Array.from({ length: 8 }, () =>
    Object.fromEntries(noms.map((n) => {
      const [a, b] = v.variables[n];
      return [n, a + (b - a) * (0.05 + 0.9 * rng.next())];
    })),
  );
}

/** Contrôle les « zeros » ; renvoie un message d'erreur ou null. */
function verifierZeros(v: Analyse, r: Reponse | null): string | null {
  const base = environnementAnalyse(v, r);
  const tol = v.tolerance ?? 1e-6;
  for (const p of tirages(v)) {
    for (const z of v.zeros) {
      const val = evaluerAnalyse(lire(z), { ...base, ...p });
      if (!Number.isFinite(val) || Math.abs(val) > tol)
        return `« ${z} » vaut ${val} au lieu de 0 pour ${JSON.stringify(p)}`;
    }
  }
  return null;
}

function valeurAnalyse(v: Analyse, r: Reponse | null): number {
  return evaluerAnalyse(lire(v.valeur!), environnementAnalyse(v, r));
}

const proches = (a: number, b: number, tol?: number) => Math.abs(a - b) <= (tol ?? 1e-9 * (1 + Math.abs(a)));

/** Valeur numérique d'une option : nombre, fraction ("3/4") ou expression ("pi/2"). */
function nombreDe(v: number | string): number {
  if (typeof v === 'number') return v;
  try {
    return F(v).toNumber();
  } catch {
    return evaluerAnalyse(lire(v));
  }
}

/** Vérifie un choix (QCM ou réponse « choix ») : la valeur calculée doit être celle de la bonne option, et seulement elle. */
function verifierChoixAnalyse(v: Analyse, options: { valeur?: ValeurMachine }[], bonne: number): string | null {
  if (!v.valeur) return verifierZeros(v, null);
  const calc = valeurAnalyse(v, null);
  const vb = options[bonne]?.valeur;
  if (vb === undefined || Array.isArray(vb)) return 'la bonne option doit avoir une « valeur » numérique';
  if (!proches(calc, nombreDe(vb), v.tolerance)) return `calcul = ${calc}, bonne option = ${vb}`;
  const doublon = options.some((o, k) => k !== bonne && o.valeur !== undefined && !Array.isArray(o.valeur) && proches(calc, nombreDe(o.valeur), v.tolerance));
  return doublon ? 'une mauvaise option a la même valeur que la bonne' : verifierZeros(v, null);
}

function verifierReponseAnalyse(v: Analyse, r: Reponse): string | null {
  if (r.type === 'choix') return verifierChoixAnalyse(v, r.options, r.bonne);
  if (v.valeur) {
    if (r.type !== 'numerique') return '« valeur » ne s’utilise qu’avec une réponse numérique ou un choix (sinon : « zeros »)';
    const calc = valeurAnalyse(v, null);
    const attendu = valeurAttendue(r);
    const tol = r.valeur !== undefined && r.tolerance !== undefined ? r.tolerance : v.tolerance;
    if (!proches(calc, attendu, tol)) return `calcul = ${calc}, réponse écrite = ${attendu}`;
  }
  if (!v.valeur && !v.zeros.length) return 'vérification vide (ni « valeur » ni « zeros »)';
  return verifierZeros(v, r);
}

// ---------- Point d'entrée ----------

export function verifierChapitre(ch: ChapitreLu): ResultatVerif[] {
  const res: ResultatVerif[] = [];

  for (const q of ch.qcm) {
    const lieu = `${ch.id}/qcm › ${q.id}`;
    const v = q.verif;
    if (!v) {
      res.push({ lieu, statut: 'absente' });
      continue;
    }
    try {
      if (v.type === 'manuelle') res.push({ lieu, statut: 'manuelle', message: v.note });
      else if (v.type === 'identite') {
        const pb = verifierIdentite(v);
        res.push(pb ? { lieu, statut: 'erreur', message: pb } : { lieu, statut: 'ok' });
      } else if (v.type === 'analyse') {
        const pb = verifierChoixAnalyse(v, q.options, q.options.findIndex((o) => o.correct));
        res.push(pb ? { lieu, statut: 'erreur', message: pb } : { lieu, statut: 'ok' });
      } else {
        const calc = evaluer(v.expr, construireEnvironnement(v.donnees));
        const bonne = q.options.find((o) => o.correct)!;
        if (bonne.valeur === undefined) {
          res.push({ lieu, statut: 'erreur', message: 'la bonne option doit avoir une « valeur » pour être vérifiée' });
          continue;
        }
        if (!valeursEgales(calc, valeurMachineVersValeur(bonne.valeur))) {
          res.push({ lieu, statut: 'erreur', message: `calcul = ${valeurEnTexte(calc)}, bonne option = ${JSON.stringify(bonne.valeur)}` });
          continue;
        }
        const doublon = q.options.find(
          (o) => !o.correct && o.valeur !== undefined && valeursEgales(calc, valeurMachineVersValeur(o.valeur)),
        );
        res.push(doublon ? { lieu, statut: 'erreur', message: 'une mauvaise option a la même valeur que la bonne' } : { lieu, statut: 'ok' });
      }
    } catch (e) {
      res.push({ lieu, statut: 'erreur', message: (e as Error).message });
    }
  }

  for (const ex of ch.exercices) {
    for (const q of ex.questions) {
      const lieu = `${ch.id}/exercices › ${ex.id}.${q.id}`;
      const v = q.verif;
      const r = q.reponse;
      try {
        // Contrôles de forme des réponses.
        if (r.type === 'numerique' && (r.valeur === undefined) === (r.expr === undefined)) {
          res.push({ lieu, statut: 'erreur', message: 'réponse numérique : mettre « valeur » OU « expr » (un seul des deux)' });
          continue;
        }
        if (r.type === 'expression') r.attendus.forEach((a) => lire(a, r.variables));
        if (!v) {
          res.push(r.type === 'redige' ? { lieu, statut: 'absente' } : { lieu, statut: 'erreur', message: 'réponse calculable sans champ « verif »' });
          continue;
        }
        if (v.type === 'manuelle') {
          res.push({ lieu, statut: 'manuelle', message: v.note });
          continue;
        }
        if (v.type === 'identite') {
          const pb = verifierIdentite(v);
          res.push(pb ? { lieu, statut: 'erreur', message: pb } : { lieu, statut: 'ok' });
          continue;
        }
        if (v.type === 'analyse') {
          const pb = verifierReponseAnalyse(v, r);
          res.push(pb ? { lieu, statut: 'erreur', message: pb } : { lieu, statut: 'ok' });
          continue;
        }
        const calc = evaluer(v.expr, construireEnvironnement(v.donnees));
        if (r.type === 'choix') {
          const bonne = r.options[r.bonne];
          if (bonne?.valeur === undefined) {
            res.push({ lieu, statut: 'erreur', message: 'la bonne option doit avoir une « valeur »' });
            continue;
          }
          const ok = valeursEgales(calc, valeurMachineVersValeur(bonne.valeur));
          const doublon = r.options.some(
            (o, k) => k !== r.bonne && o.valeur !== undefined && valeursEgales(calc, valeurMachineVersValeur(o.valeur)),
          );
          res.push(
            ok && !doublon
              ? { lieu, statut: 'ok' }
              : { lieu, statut: 'erreur', message: `calcul = ${valeurEnTexte(calc)} ; bonne option = ${JSON.stringify(bonne.valeur)}${doublon ? ' (doublon)' : ''}` },
          );
          continue;
        }
        const attendu = reponseVersValeur(r);
        if (!attendu) {
          res.push({ lieu, statut: 'erreur', message: 'cette réponse se vérifie avec « analyse », « identite » ou « manuelle »' });
          continue;
        }
        const tol = 'tolerance' in r ? r.tolerance : undefined;
        const ok = tol !== undefined ? procheAvecTolerance(calc, attendu, tol) : valeursEgales(calc, attendu);
        res.push(ok ? { lieu, statut: 'ok' } : { lieu, statut: 'erreur', message: `calcul = ${valeurEnTexte(calc)}, réponse écrite = ${valeurEnTexte(attendu)}` });
      } catch (e) {
        res.push({ lieu, statut: 'erreur', message: (e as Error).message });
      }
    }
  }
  return res;
}
