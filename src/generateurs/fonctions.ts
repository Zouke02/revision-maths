// Générateurs du chapitre « Fonctions de plusieurs variables ».
import { F, Fraction } from '../lib/fraction.ts';
import { Polynome } from '../lib/polynome.ts';
import { creerRng, type Rng } from '../lib/rng.ts';
import { tp } from '../lib/tex.ts';
import type { Generateur } from './types.ts';

const CH = 'fonctions-plusieurs-variables';
const bloc = (t: string) => `\n$$\n${t}\n$$\n`;
const dfx = '\\dfrac{\\partial f}{\\partial x}';
const dfy = '\\dfrac{\\partial f}{\\partial y}';
const NATURES = [
  { texte: 'Un minimum local', valeur: 1 },
  { texte: 'Un maximum local', valeur: -1 },
  { texte: 'Pas d’extremum (col)', valeur: 0 },
  { texte: 'On ne peut pas conclure avec $rt - s^2$', valeur: 0.5 },
];

/** Polynôme aléatoire en x et y avec `n` termes distincts (degré total ≤ degMax), contenant x et y. */
function polyAleatoire(rng: Rng, n: number, degMax: number): Polynome {
  for (;;) {
    const vus = new Set<string>();
    let p = new Polynome();
    while (vus.size < n) {
      const a = rng.int(0, 3);
      const b = rng.int(0, 3);
      if (a + b === 0 || a + b > degMax || vus.has(`${a},${b}`)) continue;
      vus.add(`${a},${b}`);
      p = p.add(new Polynome([{ e: { x: a, y: b }, c: F(rng.intNonNul(-5, 5)) }]));
    }
    if (p.variables().length === 2 && !p.derive('x').estNul() && !p.derive('y').estNul()) return p;
  }
}

// ---------- 1. Dérivées partielles d'ordre 1 ----------

