// Générateurs du chapitre « Équations différentielles ».
import { F, Fraction, ONE } from '../lib/fraction.ts';
import { Polynome } from '../lib/polynome.ts';
import { creerRng } from '../lib/rng.ts';
import { tp } from '../lib/tex.ts';
import type { ExerciceGenere, Generateur } from './types.ts';

const CH = 'equations-differentielles';
const bloc = (t: string) => `\n$$\n${t}\n$$\n`;

/** Nombre au format « calculatrice » : 3, -2, (1/2). */
const nb = (f: Fraction | number) => {
  const x = F(f);
  return x.isInteger() ? x.toString() : `(${x.toString()})`;
};

/** Somme de termes [coef, facteurTex] → LaTeX (coefficients nuls omis, 1 et −1 simplifiés). */
function texSomme(termes: [Fraction, string][]): string {
  let s = '';
  for (const [c, f] of termes) {
    if (c.isZero()) continue;
    const signe = c.sign() < 0 ? '-' : '+';
    const abs = c.abs();
    const coef = f && abs.eq(ONE) ? '' : abs.toTex();
    s += s === '' ? `${signe === '-' ? '-' : ''}${coef}${f}` : ` ${signe} ${coef}${f}`;
  }
  return s || '0';
}

/** Somme de termes [coef, facteurExpr] → expression « calculatrice ». */
function exprSomme(termes: [Fraction, string][]): string {
  const t = termes.filter(([c]) => !c.isZero()).map(([c, f]) => (f ? `${nb(c)}*${f}` : nb(c)));
  return t.length ? t.join(' + ') : '0';
}

/** Combinaison linéaire à coefficients entiers : lin([[2,'c'],[-1,'d']]) → « 2c - d ». */
const lin = (t: [number, string][]) => texSomme(t.map(([n, f]) => [F(n), f] as [Fraction, string]));

