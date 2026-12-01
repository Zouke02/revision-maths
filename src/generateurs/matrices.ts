// Générateurs aléatoires du chapitre « Matrices et systèmes linéaires ».
// Les valeurs sont choisies pour que les calculs se fassent à la main (petits entiers, déterminants simples).
import type { Question } from '../content/schema.ts';
import { F, Fraction, ONE, ZERO } from '../lib/fraction.ts';
import * as m from '../lib/matrice.ts';
import type { Matrice } from '../lib/matrice.ts';
import { creerRng, type Rng } from '../lib/rng.ts';
import { texCombinaison, texDet, texMatrice as texM, texSysteme, tp } from '../lib/tex.ts';
import type { ExerciceGenere, Generateur } from './types.ts';

const CH = 'matrices-systemes';
const XYZ = ['x', 'y', 'z'];

// ---------- Outils ----------

function tirer(rng: Rng, n: number, p: number, min: number, max: number): Matrice {
  return Array.from({ length: n }, () => Array.from({ length: p }, () => F(rng.int(min, max))));
}

function maxAbs(A: Matrice): number {
  return Math.max(...A.flat().map((x) => Math.abs(x.toNumber())));
}

const bloc = (tex: string) => `\n$$\n${tex}\n$$\n`;

/** "2 - 3 + 4" à partir des valeurs [2, -3, 4]. */
function chaineSomme(vals: Fraction[]): string {
  return vals
    .map((v, i) => (i === 0 ? v.toTex() : v.sign() < 0 ? ` - ${v.abs().toTex()}` : ` + ${v.toTex()}`))
    .join('');
}

function produitTex(...facteurs: Fraction[]): string {
  return facteurs.map(tp).join(' \\times ');
}

const repMatrice = (A: Matrice): Question['reponse'] => ({ type: 'matrice', valeurs: m.versTexte(A) });
const repNombre = (x: Fraction): Question['reponse'] => ({ type: 'numerique', valeur: x.toString() });
const repVecteur = (X: Matrice, noms: string[]): Question['reponse'] => ({
  type: 'vecteur',
  noms,
  valeurs: X.map((l) => l[0].toString()),
});

/** Formule de vérification (utilisée par les tests, comme pour le contenu JSON). */
function verif(donnees: Record<string, Matrice>, expr: string): Question['verif'] {
  return {
    type: 'matrices',
    donnees: Object.fromEntries(Object.entries(donnees).map(([k, v]) => [k, m.versTexte(v)])),
    expr,
  };
}

/** Coefficient devant une lettre : 1 → "", -1 → "-", 3 → "3". */
function coefLettre(k: Fraction): string {
  if (k.eq(ONE)) return '';
  if (k.eq(F(-1))) return '-';
  return k.toTex();
}

/** Détail du calcul de chaque coefficient d'un produit AB. */
function detailProduit(A: Matrice, B: Matrice): string {
  const [n, p] = m.dims(A);
  const q = m.dims(B)[1];
  const C = m.produit(A, B);
  const lignes: string[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < q; j++) {
      const paires = Array.from({ length: p }, (_, k) => produitTex(A[i][k], B[k][j]));
      const vals = Array.from({ length: p }, (_, k) => A[i][k].mul(B[k][j]));
      const indice = n === 1 || q === 1 ? `${n === 1 ? j + 1 : i + 1}` : `${i + 1}${j + 1}`;
      lignes.push(`c_{${indice}} &= ${paires.join(' + ')} = ${chaineSomme(vals)} = ${C[i][j].toTex()}`);
    }
  return bloc(`\\begin{aligned} ${lignes.join(' \\\\ ')} \\end{aligned}`);
}

/** Règle de Sarrus détaillée (notation du cours). `gauche` : ce qui est écrit à gauche du premier « = ». */
function detailSarrus(A: Matrice, gauche = '|A|'): string {
  const a = (i: number, j: number) => A[i - 1][j - 1];
  const plus = [
    [a(1, 1), a(2, 2), a(3, 3)],
    [a(2, 1), a(3, 2), a(1, 3)],
    [a(3, 1), a(1, 2), a(2, 3)],
  ];
  const moins = [
    [a(3, 1), a(2, 2), a(1, 3)],
    [a(1, 1), a(3, 2), a(2, 3)],
    [a(2, 1), a(1, 2), a(3, 3)],
  ];
  const val = (t: Fraction[]) => t[0].mul(t[1]).mul(t[2]);
  const vp = plus.map(val);
  const vm = moins.map(val);
  const det = m.determinant(A);
  const l1 = plus.map((t) => produitTex(...t)).join(' + ');
  const l2 = moins.map((t) => produitTex(...t)).join(' - ');
  const l3 = chaineSomme([...vp, ...vm.map((x) => x.neg())]);
  return bloc(
    `\\begin{aligned} ${gauche} &= ${l1} \\\\ &\\quad - ${l2} \\\\ &= ${l3} \\\\ &= ${det.toTex()} \\end{aligned}`,
  );
}

