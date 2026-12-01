// Petit évaluateur d'expressions (scalaires et matrices) en arithmétique exacte.
// Sert à vérifier automatiquement les réponses écrites dans content/*.json.
//
// Exemples : "2*A - B", "A^2 - 5A", "det(A)", "inv(M)", "solve(A, B)", "t(A)*B",
//            "nbsol(A, B)" (1 = solution unique, 0 = aucune, -1 = infinité).

import { F, Fraction, ONE } from './fraction.ts';
import * as m from './matrice.ts';
import type { Matrice } from './matrice.ts';

export type Valeur = { k: 's'; v: Fraction } | { k: 'm'; v: Matrice };
export type Environnement = Record<string, Valeur>;

type Jeton =
  | { t: 'num'; v: string }
  | { t: 'id'; v: string }
  | { t: 'op'; v: string };

function decouper(src: string): Jeton[] {
  const jetons: Jeton[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      jetons.push({ t: 'num', v: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-zα-ωΑ-Ω_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9α-ωΑ-Ω_]/.test(src[j])) j++;
      jetons.push({ t: 'id', v: src.slice(i, j) });
      i = j;
      continue;
    }
    if ('+-*/^(),'.includes(c)) { jetons.push({ t: 'op', v: c }); i++; continue; }
    if (c === '−') { jetons.push({ t: 'op', v: '-' }); i++; continue; }
    throw new Error(`Caractère inattendu « ${c} » dans « ${src} »`);
  }
  return jetons;
}

const S = (v: Fraction): Valeur => ({ k: 's', v });
const Mv = (v: Matrice): Valeur => ({ k: 'm', v });

function scal(x: Valeur, quoi: string): Fraction {
  if (x.k !== 's') throw new Error(`${quoi} : un nombre était attendu`);
  return x.v;
}
function mat(x: Valeur, quoi: string): Matrice {
  if (x.k !== 'm') throw new Error(`${quoi} : une matrice était attendue`);
  return x.v;
}
function entierPositif(x: Valeur, quoi: string): number {
  const f = scal(x, quoi);
  if (!f.isInteger()) throw new Error(`${quoi} : entier attendu`);
  return Number(f.n);
}

function addition(a: Valeur, b: Valeur, signe: 1 | -1): Valeur {
  if (a.k === 's' && b.k === 's') return S(signe === 1 ? a.v.add(b.v) : a.v.sub(b.v));
  if (a.k === 'm' && b.k === 'm') return Mv(signe === 1 ? m.somme(a.v, b.v) : m.difference(a.v, b.v));
  throw new Error('On ne peut pas ajouter un nombre et une matrice');
}

function multiplication(a: Valeur, b: Valeur): Valeur {
  if (a.k === 's' && b.k === 's') return S(a.v.mul(b.v));
  if (a.k === 's' && b.k === 'm') return Mv(m.scalaire(a.v, b.v));
  if (a.k === 'm' && b.k === 's') return Mv(m.scalaire(b.v, a.v));
  return Mv(m.produit(a.v as Matrice, b.v as Matrice));
}

function division(a: Valeur, b: Valeur): Valeur {
  const d = scal(b, 'Division');
  if (a.k === 's') return S(a.v.div(d));
  return Mv(m.scalaire(ONE.div(d), a.v));
}

function puissance(a: Valeur, e: Valeur): Valeur {
  const f = scal(e, 'Exposant');
  if (!f.isInteger()) throw new Error('Exposant non entier');
  const k = Number(f.n);
  return a.k === 's' ? S(a.v.pow(k)) : Mv(m.puissance(a.v, k));
}

const FONCTIONS: Record<string, (args: Valeur[]) => Valeur> = {
  det: ([A]) => S(m.determinant(mat(A, 'det'))),
  inv: ([A]) => (A.k === 's' ? S(ONE.div(A.v)) : Mv(m.inverse(A.v))),
  t: ([A]) => Mv(m.transposee(mat(A, 't'))),
  comatrice: ([A]) => Mv(m.comatrice(mat(A, 'comatrice'))),
  rang: ([A]) => S(F(m.rang(mat(A, 'rang')))),
  id: ([n]) => Mv(m.identite(entierPositif(n, 'id'))),
  mineur: ([A, i, j]) => S(m.mineur(mat(A, 'mineur'), entierPositif(i, 'mineur') - 1, entierPositif(j, 'mineur') - 1)),
  cofacteur: ([A, i, j]) =>
    S(m.cofacteur(mat(A, 'cofacteur'), entierPositif(i, 'cofacteur') - 1, entierPositif(j, 'cofacteur') - 1)),
  coef: ([A, i, j]) => S(mat(A, 'coef')[entierPositif(i, 'coef') - 1][entierPositif(j, 'coef') - 1]),
  solve: ([A, B]) => {
    const r = m.resoudre(mat(A, 'solve'), mat(B, 'solve'));
    if (r.type !== 'unique') throw new Error(`solve : le système n’a pas de solution unique (${r.type})`);
    return Mv(r.x);
  },
  nbsol: ([A, B]) => {
    const r = m.resoudre(mat(A, 'nbsol'), mat(B, 'nbsol'));
    return S(F(r.type === 'unique' ? 1 : r.type === 'aucune' ? 0 : -1));
  },
};

