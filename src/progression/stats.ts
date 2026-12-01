// Statistiques calculées à partir des tentatives enregistrées.
import type { Progression, Tentative } from './store.ts';

export interface Stat {
  nb: number;
  /** Score moyen entre 0 et 1 (null si aucune tentative). */
  taux: number | null;
}

function stat(ts: Tentative[]): Stat {
  if (!ts.length) return { nb: 0, taux: null };
  return { nb: ts.length, taux: ts.reduce((s, t) => s + t.score, 0) / ts.length };
}

export interface StatChapitre extends Stat {
  derniere: number | null;
  parNiveau: Record<1 | 2 | 3, Stat>;
  parType: { qcm: Stat; exercice: Stat };
}

export function statsChapitre(p: Progression, chapitre: string): StatChapitre {
  const ts = p.tentatives.filter((t) => t.chapitre === chapitre);
  return {
    ...stat(ts),
    derniere: ts.length ? Math.max(...ts.map((t) => t.t)) : null,
    parNiveau: {
      1: stat(ts.filter((t) => t.niveau === 1)),
      2: stat(ts.filter((t) => t.niveau === 2)),
      3: stat(ts.filter((t) => t.niveau === 3)),
    },
    parType: { qcm: stat(ts.filter((t) => t.type === 'qcm')), exercice: stat(ts.filter((t) => t.type === 'exercice')) },
  };
}

/** Dernière tentative pour chaque item. */
export function dernieresParCle(p: Progression): Map<string, Tentative> {
  const r = new Map<string, Tentative>();
  for (const t of p.tentatives) {
    const d = r.get(t.cle);
    if (!d || t.t >= d.t) r.set(t.cle, t);
  }
  return r;
}

/** Items dont la dernière tentative n'est pas entièrement juste (mode « mes erreurs »). */
export function erreursEnCours(p: Progression): Tentative[] {
  return [...dernieresParCle(p).values()].filter((t) => t.score < 1).sort((a, b) => b.t - a.t);
}

export interface Session {
  debut: number;
  fin: number;
  nb: number;
  taux: number;
  chapitres: string[];
  modes: string[];
}

/** Regroupe les tentatives en sessions (une pause de plus de 30 min commence une nouvelle session). */
export function sessions(p: Progression, pauseMin = 30): Session[] {
  const ts = [...p.tentatives].sort((a, b) => a.t - b.t);
  const res: Session[] = [];
  let courant: Tentative[] = [];
  const fermer = () => {
    if (!courant.length) return;
    res.push({
      debut: courant[0].t,
      fin: courant[courant.length - 1].t,
      nb: courant.length,
      taux: courant.reduce((s, t) => s + t.score, 0) / courant.length,
      chapitres: [...new Set(courant.map((t) => t.chapitre))],
      modes: [...new Set(courant.map((t) => t.mode))],
    });
    courant = [];
  };
  for (const t of ts) {
    if (courant.length && t.t - courant[courant.length - 1].t > pauseMin * 60_000) fermer();
    courant.push(t);
  }
  fermer();
  return res.reverse();
}

export interface PointFaible {
  chapitre: string;
  niveau: 1 | 2 | 3;
  nb: number;
  taux: number;
}

/** Couples (chapitre, niveau) travaillés au moins 3 fois avec moins de 60 % de réussite. */
export function pointsFaibles(p: Progression): PointFaible[] {
  const groupes = new Map<string, Tentative[]>();
  for (const t of p.tentatives) {
    const k = `${t.chapitre}|${t.niveau}`;
    groupes.set(k, [...(groupes.get(k) ?? []), t]);
  }
  const res: PointFaible[] = [];
  for (const [k, ts] of groupes) {
    const s = stat(ts);
    if (s.nb >= 3 && s.taux !== null && s.taux < 0.6) {
      const [chapitre, niveau] = k.split('|');
      res.push({ chapitre, niveau: Number(niveau) as 1 | 2 | 3, nb: s.nb, taux: s.taux });
    }
  }
  return res.sort((a, b) => a.taux - b.taux);
}

export function pourcent(x: number | null): string {
  return x === null ? '—' : `${Math.round(x * 100)} %`;
}

export function dateCourte(t: number): string {
  return new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