/** Développement suivant la première ligne, comme dans l'exemple manuscrit du cours. */
function detailDeveloppement(A: Matrice): string {
  const mins = [0, 1, 2].map((j) => m.sousMatrice(A, 0, j));
  const signe = ['', '-', '+'];
  const l1 = [0, 1, 2].map((j) => `${j === 0 ? '' : ` ${signe[j]} `}${tp(A[0][j])} \\times ${texDet(mins[j])}`).join('');
  const l2 = [0, 1, 2]
    .map((j) => {
      const M2 = mins[j];
      return `${j === 0 ? '' : ` ${signe[j]} `}${tp(A[0][j])} \\times (${produitTex(M2[0][0], M2[1][1])} - ${produitTex(M2[0][1], M2[1][0])})`;
    })
    .join('');
  const l3 = [0, 1, 2].map((j) => `${j === 0 ? '' : ` ${signe[j]} `}${tp(A[0][j])} \\times ${tp(m.determinant(mins[j]))}`).join('');
  return bloc(
    `\\begin{aligned} |A| &= ${l1} \\\\ &= ${l2} \\\\ &= ${l3} \\\\ &= ${m.determinant(A).toTex()} \\end{aligned}`,
  );
}

/** Δij = (−1)^(i+j) |Mij| détaillé pour une matrice 3×3. */
function detailCofacteurs(A: Matrice): string {
  const lignes: string[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const S = m.sousMatrice(A, i, j);
      const plus = (i + j) % 2 === 0;
      const calc = `${produitTex(S[0][0], S[1][1])} - ${produitTex(S[0][1], S[1][0])}`;
      lignes.push(
        `\\Delta_{${i + 1}${j + 1}} &= ${plus ? '+' : '-'}${texDet(S)} = ${plus ? '' : '-'}(${calc}) = ${m.cofacteur(A, i, j).toTex()}`,
      );
    }
  return bloc(`\\begin{aligned} ${lignes.join(' \\\\ ')} \\end{aligned}`);
}

// ---------- 1. Combinaison αA + βB ----------

