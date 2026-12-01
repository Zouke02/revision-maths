// Polynômes à plusieurs variables, coefficients exacts (fractions).
// Utilisés par les générateurs : dérivées partielles, intégrales doubles exactes, gradient, divergence…
import { F, Fraction, ZERO } from './fraction.ts';

type Exposants = Record<string, number>;
type Terme = { e: Exposants; c: Fraction };

function cle(e: Exposants): string {
  return Object.keys(e)
    .filter((v) => e[v] !== 0)
    .sort()
    .map((v) => `${v}${e[v]}`)
    .join('.');
}

export class Polynome {
  readonly termes: ReadonlyMap<string, Terme>;

  constructor(termes: Iterable<Terme> = []) {
    const m = new Map<string, Terme>();
    for (const t of termes) {
      const e = Object.fromEntries(Object.entries(t.e).filter(([, n]) => n !== 0));
      const k = cle(e);
      const c = (m.get(k)?.c ?? ZERO).add(t.c);
      if (c.isZero()) m.delete(k);
      else m.set(k, { e, c });
    }
    this.termes = m;
  }

  static cst(c: Fraction | number): Polynome {
    return new Polynome([{ e: {}, c: F(c) }]);
  }
  static v(nom: string, puissance = 1, coef: Fraction | number = 1): Polynome {
    return new Polynome([{ e: { [nom]: puissance }, c: F(coef) }]);
  }

  private liste(): Terme[] {
    return [...this.termes.values()];
  }

  add(q: Polynome): Polynome {
    return new Polynome([...this.liste(), ...q.liste()]);
  }
  sub(q: Polynome): Polynome {
    return this.add(q.scale(-1));
  }
  scale(k: Fraction | number): Polynome {
    const f = F(k);
    return new Polynome(this.liste().map((t) => ({ e: t.e, c: t.c.mul(f) })));
  }
  mul(q: Polynome): Polynome {
    const res: Terme[] = [];
    for (const a of this.liste())
      for (const b of q.liste()) {
        const e: Exposants = { ...a.e };
        for (const [v, n] of Object.entries(b.e)) e[v] = (e[v] ?? 0) + n;
        res.push({ e, c: a.c.mul(b.c) });
      }
    return new Polynome(res);
  }
  pow(k: number): Polynome {
    let r = Polynome.cst(1);
    for (let i = 0; i < k; i++) r = r.mul(this);
    return r;
  }

  /** Dérivée partielle par rapport à v. */
  derive(v: string): Polynome {
    return new Polynome(
      this.liste()
        .filter((t) => (t.e[v] ?? 0) > 0)
        .map((t) => ({ e: { ...t.e, [v]: t.e[v] - 1 }, c: t.c.mul(F(t.e[v])) })),
    );
  }

  /** Primitive par rapport à v (constante nulle). */
  primitive(v: string): Polynome {
    return new Polynome(
      this.liste().map((t) => {
        const n = (t.e[v] ?? 0) + 1;
        return { e: { ...t.e, [v]: n }, c: t.c.div(F(n)) };
      }),
    );
  }

  /** Remplace la variable v par le polynôme q (ou un nombre). */
  substituer(v: string, q: Polynome | Fraction | number): Polynome {
    const Q = q instanceof Polynome ? q : Polynome.cst(q);
    let res = new Polynome();
    for (const t of this.liste()) {
      const { [v]: n = 0, ...reste } = t.e;
      res = res.add(new Polynome([{ e: reste, c: t.c }]).mul(Q.pow(n)));
    }
    return res;
  }

  /** ∫ de a à b par rapport à v (bornes nombres ou polynômes). */
  integrer(v: string, a: Polynome | Fraction | number, b: Polynome | Fraction | number): Polynome {
    const P = this.primitive(v);
    return P.substituer(v, b).sub(P.substituer(v, a));
  }

  variables(): string[] {
    return [...new Set(this.liste().flatMap((t) => Object.keys(t.e)))].sort();
  }
  estNul(): boolean {
    return this.termes.size === 0;
  }
  /** Valeur si le polynôme est constant. */
  constante(): Fraction {
    if (this.variables().length) throw new Error('Polynôme non constant');
    return this.liste()[0]?.c ?? ZERO;
  }
  valeur(vals: Record<string, Fraction | number>): Fraction {
    let p: Polynome = this;
    for (const [v, x] of Object.entries(vals)) p = p.substituer(v, x);
    return p.constante();
  }
  degre(): number {
    return Math.max(0, ...this.liste().map((t) => Object.values(t.e).reduce((s, n) => s + n, 0)));
  }

  /** Termes triés : degré décroissant, puis ordre des variables. */
  private tries(ordre: string[]): Terme[] {
    const poids = (t: Terme) => ordre.map((v) => t.e[v] ?? 0);
    return this.liste().sort((a, b) => {
      const da = Object.values(a.e).reduce((s, n) => s + n, 0);
      const db = Object.values(b.e).reduce((s, n) => s + n, 0);
      if (da !== db) return db - da;
      const pa = poids(a);
      const pb = poids(b);
      for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) return pb[i] - pa[i];
      return 0;
    });
  }

  /** Les termes séparés (un polynôme par monôme), dans l'ordre d'affichage. */
  monomes(ordre: string[] = ['x', 'y', 'z', 't']): Polynome[] {
    return this.tries(ordre).map((t) => new Polynome([t]));
  }

  toTex(ordre: string[] = ['x', 'y', 'z', 't']): string {
    const ts = this.tries(ordre);
    if (!ts.length) return '0';
    return ts
      .map((t, i) => {
        const vars = ordre
          .concat(Object.keys(t.e).filter((v) => !ordre.includes(v)))
          .filter((v) => t.e[v])
          .map((v) => (t.e[v] === 1 ? v : `${v}^{${t.e[v]}}`))
          .join('');
        const abs = t.c.abs();
        const coef = vars && abs.eq(F(1)) ? '' : abs.toTex();
        const signe = t.c.sign() < 0 ? '-' : '+';
        return i === 0 ? `${signe === '-' ? '-' : ''}${coef}${vars}` : ` ${signe} ${coef}${vars}`;
      })
      .join('');
  }

  /** Écriture « calculatrice » lisible par src/lib/analyse.ts, ex. "2*x^2*y + 3*x - 1/2". */
  toExpr(ordre: string[] = ['x', 'y', 'z', 't']): string {
    const ts = this.tries(ordre);
    if (!ts.length) return '0';
    return ts
      .map((t, i) => {
        const vars = Object.keys(t.e)
          .sort()
          .map((v) => (t.e[v] === 1 ? v : `${v}^${t.e[v]}`));
        const abs = t.c.abs();
        const facteurs = abs.eq(F(1)) && vars.length ? vars : [`(${abs.toString()})`, ...vars];
        const corps = facteurs.join('*').replace(/^\((\d+)\)/, '$1');
        const signe = t.c.sign() < 0 ? '-' : '+';
        return i === 0 ? `${signe === '-' ? '-' : ''}${corps}` : ` ${signe} ${corps}`;
      })
      .join('');
  }
}

/** Raccourci : polynôme à partir d'une liste [coef, {x: 2, y: 1}]. */
export function poly(termes: [number | Fraction | string, Exposants][]): Polynome {
  return new Polynome(termes.map(([c, e]) => ({ c: F(c as number), e })));
}