class Analyseur {
  private pos = 0;
  private readonly jetons: Jeton[];
  private readonly env: Environnement;
  private readonly src: string;

  constructor(src: string, env: Environnement) {
    this.src = src;
    this.jetons = decouper(src);
    this.env = env;
  }

  private voir(): Jeton | undefined {
    return this.jetons[this.pos];
  }
  private estOp(v: string): boolean {
    const j = this.voir();
    return j?.t === 'op' && j.v === v;
  }
  private attendre(v: string) {
    if (!this.estOp(v)) throw new Error(`« ${v} » attendu dans « ${this.src} »`);
    this.pos++;
  }

  evaluerTout(): Valeur {
    const v = this.expression();
    if (this.pos < this.jetons.length) throw new Error(`Fin d'expression inattendue dans « ${this.src} »`);
    return v;
  }

  private expression(): Valeur {
    let v = this.terme();
    while (this.estOp('+') || this.estOp('-')) {
      const op = (this.jetons[this.pos++] as { v: string }).v;
      v = addition(v, this.terme(), op === '+' ? 1 : -1);
    }
    return v;
  }

  private terme(): Valeur {
    let v = this.unaire();
    for (;;) {
      if (this.estOp('*')) { this.pos++; v = multiplication(v, this.unaire()); continue; }
      if (this.estOp('/')) { this.pos++; v = division(v, this.unaire()); continue; }
      const j = this.voir();
      // Multiplication implicite : "2A", "3(A+B)", "A B".
      if (j && (j.t === 'num' || j.t === 'id' || (j.t === 'op' && j.v === '('))) {
        v = multiplication(v, this.puissanceExpr());
        continue;
      }
      return v;
    }
  }

  private unaire(): Valeur {
    if (this.estOp('-')) {
      this.pos++;
      const v = this.unaire();
      return v.k === 's' ? S(v.v.neg()) : Mv(m.scalaire(F(-1), v.v));
    }
    if (this.estOp('+')) { this.pos++; return this.unaire(); }
    return this.puissanceExpr();
  }

  private puissanceExpr(): Valeur {
    const base = this.primaire();
    if (this.estOp('^')) {
      this.pos++;
      return puissance(base, this.unaire());
    }
    return base;
  }

  private primaire(): Valeur {
    const j = this.voir();
    if (!j) throw new Error(`Expression incomplète : « ${this.src} »`);
    if (j.t === 'num') { this.pos++; return S(F(j.v)); }
    if (j.t === 'id') {
      this.pos++;
      if (this.estOp('(')) {
        const f = FONCTIONS[j.v];
        if (!f) throw new Error(`Fonction inconnue « ${j.v} »`);
        this.pos++;
        const args: Valeur[] = [];
        if (!this.estOp(')')) {
          args.push(this.expression());
          while (this.estOp(',')) { this.pos++; args.push(this.expression()); }
        }
        this.attendre(')');
        return f(args);
      }
      const v = this.env[j.v];
      if (!v) throw new Error(`Nom inconnu « ${j.v} » dans « ${this.src} »`);
      return v;
    }
    if (j.v === '(') {
      this.pos++;
      const v = this.expression();
      this.attendre(')');
      return v;
    }
    throw new Error(`Symbole inattendu « ${j.v} » dans « ${this.src} »`);
  }
}

export function evaluer(src: string, env: Environnement = {}): Valeur {
  return new Analyseur(src, env).evaluerTout();
}

/** Construit l'environnement à partir des données JSON : nombres, chaînes ("1/2", "a+b") ou tableaux 2D. */
export function construireEnvironnement(
  donnees: Record<string, unknown>,
  parametres: Record<string, Fraction> = {},
): Environnement {
  const env: Environnement = {};
  for (const [nom, f] of Object.entries(parametres)) env[nom] = S(f);
  const lireCoef = (x: unknown): Fraction => {
    if (typeof x === 'number') return F(x);
    if (typeof x === 'string') return scal(evaluer(x, env), `coefficient « ${x} »`);
    throw new Error(`Coefficient invalide : ${JSON.stringify(x)}`);
  };
  for (const [nom, val] of Object.entries(donnees)) {
    if (Array.isArray(val)) {
      const lignes = val.map((l) => (Array.isArray(l) ? l.map(lireCoef) : [lireCoef(l)]));
      env[nom] = Mv(lignes);
    } else {
      env[nom] = S(lireCoef(val));
    }
  }
  return env;
}

export function valeursEgales(a: Valeur, b: Valeur): boolean {
  if (a.k === 's' && b.k === 's') return a.v.eq(b.v);
  if (a.k === 'm' && b.k === 'm') return m.egales(a.v, b.v);
  return false;
}

export function valeurEnTexte(v: Valeur): string {
  return v.k === 's' ? v.v.toString() : JSON.stringify(m.versTexte(v.v));
}