const combinaison: Generateur = {
  id: 'mat-combinaison',
  chapitre: CH,
  titre: 'Somme et multiplication par un nombre',
  niveau: 1,
  description: 'Calculer une expression du type 2A − B.',
  generer(graine) {
    const rng = creerRng(graine);
    const [n, p] = rng.pick([[2, 2], [2, 3], [3, 2], [3, 3]] as const);
    const A = tirer(rng, n, p, -5, 6);
    const B = tirer(rng, n, p, -5, 6);
    const a = F(rng.pick([2, 3, -2, 4, -1]));
    const b = F(rng.pick([1, -1, 2, -3, 3]));
    const aA = m.scalaire(a, A);
    const bB = m.scalaire(b, B);
    const R = m.somme(aA, bB);
    const expr = `${coefLettre(a)}A ${b.sign() < 0 ? '-' : '+'} ${coefLettre(b.abs())}B`;
    const nomBB = `${b.sign() < 0 ? '-' : ''}${coefLettre(b.abs())}B`;
    return {
      titre: `Calculer $${expr}$`,
      enonce: `Soient $A = ${texM(A)}$ et $B = ${texM(B)}$.\n\nCalculer $${expr}$.`,
      questions: [{ id: 'q1', reponse: repMatrice(R), verif: verif({ A, B }, `(${a.toString()})*A + (${b.toString()})*B`) }],
      indices: [
        `Commence par $${coefLettre(a) || '1'}A$ : on multiplie **chaque** coefficient de $A$ par $${a.toTex()}$.`,
        `Puis on additionne les coefficients **situés à la même place** dans les deux matrices.`,
        `Le résultat a la même taille que $A$ et $B$ : ${n} lignes et ${p} colonnes.`,
      ],
      corrige: [
        `**Étape 1 — multiplier par les nombres.** Chaque coefficient est multiplié :`,
        bloc(`${coefLettre(a) || ''}A = ${texM(aA)} \\qquad ${nomBB} = ${texM(bB)}`),
        `**Étape 2 — additionner place par place.** Par exemple, en haut à gauche : $${aA[0][0].toTex()} ${bB[0][0].sign() < 0 ? '-' : '+'} ${bB[0][0].abs().toTex()} = ${R[0][0].toTex()}$.`,
        bloc(`${expr} = ${texM(R)}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 2. Transposée ----------

const transposee: Generateur = {
  id: 'mat-transposee',
  chapitre: CH,
  titre: 'Transposée et produit ᵗA·A',
  niveau: 1,
  description: 'Écrire la transposée, puis calculer un produit avec elle.',
  generer(graine) {
    const rng = creerRng(graine);
    const [n, p] = rng.pick([[2, 3], [3, 2]] as const);
    const A = tirer(rng, n, p, -3, 4);
    const T = m.transposee(A);
    const P = m.produit(T, A);
    const tA = '{}^tA';
    return {
      titre: 'Transposée d’une matrice',
      enonce: `Soit $A = ${texM(A)}$.`,
      questions: [
        { id: 'a', enonce: `a) Écrire la transposée $${tA}$.`, reponse: repMatrice(T), verif: verif({ A }, 't(A)') },
        { id: 'b', enonce: `b) Calculer le produit $${tA}\\,A$.`, reponse: repMatrice(P), verif: verif({ A }, 't(A)*A') },
      ],
      indices: [
        `Transposer, c’est échanger lignes et colonnes : la 1re **ligne** de $A$ devient la 1re **colonne** de $${tA}$.`,
        `$${tA}$ a ${p} lignes et ${n} colonnes, donc $${tA}\\,A$ est de taille ${p}×${p}.`,
        `Pour le produit : coefficient (ligne $i$, colonne $j$) = ligne $i$ de $${tA}$ « multipliée » par la colonne $j$ de $A$.`,
      ],
      corrige: [
        `**a)** Les lignes de $A$ deviennent les colonnes :`,
        bloc(`${tA} = ${texM(T)}`),
        `**b)** $${tA}$ est de taille ${p}×${n} et $A$ de taille ${n}×${p} : le produit existe et il est de taille ${p}×${p}. On note $c_{ij}$ ses coefficients :`,
        detailProduit(T, A),
        bloc(`${tA}\\,A = ${texM(P)}`),
        `Remarque : on obtient une matrice **symétrique** ($^t(${tA}\\,A) = ${tA}\\,A$), c’est toujours le cas.`,
      ].join('\n\n'),
    };
  },
};

// ---------- 3. Produit ----------

const produitGen: Generateur = {
  id: 'mat-produit',
  chapitre: CH,
  titre: 'Produit de deux matrices',
  niveau: 1,
  description: 'Calculer AB, coefficient par coefficient.',
  generer(graine) {
    const rng = creerRng(graine);
    const [n, p, q] = rng.pick([[2, 2, 2], [2, 3, 2], [3, 2, 3], [3, 3, 1], [2, 3, 3], [1, 2, 2], [3, 3, 3]] as const);
    const A = tirer(rng, n, p, -3, 4);
    const B = tirer(rng, p, q, -3, 4);
    const C = m.produit(A, B);
    return {
      titre: `Produit d’une matrice ${n}×${p} par une matrice ${p}×${q}`,
      enonce: `Soient $A = ${texM(A)}$ et $B = ${texM(B)}$.\n\nCalculer le produit $AB$.`,
      questions: [{ id: 'q1', reponse: repMatrice(C), verif: verif({ A, B }, 'A*B') }],
      indices: [
        `$AB$ existe car $A$ a ${p} colonnes et $B$ a ${p} lignes. Le résultat a ${n} ligne(s) et ${q} colonne(s).`,
        'Coefficient (ligne $i$, colonne $j$) : on multiplie la ligne $i$ de $A$ par la colonne $j$ de $B$, terme à terme, puis on additionne.',
        `Pour le coefficient en haut à gauche : $${Array.from({ length: p }, (_, k) => produitTex(A[0][k], B[k][0])).join(' + ')}$.`,
      ],
      corrige: [
        `**Taille.** $A$ est ${n}×${p}, $B$ est ${p}×${q} : le nombre de colonnes de $A$ est égal au nombre de lignes de $B$, donc $AB$ existe et il est de taille ${n}×${q}.`,
        `**Calcul.** On note $c_{ij}$ le coefficient de la ligne $i$, colonne $j$ : $c_{ij} = a_{i1}b_{1j} + \\dots + a_{i${p}}b_{${p}j}$.`,
        detailProduit(A, B),
        bloc(`AB = ${texM(C)}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 4. Déterminant 2×2 ----------

const det2: Generateur = {
  id: 'mat-det-2x2',
  chapitre: CH,
  titre: 'Déterminant 2×2',
  niveau: 1,
  description: 'Appliquer |A| = ad − bc.',
  generer(graine) {
    const rng = creerRng(graine);
    const A = tirer(rng, 2, 2, -6, 7);
    const d = m.determinant(A);
    const [[a, b], [c, dd]] = A;
    return {
      titre: 'Déterminant d’une matrice 2×2',
      enonce: `Calculer le déterminant de $A = ${texM(A)}$.`,
      questions: [{ id: 'q1', reponse: repNombre(d), verif: verif({ A }, 'det(A)') }],
      indices: [
        'Pour $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ : $|A| = ad - bc$ (diagonale principale moins l’autre diagonale).',
        `Ici $a = ${a.toTex()}$, $b = ${b.toTex()}$, $c = ${c.toTex()}$, $d = ${dd.toTex()}$. Attention aux signes moins !`,
      ],
      corrige: [
        '$|A| = ad - bc$ : on multiplie les coefficients de la diagonale principale, puis on retire le produit de l’autre diagonale.',
        bloc(`|A| = ${produitTex(a, dd)} - ${produitTex(b, c)} = ${tp(a.mul(dd))} - ${tp(b.mul(c))} = ${d.toTex()}`),
        d.isZero()
          ? 'Le déterminant est nul : $A$ n’est **pas** inversible (ses colonnes sont colinéaires).'
          : 'Le déterminant n’est pas nul : $A$ est inversible.',
      ].join('\n\n'),
    };
  },
};

// ---------- 5. Déterminant 3×3 ----------

const det3: Generateur = {
  id: 'mat-det-3x3',
  chapitre: CH,
  titre: 'Déterminant 3×3',
  niveau: 2,
  description: 'Développer suivant une ligne (ou règle de Sarrus).',
  generer(graine) {
    const rng = creerRng(graine);
    const A = tirer(rng, 3, 3, -3, 4);
    const d = m.determinant(A);
    return {
      titre: 'Déterminant d’une matrice 3×3',
      enonce: `Calculer le déterminant de $A = ${texM(A)}$.`,
      questions: [{ id: 'q1', reponse: repNombre(d), verif: verif({ A }, 'det(A)') }],
      indices: [
        'Développe suivant la 1re ligne : $|A| = a_{11}\\Delta_{11} + a_{12}\\Delta_{12} + a_{13}\\Delta_{13}$.',
        'Signes des cofacteurs : $\\begin{pmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{pmatrix}$. Donc $|A| = a_{11}|M_{11}| - a_{12}|M_{12}| + a_{13}|M_{13}|$.',
        '$|M_{1j}|$ : on barre la ligne 1 et la colonne $j$, il reste un déterminant 2×2.',
      ],
      corrige: [
        '**Méthode : développement suivant la 1re ligne** (comme dans l’exemple du cours).',
        detailDeveloppement(A),
        '**Vérification par la règle de Sarrus :**',
        detailSarrus(A),
        `Donc $|A| = ${d.toTex()}$.`,
      ].join('\n\n'),
    };
  },
};

// ---------- 6. Inverse 2×2 ----------

const inv2: Generateur = {
  id: 'mat-inverse-2x2',
  chapitre: CH,
  titre: 'Inverse d’une matrice 2×2',
  niveau: 1,
  description: 'Calculer |A| puis A⁻¹ = (1/|A|)·(d −b ; −c a).',
  generer(graine) {
    const rng = creerRng(graine);
    let A: Matrice;
    do A = tirer(rng, 2, 2, -5, 6);
    while (![1, 2, 3, 4].includes(Math.abs(m.determinant(A).toNumber())));
    const d = m.determinant(A);
    const [[a, b], [c, dd]] = A;
    const adj = [[dd, b.neg()], [c.neg(), a]];
    const I = m.inverse(A);
    return {
      titre: 'Inverse d’une matrice 2×2',
      enonce: `Soit $A = ${texM(A)}$.`,
      questions: [
        { id: 'a', enonce: 'a) Calculer $|A|$.', reponse: repNombre(d), verif: verif({ A }, 'det(A)') },
        { id: 'b', enonce: 'b) En déduire $A^{-1}$ (on peut écrire des fractions, par ex. 3/2).', reponse: repMatrice(I), verif: verif({ A }, 'inv(A)') },
      ],
      indices: [
        '$|A| = ad - bc$. Si $|A| \\neq 0$, la matrice est inversible.',
        'Formule du cours : $A^{-1} = \\dfrac{1}{|A|}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$ : on **échange** $a$ et $d$, on **change le signe** de $b$ et $c$.',
      ],
      corrige: [
        `**a)** $|A| = ${produitTex(a, dd)} - ${produitTex(b, c)} = ${d.toTex()} \\neq 0$, donc $A$ est inversible.`,
        `**b)** On échange $a$ et $d$, on change le signe de $b$ et $c$, puis on divise par $|A| = ${d.toTex()}$ :`,
        bloc(`A^{-1} = \\frac{1}{${d.toTex()}} ${texM(adj)} = ${texM(I)}`),
        `**Vérification :** $A \\times A^{-1} = ${texM(m.produit(A, I))} = I$. ✔`,
      ].join('\n\n'),
    };
  },
};

// ---------- 7. Inverse 3×3 ----------

const inv3: Generateur = {
  id: 'mat-inverse-3x3',
  chapitre: CH,
  titre: 'Inverse d’une matrice 3×3',
  niveau: 3,
  description: 'Déterminant, matrice des cofacteurs, transposée : A⁻¹ = (1/|A|)·ᵗΔ.',
  generer(graine) {
    const rng = creerRng(graine);
    let A: Matrice;
    for (;;) {
      A = tirer(rng, 3, 3, -2, 3);
      const d = Math.abs(m.determinant(A).toNumber());
      if ((d === 1 || d === 2) && maxAbs(m.comatrice(A)) <= 7) break;
    }
    const d = m.determinant(A);
    const Delta = m.comatrice(A);
    const I = m.inverse(A);
    return {
      titre: 'Inverse d’une matrice 3×3',
      enonce: `Soit $A = ${texM(A)}$.`,
      questions: [
        { id: 'a', enonce: 'a) Calculer $|A|$. La matrice est-elle inversible ?', reponse: repNombre(d), verif: verif({ A }, 'det(A)') },
        { id: 'b', enonce: 'b) Calculer $A^{-1}$.', reponse: repMatrice(I), verif: verif({ A }, 'inv(A)') },
      ],
      indices: [
        'Calcule $|A|$ (Sarrus ou développement). S’il n’est pas nul, $A$ est inversible.',
        'Cofacteur : $\\Delta_{ij} = (-1)^{i+j}|M_{ij}|$, où $|M_{ij}|$ est le déterminant 2×2 obtenu en barrant la ligne $i$ et la colonne $j$.',
        'Formule du cours : $A^{-1} = \\dfrac{1}{|A|}\\,{}^t\\Delta$. N’oublie pas de **transposer** la matrice des cofacteurs.',
      ],
      corrige: [
        '**a) Déterminant** (règle de Sarrus) :',
        detailSarrus(A),
        `$|A| = ${d.toTex()} \\neq 0$, donc $A$ est inversible.`,
        '**b) Matrice des cofacteurs.** Signes : $\\begin{pmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{pmatrix}$.',
        detailCofacteurs(A),
        bloc(`\\Delta = ${texM(Delta)} \\qquad {}^t\\Delta = ${texM(m.transposee(Delta))}`),
        `**Inverse :** on divise $\\,{}^t\\Delta$ par $|A| = ${d.toTex()}$ :`,
        bloc(`A^{-1} = \\frac{1}{${d.toTex()}}\\,{}^t\\Delta = ${texM(I)}`),
        '**Vérification :** on peut contrôler que $A \\times A^{-1} = I$.',
      ].join('\n\n'),
    };
  },
};

// ---------- 8 & 9. Systèmes par Cramer ----------

/** Corrigé détaillé de la méthode de Cramer pour un système 2×2 ou 3×3 de déterminant non nul. */
export function corrigeCramer(A: Matrice, B: Matrice): string {
  const n = A.length;
  const r = m.resoudre(A, B);
  if (r.type !== 'unique') throw new Error('corrigeCramer : le système n’a pas de solution unique');
  const X = r.x;
  const vars = XYZ.slice(0, n);
  const d = m.determinant(A);
  const Ds = vars.map((_, j) => m.remplacerColonne(A, j, B));
  const detail = (M2: Matrice, nom: string) =>
    n === 2
      ? bloc(`${nom} = ${texDet(M2)} = ${produitTex(M2[0][0], M2[1][1])} - ${produitTex(M2[0][1], M2[1][0])} = ${m.determinant(M2).toTex()}`)
      : `$${nom} = ${texDet(M2)}$ :` + detailSarrus(M2, nom);
  const texX = `\\begin{pmatrix} ${vars.join(' \\\\ ')} \\end{pmatrix}`;
  const lignesCorrige = [
    `**Forme matricielle.** Le système s’écrit $AX = B$ avec $A = ${texM(A)}$, $X = ${texX}$ et $B = ${texM(B)}$.`,
    `**1. Déterminant de $A$.**`,
    n === 2
      ? bloc(`|A| = ${produitTex(A[0][0], A[1][1])} - ${produitTex(A[0][1], A[1][0])} = ${d.toTex()}`)
      : detailSarrus(A),
    `$|A| = ${d.toTex()} \\neq 0$ : c’est un **système de Cramer**, il a une solution unique.`,
    `**2. Déterminants $\\Delta ${vars.join('$, $\\Delta ')}$** : on remplace une colonne de $A$ par le second membre $B$.`,
    ...vars.map((v, j) => detail(Ds[j], `\\Delta ${v}`)),
    `**3. Solution** : on divise chaque $\\Delta$ par $|A|$.`,
    bloc(
      vars
        .map((v, j) => `${v} = \\frac{\\Delta ${v}}{|A|} = \\frac{${m.determinant(Ds[j]).toTex()}}{${d.toTex()}} = ${X[j][0].toTex()}`)
        .join(' \\qquad '),
    ),
    `**Vérification** dans la 1re équation : $${texCombinaison(A[0], X.map((l) => `(${l[0].toTex()})`))} = ${B[0][0].toTex()}$. ✔`,
  ];
  return lignesCorrige.join('\n\n');
}

function cramer(n: 2 | 3, graine: number): ExerciceGenere {
  const rng = creerRng(graine);
  let A: Matrice;
  for (;;) {
    A = tirer(rng, n, n, n === 2 ? -5 : -3, n === 2 ? 6 : 3);
    const d = Math.abs(m.determinant(A).toNumber());
    if (d >= 1 && d <= (n === 2 ? 15 : 20)) break;
  }
  const X: Matrice = Array.from({ length: n }, () => [F(rng.int(-5, 5))]);
  const B = m.produit(A, X);
  const vars = XYZ.slice(0, n);
  const d = m.determinant(A);
  return {
    titre: `Système ${n}×${n} par la méthode de Cramer`,
    enonce: `Résoudre par la méthode de Cramer :${bloc(texSysteme(A, B, vars))}`,
    questions: [
      { id: 'a', enonce: 'a) Calculer $\\det(A)$, le déterminant de la matrice du système.', reponse: repNombre(d), verif: verif({ A }, 'det(A)') },
      { id: 'b', enonce: `b) Donner la solution $(${vars.join(' ; ')})$.`, reponse: repVecteur(X, vars), verif: verif({ A, B }, 'solve(A, B)') },
    ],
    indices: [
      'Écris le système sous la forme $AX = B$ : $A$ contient les coefficients, $B$ les seconds membres.',
      `Si $\\det(A) \\neq 0$ : ${vars.map((v) => `$${v} = \\dfrac{\\Delta ${v}}{\\det(A)}$`).join(', ')}.`,
      `$\\Delta ${vars[0]}$ = déterminant de $A$ où l’on a remplacé la **1re colonne** par $B$ (la 2e colonne pour $\\Delta ${vars[1]}$, etc.).`,
    ],
    corrige: corrigeCramer(A, B),
  };
}

const cramer2: Generateur = {
  id: 'sys-cramer-2x2',
  chapitre: CH,
  titre: 'Système 2×2 par Cramer',
  niveau: 1,
  description: 'Deux équations, deux inconnues : x = Δx/|A|, y = Δy/|A|.',
  generer: (g) => cramer(2, g),
};

const cramer3: Generateur = {
  id: 'sys-cramer-3x3',
  chapitre: CH,
  titre: 'Système 3×3 par Cramer',
  niveau: 2,
  description: 'Trois équations, trois inconnues, avec la règle de Sarrus.',
  generer: (g) => cramer(3, g),
};

// ---------- 10. Pivot de Gauss ----------

function texAugmentee(A: Matrice, B: Matrice): string {
  const corps = A.map((l, i) => [...l.map((x) => x.toTex()), B[i][0].toTex()].join(' & ')).join(' \\\\ ');
  return `\\left(\\begin{array}{ccc|c} ${corps} \\end{array}\\right)`;
}

/** Une ligne de la remontée : « 2y + 3 × (−1) = 7 ⇒ 2y = 10 ⇒ y = 5 ». */
function ligneRemontee(coef: Fraction, nom: string, connus: [Fraction, Fraction][], c: Fraction, sol: Fraction): string {
  const termes = connus.filter(([a]) => !a.isZero());
  const somme = termes.reduce((s, [a, v]) => s.add(a.mul(v)), ZERO);
  const inconnue = `${coefLettre(coef)}${nom}`;
  let s = `${inconnue}${termes.map(([a, v]) => ` + ${produitTex(a, v)}`).join('')} = ${c.toTex()}`;
  if (termes.length) s += ` \\;\\Rightarrow\\; ${inconnue} = ${c.sub(somme).toTex()}`;
  if (!coef.eq(ONE)) s += ` \\;\\Rightarrow\\; ${nom} = ${sol.toTex()}`;
  return s;
}

function texOperation(cible: number, k: Fraction, source: number): string {
  if (k.isZero()) return `L_${cible}\\ \\text{inchangée}`;
  const signe = k.sign() < 0 ? '+' : '-';
  return `L_${cible} \\leftarrow L_${cible} ${signe} ${coefLettre(k.abs())}L_${source}`;
}

const gauss: Generateur = {
  id: 'sys-gauss-3x3',
  chapitre: CH,
  titre: 'Système 3×3 par le pivot de Gauss',
  niveau: 2,
  description: 'Faire apparaître des zéros sous la diagonale, puis remonter.',
  generer(graine) {
    const rng = creerRng(graine);
    let A: Matrice;
    let L: Matrice;
    let U: Matrice;
    for (;;) {
      L = m.M([[1, 0, 0], [rng.int(-3, 3), 1, 0], [rng.int(-3, 3), rng.int(-2, 2), 1]]);
      U = m.M([
        [rng.pick([1, 1, 2, -1]), rng.int(-3, 3), rng.int(-3, 3)],
        [0, rng.pick([1, -1, 2, -2]), rng.int(-3, 3)],
        [0, 0, rng.pick([1, -1, 2, 3, -2])],
      ]);
      A = m.produit(L, U);
      if (maxAbs(A) <= 9 && !L[1][0].isZero() && !(L[2][0].isZero() && L[2][1].isZero())) break;
    }
    const X: Matrice = [[F(rng.int(-4, 4))], [F(rng.int(-4, 4))], [F(rng.int(-4, 4))]];
    const B = m.produit(A, X);
    return {
      titre: 'Système 3×3 par le pivot de Gauss',
      enonce: `Résoudre par la méthode du pivot de Gauss :${bloc(texSysteme(A, B, XYZ))}`,
      questions: [{ id: 'q1', enonce: 'Donner la solution $(x ; y ; z)$.', reponse: repVecteur(X, XYZ), verif: verif({ A, B }, 'solve(A, B)') }],
      indices: [
        'Écris la matrice augmentée $(A\\,|\\,B)$ puis fais apparaître des **zéros sous la diagonale**, colonne par colonne.',
        `1re colonne : le pivot est $${A[0][0].toTex()}$. Utilise $L_2 \\leftarrow L_2 - k\\,L_1$ avec $k = \\dfrac{a_{21}}{a_{11}}$.`,
        'Quand le système est triangulaire, on **remonte** : on trouve $z$ avec la dernière ligne, puis $y$, puis $x$.',
      ],
      corrige: corrigeGauss(A, B),
    };
  },
};

/** Corrigé détaillé du pivot de Gauss (système 3×3, pivots non nuls sans échange de lignes). */
export function corrigeGauss(A: Matrice, B: Matrice): string {
  const r = m.resoudre(A, B);
  if (r.type !== 'unique') throw new Error('corrigeGauss : le système n’a pas de solution unique');
  if (A[0][0].isZero()) throw new Error('corrigeGauss : pivot a11 nul');
  // Étape 1 : zéros dans la 1re colonne.
  const k21 = A[1][0].div(A[0][0]);
  const k31 = A[2][0].div(A[0][0]);
  const A1 = [A[0], A[1].map((x, j) => x.sub(k21.mul(A[0][j]))), A[2].map((x, j) => x.sub(k31.mul(A[0][j])))];
  const B1 = [B[0], [B[1][0].sub(k21.mul(B[0][0]))], [B[2][0].sub(k31.mul(B[0][0]))]];
  if (A1[1][1].isZero()) throw new Error('corrigeGauss : 2e pivot nul');
  // Étape 2 : zéro sous le 2e pivot.
  const k32 = A1[2][1].div(A1[1][1]);
  const A2 = [A1[0], A1[1], A1[2].map((x, j) => x.sub(k32.mul(A1[1][j])))];
  const B2 = [B1[0], B1[1], [B1[2][0].sub(k32.mul(B1[1][0]))]];
  const [x, y, z] = r.x.map((l) => l[0]);
  const remontee = [
    ligneRemontee(A2[2][2], 'z', [], B2[2][0], z),
    ligneRemontee(A2[1][1], 'y', [[A2[1][2], z]], B2[1][0], y),
    ligneRemontee(A2[0][0], 'x', [[A2[0][1], y], [A2[0][2], z]], B2[0][0], x),
  ];
  return [
    '**Matrice augmentée** (coefficients | second membre) :',
    bloc(texAugmentee(A, B)),
    `**Étape 1 — zéros dans la 1re colonne** (pivot $${A[0][0].toTex()}$) : $${texOperation(2, k21, 1)}$ et $${texOperation(3, k31, 1)}$.`,
    bloc(texAugmentee(A1, B1)),
    `**Étape 2 — zéro sous le 2e pivot** ($${A1[1][1].toTex()}$) : $${texOperation(3, k32, 2)}$.`,
    bloc(texAugmentee(A2, B2)),
    '**Étape 3 — on remonte** (de la dernière ligne vers la première) :',
    bloc(`\\begin{aligned} ${remontee.map((l) => `&${l}`).join(' \\\\ ')} \\end{aligned}`),
    bloc(`S = \\{(${x.toTex()} \\,;\\, ${y.toTex()} \\,;\\, ${z.toTex()})\\}`),
  ].join('\n\n');
}

/** Corrigé détaillé du calcul d'un déterminant 3×3 par Sarrus (réutilisable dans le contenu). */
export function corrigeSarrus(A: Matrice, gauche = '|A|'): string {
  return detailSarrus(A, gauche);
}

/** Corrigé détaillé d'un produit de matrices. */
export function corrigeProduit(A: Matrice, B: Matrice): string {
  return detailProduit(A, B);
}

/** Corrigé détaillé de la matrice des cofacteurs (3×3). */
export function corrigeCofacteurs(A: Matrice): string {
  return detailCofacteurs(A);
}

// ---------- 11. Nombre de solutions ----------

const nature: Generateur = {
  id: 'sys-nature',
  chapitre: CH,
  titre: 'Combien de solutions ?',
  niveau: 2,
  description: 'Solution unique, aucune solution ou infinité : regarder det(A) puis les équations.',
  generer(graine) {
    const rng = creerRng(graine);
    const cas = rng.pick(['unique', 'aucune', 'infinie'] as const);
    let R1: Fraction[];
    let R2: Fraction[];
    do {
      R1 = [F(rng.intNonNul(-3, 4)), F(rng.int(-3, 4)), F(rng.int(-3, 4))];
      R2 = [F(rng.int(-3, 4)), F(rng.intNonNul(-3, 4)), F(rng.int(-3, 4))];
    } while (m.rang([R1, R2]) < 2);
    const b1 = F(rng.int(-6, 8));
    const b2 = F(rng.int(-6, 8));
    let alpha = ZERO;
    let beta = ZERO;
    let R3: Fraction[];
    let b3: Fraction;
    if (cas === 'unique') {
      do R3 = [F(rng.int(-3, 4)), F(rng.int(-3, 4)), F(rng.int(-3, 4))];
      while (m.determinant([R1, R2, R3]).isZero() || Math.abs(m.determinant([R1, R2, R3]).toNumber()) > 30);
      b3 = F(rng.int(-6, 8));
    } else {
      do {
        alpha = F(rng.int(-2, 2));
        beta = F(rng.int(-2, 2));
        R3 = R1.map((x, j) => alpha.mul(x).add(beta.mul(R2[j])));
      } while (alpha.isZero() || beta.isZero() || maxAbs([R3]) > 9);
      const ecart = cas === 'aucune' ? F(rng.pick([-3, -2, -1, 1, 2, 3])) : ZERO;
      b3 = alpha.mul(b1).add(beta.mul(b2)).add(ecart);
    }
    const A = [R1, R2, R3];
    const B = [[b1], [b2], [b3]];
    const d = m.determinant(A);
    const combi = alpha.mul(b1).add(beta.mul(b2));
    const nomCombi = `${coefLettre(alpha)}L_1 ${beta.sign() < 0 ? '-' : '+'} ${coefLettre(beta.abs())}L_2`;
    const options = [
      { texte: 'Une solution unique', valeur: 1 },
      { texte: 'Aucune solution', valeur: 0 },
      { texte: 'Une infinité de solutions', valeur: -1 },
    ];
    const bonne = cas === 'unique' ? 0 : cas === 'aucune' ? 1 : 2;
    const corrige = [
      '**1. On calcule le déterminant de la matrice du système** (règle de Sarrus) :',
      detailSarrus(A),
    ];
    if (cas === 'unique') {
      corrige.push(`$|A| = ${d.toTex()} \\neq 0$ : c’est un système de Cramer, il a **une solution unique**.`);
    } else {
      corrige.push(
        '$|A| = 0$ : le système n’a **pas** une solution unique. Il y a deux possibilités : aucune solution, ou une infinité.',
        `**2. On cherche le lien entre les lignes.** Les coefficients de la 3e équation sont ceux de $${nomCombi}$ :`,
        bloc(
          `${coefLettre(alpha) || ''}(${R1.map((x) => x.toTex()).join(',\\ ')}) ${beta.sign() < 0 ? '-' : '+'} ${coefLettre(beta.abs())}(${R2.map((x) => x.toTex()).join(',\\ ')}) = (${R3.map((x) => x.toTex()).join(',\\ ')})`,
        ),
        `**3. On compare les seconds membres :** $${produitTex(alpha, b1)} + ${produitTex(beta, b2)} = ${combi.toTex()}$, et la 3e équation a pour second membre $${b3.toTex()}$.`,
        cas === 'infinie'
          ? `C’est la même valeur : la 3e équation est une conséquence des deux premières, elle n’apporte rien. Il reste 2 équations pour 3 inconnues : **une infinité de solutions** (on paramètre, par exemple avec $z$).`
          : `Les valeurs sont différentes : les équations se contredisent (on obtiendrait $0 = ${b3.sub(combi).toTex()}$). **Aucune solution.**`,
      );
    }
    return {
      titre: 'Nombre de solutions d’un système',
      enonce: `Combien de solutions le système suivant admet-il ?${bloc(texSysteme(A, B, XYZ))}`,
      questions: [{ id: 'q1', reponse: { type: 'choix', options, bonne }, verif: verif({ A, B }, 'nbsol(A, B)') }],
      indices: [
        'Commence par calculer $\\det(A)$. S’il n’est pas nul : solution unique (système de Cramer).',
        'Si $\\det(A) = 0$, cherche si une équation est une combinaison des autres (par ex. $L_3 = \\alpha L_1 + \\beta L_2$).',
        'Si oui, compare les seconds membres : même relation → infinité de solutions ; relation différente → aucune solution.',
      ],
      corrige: corrige.join('\n\n'),
    };
  },
};

export const GENERATEURS_MATRICES: Generateur[] = [
  combinaison,
  transposee,
  produitGen,
  det2,
  det3,
  inv2,
  inv3,
  cramer2,
  cramer3,
  gauss,
  nature,
];