/** « + terme » ou « - terme » à la suite d'une expression (rien si le terme vaut 0). */
const ajoute = (t: string) => (t === '0' ? '' : t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`);

const texExp = (r: Fraction) => (r.isZero() ? '' : r.eq(ONE) ? 'e^{x}' : r.eq(F(-1)) ? 'e^{-x}' : `e^{${r.toTex()}x}`);
const exprExp = (r: Fraction) => (r.isZero() ? '' : `exp(${nb(r)}*x)`);

/** Premier membre « a y'' + b y' + c y » en LaTeX. */
function texPremierMembre(a: number, b: number, c: number, ordre: 1 | 2): string {
  const termes: [Fraction, string][] = ordre === 2 ? [[F(a), "y''"], [F(b), "y'"], [F(c), 'y']] : [[F(a), "y'"], [F(b), 'y']];
  return texSomme(termes);
}

// ---------- 1er ordre avec condition initiale ----------

const ordre1: Generateur = {
  id: 'ed-ordre1',
  chapitre: CH,
  titre: '1er ordre : a y′ + b y = polynôme',
  niveau: 1,
  description: 'Homogène, solution particulière affine, condition initiale.',
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const a = rng.pick([1, 1, 2]);
    const b = rng.intNonNul(-3, 3);
    let c: number, d: number;
    do {
      c = rng.int(-3, 3);
      d = rng.int(-3, 3);
    } while (c === 0 && d === 0);
    const h = Polynome.v('x').scale(b * c).add(Polynome.cst(a * c + b * d));
    const r0 = F(-b, a);
    const y0 = rng.int(-3, 3);
    const K = F(y0 - d);
    const y1Tex = texSomme([[F(c), 'x'], [F(d), '']]);
    const solTex = texSomme([[K, texExp(r0)], [F(c), 'x'], [F(d), '']]);
    const residu = `${a}*D(R, x) + ${nb(b)}*R - (${h.toExpr(['x'])})`;
    return {
      titre: `$${texPremierMembre(a, b, 0, 1)} = ${h.toTex(['x'])}$`,
      enonce: `Résoudre $${texPremierMembre(a, b, 0, 1)} = ${h.toTex(['x'])}$, puis donner la solution telle que $y(0) = ${y0}$.`,
      questions: [
        {
          id: 'a',
          enonce: 'a) Solution particulière, de la forme $y_1 = cx + d$.',
          reponse: { type: 'expression', attendus: [exprSomme([[F(c), 'x'], [F(d), '']])], noms: ['y_1(x)'], variables: ['x'], domaine: {}, constante: false },
          verif: { type: 'analyse', definitions: {}, variables: { x: [-2, 2] }, zeros: [residu] },
        },
        {
          id: 'b',
          enonce: `b) Solution vérifiant $y(0) = ${y0}$.`,
          reponse: {
            type: 'expression',
            attendus: [exprSomme([[K, exprExp(r0) || '1'], [F(c), 'x'], [F(d), '']])],
            noms: ['y(x)'],
            variables: ['x'],
            domaine: { x: [-1, 1] },
            constante: false,
          },
          verif: { type: 'analyse', definitions: {}, variables: { x: [-1, 1] }, zeros: [residu, `at(R, x, 0) - ${nb(y0)}`], tolerance: 1e-6 },
        },
      ],
      indices: [
        `Homogène : $${lin([[a, 'r'], [b, '']])} = 0$, donc $r_0 = ${r0.toTex()}$ et $y_0 = K${texExp(r0)}$.`,
        'Avec $y_1 = cx + d$, $y_1\' = c$ : remplace et identifie le coefficient de $x$ et la constante.',
        `Applique $y(0) = ${y0}$ à la solution **complète** $y = K${texExp(r0)} + y_1$.`,
      ],
      corrige: [
        `**Homogène :** $${lin([[a, 'r'], [b, '']])} = 0$, donc $r_0 = ${r0.toTex()}$ et $y_0 = K${texExp(r0)}$.`,
        `**Particulière :** $y_1 = cx + d$, $y_1' = c$. En remplaçant : $${lin([[a, 'c'], [b, '(cx + d)']])} = ${h.toTex(['x'])}$, soit $${lin([[b, 'c\\,x']])} + (${lin([[a, 'c'], [b, 'd']])}) = ${h.toTex(['x'])}$.`,
        `On identifie : ${b === 1 ? `$c = ${c}$` : `$${lin([[b, 'c']])} = ${b * c}$ donc $c = ${c}$`} ; puis, avec $c = ${c}$ : $${lin([[a * c, ''], [b, 'd']])} = ${a * c + b * d}$ donc $d = ${d}$. Ainsi $y_1 = ${y1Tex}$.`,
        `**Générale :** $y(x) = K${texExp(r0)}${ajoute(y1Tex)}$.`,
        `**Condition :** $y(0) = K${ajoute(lin([[d, '']]))} = ${y0}$, donc $K = ${K.toTex()}$.`,
        bloc(`y(x) = ${solTex}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 2e ordre homogène avec conditions initiales ----------

const OPTIONS_RACINES = [
  { texte: 'Deux racines réelles distinctes ($\\Delta > 0$)', valeur: 1 },
  { texte: 'Une racine double ($\\Delta = 0$)', valeur: 0 },
  { texte: 'Deux racines complexes conjuguées ($\\Delta < 0$)', valeur: -1 },
];

const homogene2: Generateur = {
  id: 'ed-homogene2',
  chapitre: CH,
  titre: '2e ordre homogène avec conditions initiales',
  niveau: 2,
  description: 'Δ > 0, Δ = 0 ou Δ < 0, puis y(0) et y′(0).',
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const cas = rng.pick(['distinct', 'double', 'complexe'] as const);
    const y0 = rng.int(-2, 3);
    const v0 = rng.int(-3, 3);
    let b: number, c: number, solTex: string, solExpr: string, racines: string, forme: string, systeme: string;
    if (cas === 'distinct') {
      let r1: number, r2: number;
      do {
        r1 = rng.int(-3, 2);
        r2 = rng.int(-2, 3);
      } while (r1 >= r2);
      b = -(r1 + r2);
      c = r1 * r2;
      const A = F(v0 - r2 * y0, r1 - r2);
      const B = F(y0).sub(A);
      const R1 = F(r1);
      const R2 = F(r2);
      solTex = texSomme([[A, texExp(R1)], [B, texExp(R2)]]);
      solExpr = exprSomme([[A, exprExp(R1) || '1'], [B, exprExp(R2) || '1']]);
      racines = `$r_1 = ${r1}$ et $r_2 = ${r2}$ ($\\Delta = ${b * b - 4 * c} > 0$)`;
      forme = `y = A${texExp(R1)} + B${texExp(R2)}`;
      systeme = `$y(0) = A + B = ${y0}$ et $y'(0) = ${lin([[r1, 'A'], [r2, 'B']])} = ${v0}$, d'où $A = ${A.toTex()}$ et $B = ${B.toTex()}$.`;
    } else if (cas === 'double') {
      const r = rng.intNonNul(-2, 2);
      b = -2 * r;
      c = r * r;
      const A = F(v0 - r * y0);
      const B = F(y0);
      const R = F(r);
      solTex = `\\left(${texSomme([[A, 'x'], [B, '']])}\\right)${texExp(R)}`;
      solExpr = `(${exprSomme([[A, 'x'], [B, '']])})${exprExp(R) ? '*' + exprExp(R) : ''}`;
      racines = `une racine double $r = ${r}$ ($\\Delta = 0$)`;
      forme = `y = (Ax + B)${texExp(R)}`;
      systeme = `$y(0) = B = ${y0}$ ; $y'(x) = \\big(${lin([[1, 'A'], [r, '(Ax + B)']])}\\big)${texExp(R)}$ donc $y'(0) = ${lin([[1, 'A'], [r, 'B']])} = ${v0}$, d'où $A = ${A.toTex()}$.`;
    } else {
      const alpha = rng.int(-2, 1);
      const beta = rng.int(1, 3);
      b = -2 * alpha;
      c = alpha * alpha + beta * beta;
      const A = F(y0);
      const B = F(v0 - alpha * y0, beta);
      const al = F(alpha);
      const trig = `\\left(${texSomme([[A, `\\cos(${beta === 1 ? '' : beta}x)`], [B, `\\sin(${beta === 1 ? '' : beta}x)`]])}\\right)`;
      solTex = alpha === 0 ? trig.replace(/^\\left\(|\\right\)$/g, '') : `${texExp(al)}${trig}`;
      const trigExpr = exprSomme([[A, `cos(${beta}*x)`], [B, `sin(${beta}*x)`]]);
      solExpr = alpha === 0 ? trigExpr : `${exprExp(al)}*(${trigExpr})`;
      racines = `deux racines complexes $${alpha} \\pm ${beta === 1 ? '' : beta}i$ ($\\Delta = ${b * b - 4 * c} < 0$, $\\alpha = ${alpha}$, $\\beta = ${beta}$)`;
      forme = `y = ${texExp(al)}\\big(A\\cos(${beta === 1 ? '' : beta}x) + B\\sin(${beta === 1 ? '' : beta}x)\\big)`;
      systeme = `$y(0) = A = ${y0}$ ; $y'(0) = \\alpha A + \\beta B = ${alpha === 0 ? '' : `${alpha} \\times ${tp(F(y0))} + `}${beta === 1 ? '' : beta}B = ${v0}$, d'où $B = ${B.toTex()}$.`;
    }
    const eq = `${texPremierMembre(1, b, c, 2)} = 0`;
    const residu = `D(D(R, x), x) + ${nb(b)}*D(R, x) + ${nb(c)}*R`;
    const bonne = cas === 'distinct' ? 0 : cas === 'double' ? 1 : 2;
    return {
      titre: `$${eq}$, $y(0) = ${y0}$, $y'(0) = ${v0}$`,
      enonce: `On considère $${eq}$ avec $y(0) = ${y0}$ et $y'(0) = ${v0}$.`,
      questions: [
        {
          id: 'a',
          enonce: 'a) Quelles sont les racines de l’équation caractéristique ?',
          reponse: { type: 'choix', options: OPTIONS_RACINES, bonne },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `sgn((${nb(b)})^2 - 4*(${nb(c)}))` },
        },
        {
          id: 'b',
          enonce: 'b) Donner la solution vérifiant les conditions initiales.',
          reponse: { type: 'expression', attendus: [solExpr], noms: ['y(x)'], variables: ['x'], domaine: { x: [-1, 1] }, constante: false },
          verif: {
            type: 'analyse',
            definitions: {},
            variables: { x: [-1, 1] },
            zeros: [residu, `at(R, x, 0) - ${nb(y0)}`, `at(D(R, x), x, 0) - ${nb(v0)}`],
            tolerance: 1e-4,
          },
        },
      ],
      indices: [
        `Équation caractéristique : $${texSomme([[ONE, 'r^2'], [F(b), 'r'], [F(c), '']])} = 0$. Calcule $\\Delta$.`,
        'Choisis la forme de $y_0$ d’après le signe de $\\Delta$ (tableau du cours).',
        'Utilise $y(0)$ puis $y\'(0)$ pour obtenir deux équations en $A$ et $B$.',
      ],
      corrige: [
        `**Équation caractéristique :** $${texSomme([[ONE, 'r^2'], [F(b), 'r'], [F(c), '']])} = 0$, $\\Delta = ${tp(F(b))}^2 - 4 \\times ${tp(F(c))} = ${b * b - 4 * c}$ : ${racines}.`,
        `**Solutions :** $${forme}$.`,
        `**Conditions initiales :** ${systeme}`,
        bloc(`y(x) = ${solTex}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 2e ordre : solution particulière d'une forme donnée ----------

const particuliere2: Generateur = {
  id: 'ed-particuliere2',
  chapitre: CH,
  titre: '2e ordre : solution particulière',
  niveau: 2,
  description: 'Second membre polynomial, exponentiel ou trigonométrique : identifier les coefficients.',
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const type = rng.pick(['poly', 'exp', 'trig'] as const);
    let b: number, c: number;
    do {
      b = rng.int(-4, 4);
      c = rng.int(-4, 4);
    } while (type === 'poly' && c === 0);
    const premier = texPremierMembre(1, b, c, 2);
    let hTex: string, hExpr: string, formeTex: string, y1Tex: string, y1Expr: string, calcul: string;
    if (type === 'poly') {
      let al: number, be: number;
      do {
        al = rng.int(-3, 3);
        be = rng.int(-3, 3);
      } while (al === 0);
      const h = Polynome.v('x').scale(c * al).add(Polynome.cst(b * al + c * be));
      hTex = h.toTex(['x']);
      hExpr = h.toExpr(['x']);
      formeTex = 'y_1 = \\alpha x + \\beta';
      y1Tex = texSomme([[F(al), 'x'], [F(be), '']]);
      y1Expr = exprSomme([[F(al), 'x'], [F(be), '']]);
      calcul = `$y_1' = \\alpha$, $y_1'' = 0$. En remplaçant : $${lin([[b, '\\alpha'], [c, '(\\alpha x + \\beta)']])} = ${hTex}$. On identifie : $${lin([[c, '\\alpha']])} = ${c * al}$ donc $\\alpha = ${al}$, puis $${lin([[b, '\\alpha'], [c, '\\beta']])} = ${b * al + c * be}$ donc $\\beta = ${be}$.`;
    } else if (type === 'exp') {
      let lam: number;
      do lam = rng.intNonNul(-2, 2);
      while (lam * lam + b * lam + c === 0);
      const C = rng.intNonNul(-3, 3);
      const P = lam * lam + b * lam + c;
      const L = F(lam);
      hTex = `${texSomme([[F(C * P), texExp(L)]])}`;
      hExpr = `${nb(C * P)}*${exprExp(L)}`;
      formeTex = `y_1 = C${texExp(L)}`;
      y1Tex = texSomme([[F(C), texExp(L)]]);
      y1Expr = `${nb(C)}*${exprExp(L)}`;
      const somme = lin([[lam * lam, ''], [b * lam, ''], [c, '']]);
      calcul = `$y_1' = ${lin([[lam, 'C']])}${texExp(L)}$ et $y_1'' = ${lin([[lam * lam, 'C']])}${texExp(L)}$. En remplaçant et en divisant par $${texExp(L)}$ : $C(${somme}) = ${lin([[P, 'C']])} = ${C * P}$, donc $C = ${C}$. (On peut prendre cette forme car $\\lambda = ${lam}$ n'est pas racine de $${texSomme([[ONE, 'r^2'], [F(b), 'r'], [F(c), '']])} = 0$ : en $r = ${lam}$ on trouve $${somme} = ${P} \\neq 0$.)`;
    } else {
      let p: number;
      do p = rng.int(1, 3);
      while (b === 0 && c === p * p);
      let C: number, D: number;
      do {
        C = rng.int(-2, 2);
        D = rng.int(-2, 2);
      } while (C === 0 && D === 0);
      const k = c - p * p;
      const cosCoef = k * C + b * p * D;
      const sinCoef = k * D - b * p * C;
      const px = p === 1 ? 'x' : `${p}x`;
      hTex = texSomme([[F(cosCoef), `\\cos(${px})`], [F(sinCoef), `\\sin(${px})`]]);
      hExpr = exprSomme([[F(cosCoef), `cos(${p}*x)`], [F(sinCoef), `sin(${p}*x)`]]);
      formeTex = `y_1 = C\\cos(${px}) + D\\sin(${px})`;
      y1Tex = texSomme([[F(C), `\\cos(${px})`], [F(D), `\\sin(${px})`]]);
      y1Expr = exprSomme([[F(C), `cos(${p}*x)`], [F(D), `sin(${p}*x)`]]);
      const eqCos = lin([[k, 'C'], [b * p, 'D']]);
      const eqSin = lin([[k, 'D'], [-b * p, 'C']]);
      calcul = `$y_1'' = ${lin([[-p * p, 'y_1']])}$ et $y_1' = ${p === 1 ? '' : p}\\big(-C\\sin(${px}) + D\\cos(${px})\\big)$. En remplaçant :\n\n$$\n\\big(${eqCos}\\big)\\cos(${px}) + \\big(${eqSin}\\big)\\sin(${px}) = ${hTex}\n$$\n\nOn identifie les coefficients de $\\cos$ et de $\\sin$ : $${eqCos} = ${cosCoef}$ et $${eqSin} = ${sinCoef}$, d'où $C = ${C}$ et $D = ${D}$.`;
    }
    return {
      titre: `$${premier} = ${hTex}$`,
      enonce: `Trouver une solution particulière de $${premier} = ${hTex}$, de la forme $${formeTex}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: [y1Expr], noms: ['y_1(x)'], variables: ['x'], domaine: { x: [-1, 1] }, constante: false },
          verif: {
            type: 'analyse',
            definitions: {},
            variables: { x: [-1, 1] },
            zeros: [`D(D(R, x), x) + ${nb(b)}*D(R, x) + ${nb(c)}*R - (${hExpr})`],
            tolerance: 1e-4,
          },
        },
      ],
      indices: [
        'Calcule $y_1\'$ et $y_1\'\'$ pour la forme donnée.',
        'Remplace dans l’équation, puis range par « famille » (puissances de $x$, ou $\\cos$ et $\\sin$, ou exponentielle).',
        'Deux expressions égales pour tout $x$ ont les mêmes coefficients : écris le petit système.',
      ],
      corrige: [calcul, bloc(`y_1(x) = ${y1Tex}`)].join('\n\n'),
    };
  },
};

export const GENERATEURS_EQUADIFF: Generateur[] = [ordre1, homogene2, particuliere2];
