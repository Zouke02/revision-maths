// Calcul matriciel exact (coefficients en fractions).
import { F, Fraction, ONE, ZERO } from './fraction.ts';

export type Matrice = Fraction[][];
export type Coef = number | string | Fraction;

export function M(lignes: Coef[][]): Matrice {
  if (lignes.length === 0) throw new Error('Matrice vide');
  const p = lignes[0].length;
  if (lignes.some((l) => l.length !== p)) throw new Error('Lignes de longueurs différentes');
  return lignes.map((l) => l.map((x) => F(x)));
}

/** Vecteur colonne. */
export function V(coefs: Coef[]): Matrice {
  return coefs.map((x) => [F(x)]);
}

export function dims(A: Matrice): [number, number] {
  return [A.length, A[0]?.length ?? 0];
}

export function estCarree(A: Matrice): boolean {
  const [n, p] = dims(A);
  return n === p;
}

export function identite(n: number): Matrice {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
}

export function nulle(n: number, p: number): Matrice {
  return Array.from({ length: n }, () => Array.from({ length: p }, () => ZERO));
}

export function memeTaille(A: Matrice, B: Matrice): boolean {
  const [a, b] = dims(A);
  const [c, d] = dims(B);
  return a === c && b === d;
}

export function somme(A: Matrice, B: Matrice): Matrice {
  if (!memeTaille(A, B)) throw new Error('Somme impossible : tailles différentes');
  return A.map((l, i) => l.map((x, j) => x.add(B[i][j])));
}

export function difference(A: Matrice, B: Matrice): Matrice {
  if (!memeTaille(A, B)) throw new Error('Différence impossible : tailles différentes');
  return A.map((l, i) => l.map((x, j) => x.sub(B[i][j])));
}

export function scalaire(k: Fraction | number, A: Matrice): Matrice {
  const f = F(k);
  return A.map((l) => l.map((x) => f.mul(x)));
}

export function produit(A: Matrice, B: Matrice): Matrice {
  const [n, p] = dims(A);
  const [p2, q] = dims(B);
  if (p !== p2) throw new Error(`Produit impossible : ${n}×${p} fois ${p2}×${q}`);
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: q }, (_, j) => {
      let s = ZERO;
      for (let k = 0; k < p; k++) s = s.add(A[i][k].mul(B[k][j]));
      return s;
    }),
  );
}

export function transposee(A: Matrice): Matrice {
  const [n, p] = dims(A);
  return Array.from({ length: p }, (_, j) => Array.from({ length: n }, (_, i) => A[i][j]));
}

/** Matrice obtenue en supprimant la ligne i et la colonne j (indices à partir de 0). */
export function sousMatrice(A: Matrice, i: number, j: number): Matrice {
  return A.filter((_, r) => r !== i).map((l) => l.filter((_, c) => c !== j));
}

export function determinant(A: Matrice): Fraction {
  if (!estCarree(A)) throw new Error('Déterminant d’une matrice non carrée');
  const n = A.length;
  if (n === 1) return A[0][0];
  if (n === 2) return A[0][0].mul(A[1][1]).sub(A[0][1].mul(A[1][0]));
  // Développement suivant la première ligne.
  let s = ZERO;
  for (let j = 0; j < n; j++) {
    if (A[0][j].isZero()) continue;
    const terme = A[0][j].mul(determinant(sousMatrice(A, 0, j)));
    s = j % 2 === 0 ? s.add(terme) : s.sub(terme);
  }
  return s;
}

/** Mineur |M_ij| (indices à partir de 0). */
export function mineur(A: Matrice, i: number, j: number): Fraction {
  return determinant(sousMatrice(A, i, j));
}

/** Cofacteur Δ_ij = (-1)^(i+j) |M_ij| (indices à partir de 0). */
export function cofacteur(A: Matrice, i: number, j: number): Fraction {
  const m = mineur(A, i, j);
  return (i + j) % 2 === 0 ? m : m.neg();
}

/** Matrice des cofacteurs Δ. */
export function comatrice(A: Matrice): Matrice {
  const n = A.length;
  if (n === 1) return [[ONE]];
  return A.map((l, i) => l.map((_, j) => cofacteur(A, i, j)));
}

export function inverse(A: Matrice): Matrice {
  const d = determinant(A);
  if (d.isZero()) throw new Error('Matrice non inversible (déterminant nul)');
  return scalaire(ONE.div(d), transposee(comatrice(A)));
}

export function puissance(A: Matrice, k: number): Matrice {
  if (!estCarree(A)) throw new Error('Puissance d’une matrice non carrée');
  if (k < 0) return puissance(inverse(A), -k);
  let R = identite(A.length);
  for (let i = 0; i < k; i++) R = produit(R, A);
  return R;
}

export function egales(A: Matrice, B: Matrice): boolean {
  return memeTaille(A, B) && A.every((l, i) => l.every((x, j) => x.eq(B[i][j])));
}

export function estNulle(A: Matrice): boolean {
  return A.every((l) => l.every((x) => x.isZero()));
}

/** Remplace la colonne j de A par le vecteur colonne B (méthode de Cramer). */
export function remplacerColonne(A: Matrice, j: number, B: Matrice): Matrice {
  return A.map((l, i) => l.map((x, c) => (c === j ? B[i][0] : x)));
}

export function rang(A: Matrice): number {
  const R = A.map((l) => [...l]);
  const [n, p] = dims(R);
  let r = 0;
  for (let c = 0; c < p && r < n; c++) {
    let piv = -1;
    for (let i = r; i < n; i++) if (!R[i][c].isZero()) { piv = i; break; }
    if (piv < 0) continue;
    [R[r], R[piv]] = [R[piv], R[r]];
    for (let i = 0; i < n; i++) {
      if (i === r || R[i][c].isZero()) continue;
      const k = R[i][c].div(R[r][c]);
      R[i] = R[i].map((x, cc) => x.sub(k.mul(R[r][cc])));
    }
    r++;
  }
  return r;
}

export type SolutionSysteme =
  | { type: 'unique'; x: Matrice }
  | { type: 'aucune' }
  | { type: 'infinie' };

/** Résout AX = B (A carrée ou non) en comparant les rangs. */
export function resoudre(A: Matrice, B: Matrice): SolutionSysteme {
  const augmentee = A.map((l, i) => [...l, B[i][0]]);
  const rA = rang(A);
  const rAug = rang(augmentee);
  if (rA < rAug) return { type: 'aucune' };
  if (rA < dims(A)[1]) return { type: 'infinie' };
  // Solution unique : Gauss-Jordan.
  const R = augmentee.map((l) => [...l]);
  const p = dims(A)[1];
  for (let c = 0; c < p; c++) {
    let piv = c;
    while (R[piv][c].isZero()) piv++;
    [R[c], R[piv]] = [R[piv], R[c]];
    const k0 = R[c][c];
    R[c] = R[c].map((x) => x.div(k0));
    for (let i = 0; i < R.length; i++) {
      if (i === c || R[i][c].isZero()) continue;
      const k = R[i][c];
      R[i] = R[i].map((x, cc) => x.sub(k.mul(R[c][cc])));
    }
  }
  return { type: 'unique', x: Array.from({ length: p }, (_, i) => [R[i][p]]) };
}

export function versTexte(A: Matrice): string[][] {
  return A.map((l) => l.map((x) => x.toString()));
}