const derivees: Generateur = {
  id: 'fpv-derivees',
  chapitre: CH,
  titre: 'Dérivées partielles',
  niveau: 1,
  description: 'Dériver un polynôme en x et y, une variable à la fois.',
  generer(graine) {
    const rng = creerRng(graine);
    const f = polyAleatoire(rng, rng.int(3, 4), 4);
    const fx = f.derive('x');
    const fy = f.derive('y');
    const lignes = f
      .monomes()
      .map((m) => `| $${m.toTex()}$ | $${m.derive('x').toTex()}$ | $${m.derive('y').toTex()}$ |`)
      .join('\n');
    return {
      titre: `Dérivées partielles de $${f.toTex()}$`,
      enonce: `Soit $f(x, y) = ${f.toTex()}$.\n\nCalculer $${dfx}$ et $${dfy}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: [fx.toExpr(), fy.toExpr()], noms: [dfx, dfy], variables: ['x', 'y'], domaine: {}, constante: false },
          verif: {
            type: 'analyse',
            definitions: { f: f.toExpr() },
            variables: { x: [-2, 2], y: [-2, 2] },
            zeros: ['R1 - D(f, x)', 'R2 - D(f, y)'],
          },
        },
      ],
      indices: [
        `Pour $${dfx}$ : $y$ est une **constante**. Un terme sans $x$ donne 0.`,
        `Pour $${dfy}$ : c'est $x$ qui est constant.`,
        'Dérive terme par terme : $\\frac{\\partial}{\\partial x}(x^a y^b) = a\\,x^{a-1}y^b$.',
      ],
      corrige: [
        'On dérive **terme par terme** ; pour $x$, le $y$ se comporte comme un nombre (et inversement).',
        `| Terme | $${dfx.replace('\\dfrac', '\\frac')}$ ($y$ constant) | $${dfy.replace('\\dfrac', '\\frac')}$ ($x$ constant) |\n|---|---|---|\n${lignes}`,
        bloc(`${dfx} = ${fx.toTex()} \\qquad ${dfy} = ${fy.toTex()}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 2. Dérivées secondes en un point ----------

const secondes: Generateur = {
  id: 'fpv-derivees-secondes',
  chapitre: CH,
  titre: 'Dérivées secondes r, s, t en un point',
  niveau: 2,
  description: 'Calculer r, s, t (notation de Monge) et vérifier Schwarz.',
  generer(graine) {
    const rng = creerRng(graine);
    const f = polyAleatoire(rng, rng.int(3, 4), 4);
    const x0 = rng.int(-2, 2);
    const y0 = rng.int(-2, 2);
    const fx = f.derive('x');
    const fy = f.derive('y');
    const fxx = fx.derive('x');
    const fxy = fy.derive('x');
    const fyx = fx.derive('y');
    const fyy = fy.derive('y');
    const pt = { x: x0, y: y0 };
    const [r, s, t] = [fxx.valeur(pt), fxy.valeur(pt), fyy.valeur(pt)];
    const point = `(${x0}, ${y0})`;
    const v = (expr: string) => ({
      type: 'analyse' as const,
      definitions: { f: f.toExpr() },
      variables: {},
      zeros: [],
      valeur: `at(at(${expr}, x, ${x0}), y, ${y0})`,
      tolerance: 1e-5,
    });
    return {
      titre: `Dérivées secondes de $${f.toTex()}$`,
      enonce: `Soit $f(x, y) = ${f.toTex()}$. Calculer, au point $${point}$ :`,
      questions: [
        { id: 'r', enonce: 'a) $r = \\dfrac{\\partial^2 f}{\\partial x^2}$', reponse: { type: 'numerique', valeur: r.toString() }, verif: v('D(D(f, x), x)') },
        { id: 's', enonce: 'b) $s = \\dfrac{\\partial^2 f}{\\partial x \\partial y}$', reponse: { type: 'numerique', valeur: s.toString() }, verif: v('D(D(f, y), x)') },
        { id: 't', enonce: 'c) $t = \\dfrac{\\partial^2 f}{\\partial y^2}$', reponse: { type: 'numerique', valeur: t.toString() }, verif: v('D(D(f, y), y)') },
      ],
      indices: [
        `Commence par les dérivées d'ordre 1 : $${dfx}$ et $${dfy}$.`,
        '$r$ : redérive $\\frac{\\partial f}{\\partial x}$ par rapport à $x$ ; $t$ : redérive $\\frac{\\partial f}{\\partial y}$ par rapport à $y$ ; $s$ : redérive $\\frac{\\partial f}{\\partial y}$ par rapport à $x$.',
        `Remplace ensuite $x$ par $${x0}$ et $y$ par $${y0}$ (attention aux signes).`,
      ],
      corrige: [
        '**Ordre 1 :**',
        bloc(`${dfx} = ${fx.toTex()} \\qquad ${dfy} = ${fy.toTex()}`),
        '**Ordre 2 :**',
        bloc(
          `\\frac{\\partial^2 f}{\\partial x^2} = ${fxx.toTex()} \\qquad \\frac{\\partial^2 f}{\\partial x \\partial y} = \\frac{\\partial}{\\partial x}\\left(${fy.toTex()}\\right) = ${fxy.toTex()} \\qquad \\frac{\\partial^2 f}{\\partial y^2} = ${fyy.toTex()}`,
        ),
        `Vérification (Schwarz) : $\\frac{\\partial^2 f}{\\partial y \\partial x} = \\frac{\\partial}{\\partial y}\\left(${fx.toTex()}\\right) = ${fyx.toTex()}$ : c'est bien la même que $s$. ✔`,
        `**Au point $${point}$ :**`,
        bloc(`r = ${r.toTex()} \\qquad s = ${s.toTex()} \\qquad t = ${t.toTex()}`),
      ].join('\n\n'),
    };
  },
};

// ---------- 3. Point critique et nature ----------

