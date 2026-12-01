// Aides pour écrire des formules LaTeX (KaTeX) à partir de valeurs exactes.
import { F, Fraction } from './fraction.ts';
import type { Matrice } from './matrice.ts';

export function tf(x: Fraction | number): string {
  return F(x).toTex();
}

/** Nombre entre parenthèses s'il est négatif : (−3). */
export function tp(x: Fraction | number): string {
  const f = F(x);
  return f.sign() < 0 ? `(${f.toTex()})` : f.toTex();
}

export function texMatrice(A: Matrice, delim: 'pmatrix' | 'vmatrix' = 'pmatrix'): string {
  return `\\begin{${delim}} ${A.map((l) => l.map((x) => x.toTex()).join(' & ')).join(' \\\\ ')} \\end{${delim}}`;
}

export function texDet(A: Matrice): string {
  return texMatrice(A, 'vmatrix');
}

/** Terme signé pour une somme : coef 3, "x" → " + 3x" ; coef -1 → " - x" ; premier terme sans "+". */
function terme(coef: Fraction, variable: string, premier: boolean): string {
  if (coef.isZero()) return '';
  const signe = coef.sign() < 0 ? '-' : '+';
  const abs = coef.abs();
  const c = abs.eq(F(1)) && variable ? '' : abs.toTex();
  if (premier) return `${signe === '-' ? '-' : ''}${c}${variable}`;
  return ` ${signe} ${c}${variable}`;
}

/** Combinaison linéaire a1 x + a2 y + ... (coefficients nuls omis). */
export function texCombinaison(coefs: Fraction[], variables: string[]): string {
  let s = '';
  coefs.forEach((c, i) => {
    s += terme(c, variables[i], s === '');
  });
  return s === '' ? '0' : s;
}

/** Système AX = B écrit avec une accolade. */
export function texSysteme(A: Matrice, B: Matrice, variables: string[]): string {
  const lignes = A.map((l, i) => `${texCombinaison(l, variables)} = ${B[i][0].toTex()}`);
  return `\\begin{cases} ${lignes.join(' \\\\ ')} \\end{cases}`;
}

export function texVecteur(X: Matrice): string {
  return texMatrice(X);
}
