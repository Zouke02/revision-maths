// Fractions exactes (numérateur / dénominateur en BigInt).
// Toutes les vérifications de calcul du site passent par ici : aucun arrondi.

function pgcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export class Fraction {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint, d: bigint = 1n) {
    if (d === 0n) throw new Error('Division par zéro');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = pgcd(n, d) || 1n;
    this.n = n / g;
    this.d = d / g;
  }

  add(b: Fraction): Fraction {
    return new Fraction(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  sub(b: Fraction): Fraction {
    return new Fraction(this.n * b.d - b.n * this.d, this.d * b.d);
  }
  mul(b: Fraction): Fraction {
    return new Fraction(this.n * b.n, this.d * b.d);
  }
  div(b: Fraction): Fraction {
    if (b.n === 0n) throw new Error('Division par zéro');
    return new Fraction(this.n * b.d, this.d * b.n);
  }
  neg(): Fraction {
    return new Fraction(-this.n, this.d);
  }
  abs(): Fraction {
    return this.n < 0n ? this.neg() : this;
  }
  pow(k: number): Fraction {
    if (!Number.isInteger(k)) throw new Error('Exposant non entier');
    if (k < 0) return ONE.div(this.pow(-k));
    let r: Fraction = ONE;
    for (let i = 0; i < k; i++) r = r.mul(this);
    return r;
  }
  eq(b: Fraction): boolean {
    return this.n === b.n && this.d === b.d;
  }
  cmp(b: Fraction): number {
    const x = this.n * b.d - b.n * this.d;
    return x === 0n ? 0 : x < 0n ? -1 : 1;
  }
  isZero(): boolean {
    return this.n === 0n;
  }
  isInteger(): boolean {
    return this.d === 1n;
  }
  sign(): number {
    return this.n === 0n ? 0 : this.n < 0n ? -1 : 1;
  }
  toNumber(): number {
    return Number(this.n) / Number(this.d);
  }
  /** Écriture texte : "3", "-2", "3/4". */
  toString(): string {
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
  }
  /** Écriture LaTeX : "3", "-\frac{3}{4}". */
  toTex(): string {
    if (this.d === 1n) return this.n.toString();
    const signe = this.n < 0n ? '-' : '';
    const n = this.n < 0n ? -this.n : this.n;
    return `${signe}\\frac{${n}}{${this.d}}`;
  }
}

export const ZERO = new Fraction(0n);
export const ONE = new Fraction(1n);

/** Construit une fraction à partir d'un nombre, d'un BigInt, d'une chaîne ("3/4", "-0.5") ou d'une fraction. */
export function F(x: number | bigint | string | Fraction, d?: number | bigint): Fraction {
  if (x instanceof Fraction) return x;
  if (typeof x === 'bigint') return new Fraction(x, BigInt(d ?? 1));
  if (typeof x === 'number') {
    if (Number.isInteger(x)) return new Fraction(BigInt(x), BigInt(d ?? 1));
    const p = lireNombre(String(x));
    if (!p) throw new Error(`Nombre illisible : ${x}`);
    return d === undefined ? p.valeur : p.valeur.div(F(d));
  }
  const p = lireNombre(x);
  if (!p) throw new Error(`Nombre illisible : "${x}"`);
  return d === undefined ? p.valeur : p.valeur.div(F(d));
}

export interface NombreLu {
  valeur: Fraction;
  /** Nombre de chiffres après la virgule tapés (null si écriture exacte : entier ou fraction). */
  decimales: number | null;
}

const RE_DECIMAL = /^[+-]?(\d+)(?:\.(\d*))?$|^[+-]?\.(\d+)$/;

function decimalVersFraction(s: string): NombreLu | null {
  const m = RE_DECIMAL.exec(s);
  if (!m) return null;
  const negatif = s.startsWith('-');
  const entier = m[1] ?? '0';
  const frac = m[2] ?? m[3] ?? '';
  const n = BigInt(entier + frac) * (negatif ? -1n : 1n);
  const d = 10n ** BigInt(frac.length);
  return { valeur: new Fraction(n, d), decimales: frac.length > 0 ? frac.length : null };
}

/**
 * Lit un nombre tapé par l'utilisateur : "-3", "3/4", "0,75", "1.5", "−2" (signe moins typographique),
 * "-1/2", "3/-4". Renvoie null si l'écriture n'est pas reconnue.
 */
export function lireNombre(brut: string): NombreLu | null {
  const s = brut
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
  if (s === '') return null;
  const parts = s.split('/');
  if (parts.length === 1) return decimalVersFraction(s);
  if (parts.length !== 2) return null;
  const a = decimalVersFraction(parts[0]);
  const b = decimalVersFraction(parts[1]);
  if (!a || !b || b.valeur.isZero()) return null;
  const dec = a.decimales === null && b.decimales === null ? null : Math.max(a.decimales ?? 0, b.decimales ?? 0);
  return { valeur: a.valeur.div(b.valeur), decimales: dec };
}