const extremum: Generateur = {
  id: 'fpv-extremum',
  chapitre: CH,
  titre: 'Point critique et nature',
  niveau: 2,
  description: 'Trouver le point critique, puis décider : minimum, maximum ou col (rt − s²).',
  generer(graine) {
    const rng = creerRng(graine);
    let a: number, b: number, c: number;
    do {
      a = rng.intNonNul(-3, 3);
      c = rng.intNonNul(-3, 3);
      b = rng.int(-3, 3);
    } while (4 * a * c - b * b === 0);
    const x0 = rng.int(-3, 3);
    const y0 = rng.int(-3, 3);
    const d = -(2 * a * x0 + b * y0);
    const e = -(b * x0 + 2 * c * y0);
    const k = rng.int(-4, 4);
    const x = Polynome.v('x');
    const y = Polynome.v('y');
    const f = x.pow(2).scale(a).add(x.mul(y).scale(b)).add(y.pow(2).scale(c)).add(x.scale(d)).add(y.scale(e)).add(Polynome.cst(k));
    const fx = f.derive('x');
    const fy = f.derive('y');
    const [r, s, t] = [2 * a, b, 2 * c];
    const delta = r * t - s * s;
    const nature = delta < 0 ? 2 : r > 0 ? 0 : 1;
    const valeur = f.valeur({ x: x0, y: y0 });
    const det = 4 * a * c - b * b;
    const conclusion =
      delta < 0
        ? `$rt - s^2 = ${delta} < 0$ : **pas d'extremum**, c'est un col.`
        : `$rt - s^2 = ${delta} > 0$ et $r = ${r} ${r > 0 ? '> 0' : '< 0'}$ : **${r > 0 ? 'minimum' : 'maximum'} local**.`;
    const fr = (n: number) => F(n);
    const definitions = { f: f.toExpr() };
    return {
      titre: `Point critique de $${f.toTex()}$`,
      enonce: `Soit $f(x, y) = ${f.toTex()}$.`,
      questions: [
        {
          id: 'a',
          enonce: 'a) Donner l’unique point critique de $f$.',
          reponse: { type: 'vecteur', noms: ['x', 'y'], valeurs: [String(x0), String(y0)] },
          verif: { type: 'analyse', definitions, variables: {}, zeros: ['at(at(D(f, x), x, R1), y, R2)', 'at(at(D(f, y), x, R1), y, R2)'] },
        },
        {
          id: 'b',
          enonce: 'b) Quelle est sa nature ?',
          reponse: { type: 'choix', options: NATURES, bonne: nature },
          verif: { type: 'analyse', definitions, variables: {}, zeros: [], valeur: `nature(f, x, y, ${x0}, ${y0})` },
        },
        {
          id: 'c',
          enonce: 'c) Calculer la valeur de $f$ en ce point.',
          reponse: { type: 'numerique', valeur: valeur.toString() },
          verif: { type: 'analyse', definitions, variables: {}, zeros: [], valeur: `at(at(f, x, ${x0}), y, ${y0})` },
        },
      ],
      indices: [
        `$${dfx} = ${fx.toTex()}$ et $${dfy} = ${fy.toTex()}$.`,
        'Le système $p = 0$, $q = 0$ est un système linéaire 2×2 : substitution ou Cramer.',
        `$r$, $s$, $t$ sont constants ici : $r = ${r}$, $s = ${s}$, $t = ${2 * c}$.`,
      ],
      corrige: [
        '**a) Points critiques :**',
        bloc(`\\begin{cases} ${dfx} = ${fx.toTex()} = 0 \\\\[2mm] ${dfy} = ${fy.toTex()} = 0 \\end{cases}`),
        `C'est un système linéaire de déterminant $${2 * a} \\times ${tp(fr(2 * c))} - ${tp(fr(b))} \\times ${tp(fr(b))} = ${det} \\neq 0$ : une seule solution. On trouve $x = ${x0}$ et $y = ${y0}$ (vérification : $${fx.valeur({ x: x0, y: y0 }).toTex()} = 0$ et $${fy.valeur({ x: x0, y: y0 }).toTex()} = 0$ ✔).`,
        `**b) Nature :** $r = \\frac{\\partial^2 f}{\\partial x^2} = ${r}$, $s = \\frac{\\partial^2 f}{\\partial x \\partial y} = ${s}$, $t = \\frac{\\partial^2 f}{\\partial y^2} = ${t}$.`,
        `$rt - s^2 = ${r} \\times ${tp(fr(t))} - ${tp(fr(s))}^2 = ${delta}$. ${conclusion}`,
        `**c)** $f(${x0}, ${y0}) = ${(valeur as Fraction).toTex()}$.`,
      ].join('\n\n'),
    };
  },
};

export const GENERATEURS_FONCTIONS: Generateur[] = [derivees, secondes, extremum];
