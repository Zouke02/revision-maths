// Générateurs du chapitre « Méthodes numériques ».
// Les calculs sont faits en fractions exactes ; la vérification (champ verif) les refait par un autre chemin
// (moteur d'analyse : trapezes, simpson, euler, pointmilieu, rk4, I…).
import { F, Fraction, ONE, ZERO } from '../lib/fraction.ts';
import { Polynome } from '../lib/polynome.ts';
import { creerRng } from '../lib/rng.ts';
import type { ExerciceGenere, Generateur } from './types.ts';

const CH = 'methodes-numeriques';
const bloc = (t: string) => `\n$$\n${t}\n$$\n`;

/** Écriture décimale française exacte (« 1{,}25 ») si elle existe, sinon fraction LaTeX. */
function dec(f0: Fraction | number): string {
  const f = F(f0);
  let k = 0;
  while (k <= 8 && (10n ** BigInt(k)) % f.d !== 0n) k++;
  if (k > 8) return f.toTex();
  const signe = f.n < 0n ? '-' : '';
  const n = f.n < 0n ? -f.n : f.n;
  const brut = ((n * 10n ** BigInt(k)) / f.d).toString().padStart(k + 1, '0');
  const ent = brut.slice(0, brut.length - k);
  return signe + ent + (k ? `{,}${brut.slice(brut.length - k)}` : '');
}

/** Valeur arrondie à k décimales, écriture française. */
const approx = (f: Fraction, k = 6) => f.toNumber().toFixed(k).replace('.', '{,}');

/** Le nombre tel quel s'il est décimal, sinon « fraction ≈ décimal ». */
const decOuApprox = (f: Fraction) => (dec(f).includes('frac') ? `${f.toTex()} \\approx ${approx(f)}` : dec(f));

/** Nombre pour le moteur de calcul : « (1/10) ». */
const m = (f: Fraction | number) => `(${F(f).toString()})`;

/** Écriture décimale, entre parenthèses si négative (pour « 2 × (−3) »). */
const par = (f: Fraction) => (f.sign() < 0 ? `(${dec(f)})` : dec(f));

/** Somme de termes [coef, facteur] en LaTeX, coefficients en écriture décimale. */
function somme(termes: [Fraction | number, string][]): string {
  let s = '';
  for (const [c0, f] of termes) {
    const c = F(c0);
    if (c.isZero()) continue;
    const coef = f && c.abs().eq(ONE) ? '' : dec(c.abs());
    const signe = c.sign() < 0 ? '-' : '+';
    s += s === '' ? `${signe === '-' ? '-' : ''}${coef}${f}` : ` ${signe} ${coef}${f}`;
  }
  return s || '0';
}

/** f(x, y) = a·y + b·x + c : écriture LaTeX, écriture machine et évaluation exacte. */
function lineaire(a: number, b: number, c: number) {
  return {
    tex: somme([[a, 'y'], [b, 'x'], [c, '']]),
    expr: `${a}*y + ${m(b)}*x + ${m(c)}`,
    val: (x: Fraction, y: Fraction) => F(a).mul(y).add(F(b).mul(x)).add(F(c)),
  };
}

const PAS = [F(1, 10), F(1, 5), F(1, 2)];

// ---------- Trapèzes : valeur approchée, valeur exacte, erreur ----------

const trapezes: Generateur = {
  id: 'mn-trapezes',
  chapitre: CH,
  titre: 'Trapèzes : valeur approchée et vraie erreur',
  niveau: 1,
  description: 'Méthode des trapèzes sur un polynôme du 2e degré, comparée à la valeur exacte.',
  denominateurMax: 6,
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const h = rng.pick([1, 1, 2]);
    const n = h === 1 ? rng.int(3, 5) : rng.int(2, 3);
    const a = h === 1 ? rng.int(-1, 1) : 0;
    const b = a + n * h;
    // Coefficients limités pour garder des valeurs « à la main » (|J|, |I| < 200).
    const p = h === 1 && n <= 4 ? rng.intNonNul(-2, 2) : rng.pick([-1, 1]);
    const q = rng.int(-3, 3);
    const r = rng.int(-3, 3);
    const x = Polynome.v('x');
    const f = x.pow(2).scale(p).add(x.scale(q)).add(Polynome.cst(r));
    const xs = Array.from({ length: n + 1 }, (_, i) => F(a + i * h));
    const ys = xs.map((xi) => f.valeur({ x: xi }));
    const interieur = ys.slice(1, -1).reduce((s, v) => s.add(v), ZERO);
    const J = F(h, 2).mul(ys[0].add(ys[n]).add(interieur.mul(F(2))));
    const I = f.integrer('x', a, b).constante();
    const E = I.sub(J).abs();
    const fTex = f.toTex(['x']);
    const fExpr = f.toExpr(['x']);
    return {
      titre: `Trapèzes ($n = ${n}$) : $\\int_{${a}}^{${b}} (${fTex})\\,dx$`,
      enonce: `On considère $I = \\displaystyle\\int_{${a}}^{${b}} \\left(${fTex}\\right)dx$.`,
      questions: [
        {
          id: 'a',
          enonce: `a) Valeur approchée $J$ par la méthode des trapèzes avec $n = ${n}$.`,
          reponse: { type: 'numerique', valeur: J.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `trapezes(${fExpr}, x, ${a}, ${b}, ${n})` },
        },
        {
          id: 'b',
          enonce: 'b) Valeur exacte de $I$ (avec une primitive).',
          reponse: { type: 'numerique', valeur: I.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `I(${fExpr}, x, ${a}, ${b})` },
        },
        {
          id: 'c',
          enonce: 'c) Erreur réelle $|I - J|$.',
          reponse: { type: 'numerique', valeur: E.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `abs(I(${fExpr}, x, ${a}, ${b}) - trapezes(${fExpr}, x, ${a}, ${b}, ${n}))` },
        },
      ],
      indices: [
        `$h = \\frac{b - a}{n} = \\frac{${b} - (${a})}{${n}} = ${h}$ : calcule $f$ aux points $${xs.map((v) => v.toTex()).join(', ')}$.`,
        '$J = \\frac{h}{2}\\Big(f(a) + f(b) + 2 \\times (\\text{somme des valeurs intérieures})\\Big)$.',
        `Une primitive de $${fTex}$ s'obtient terme à terme ($x^2 \\to \\frac{x^3}{3}$, $x \\to \\frac{x^2}{2}$).`,
      ],
      corrige: [
        `**a)** $h = ${h}$.`,
        `| $x_i$ | ${xs.map((v) => v.toTex()).join(' | ')} |\n|---|${xs.map(() => '---').join('|')}|\n| $f(x_i)$ | ${ys.map((v) => dec(v)).join(' | ')} |`,
        bloc(`J = \\frac{${h}}{2}\\Big(${dec(ys[0])} + ${par(ys[n])} + 2 \\times ${par(interieur)}\\Big) = ${decOuApprox(J)}`),
        `**b)** Une primitive est $F(x) = ${f.primitive('x').toTex(['x'])}$, donc $I = F(${b}) - F(${a}) = ${decOuApprox(I)}$.`,
        `**c)** $|I - J| = ${decOuApprox(E)}$.`,
        `Remarque : ici $f''(x) = ${2 * p}$ est constante, $M_2 = ${Math.abs(2 * p)}$, et la majoration du cours $\\frac{(b-a)^3}{12\\,n^2}M_2 = \\frac{${n * h}^3}{12 \\times ${n}^2} \\times ${Math.abs(2 * p)}$ donne **exactement** l'erreur réelle.`,
      ].join('\n\n'),
    };
  },
};

// ---------- Simpson et trapèzes sur un tableau de mesures ----------

const tableau: Generateur = {
  id: 'mn-tableau',
  chapitre: CH,
  titre: 'Simpson et trapèzes sur un tableau de valeurs',
  niveau: 1,
  description: 'Fonction connue seulement en quelques points : appliquer les deux formules.',
  denominateurMax: 6,
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const h = rng.pick([F(1, 2), F(1), F(2)]);
    const n = rng.pick([2, 4]);
    const a = F(rng.int(0, 2));
    const xs = Array.from({ length: n + 1 }, (_, i) => a.add(h.mul(F(i))));
    const ys = xs.map(() => F(rng.int(0, 12)));
    const b = xs[n];
    const impairs = ys.filter((_, i) => i % 2 === 1).reduce((s, v) => s.add(v), ZERO);
    const pairs = ys.filter((_, i) => i % 2 === 0 && i > 0 && i < n).reduce((s, v) => s.add(v), ZERO);
    const interieurs = ys.slice(1, -1).reduce((s, v) => s.add(v), ZERO);
    const JS = h.div(F(3)).mul(ys[0].add(ys[n]).add(impairs.mul(F(4))).add(pairs.mul(F(2))));
    const JT = h.div(F(2)).mul(ys[0].add(ys[n]).add(interieurs.mul(F(2))));
    // Vérification par un autre chemin : somme des aires de chaque parabole / de chaque trapèze.
    const Y = ys.map((v) => v.toString());
    const paraboles = Array.from({ length: n / 2 }, (_, i) => `${m(h)}/3*(${Y[2 * i]} + 4*${Y[2 * i + 1]} + ${Y[2 * i + 2]})`).join(' + ');
    const trapezes = Array.from({ length: n }, (_, i) => `${m(h)}/2*(${Y[i]} + ${Y[i + 1]})`).join(' + ');
    const coefS = ys.map((_, i) => (i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2));
    return {
      titre: `Tableau de ${n + 1} valeurs sur $[${dec(a)} ; ${dec(b)}]$`,
      enonce: [
        `Une fonction $y(x)$ n'est connue que par le tableau suivant :`,
        `| $x_i$ | ${xs.map((v) => dec(v)).join(' | ')} |\n|---|${xs.map(() => '---').join('|')}|\n| $y_i$ | ${ys.map((v) => dec(v)).join(' | ')} |`,
        `On cherche une valeur approchée de $\\displaystyle\\int_{${dec(a)}}^{${dec(b)}} y(x)\\,dx$.`,
      ].join('\n\n'),
      questions: [
        {
          id: 'a',
          enonce: 'a) Par la méthode de Simpson.',
          reponse: { type: 'numerique', valeur: JS.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: paraboles },
        },
        {
          id: 'b',
          enonce: 'b) Par la méthode des trapèzes.',
          reponse: { type: 'numerique', valeur: JT.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: trapezes },
        },
      ],
      indices: [
        `Le pas est $h = ${dec(h)}$ et il y a $n = ${n}$ morceaux (pair : Simpson est possible).`,
        'Simpson : coefficients $1, 4, 2, 4, \\dots, 4, 1$, puis on multiplie par $\\frac{h}{3}$.',
        'Trapèzes : coefficients $1, 2, \\dots, 2, 1$, puis on multiplie par $\\frac{h}{2}$.',
      ],
      corrige: [
        `$h = ${dec(h)}$, $n = ${n}$.`,
        `| $x_i$ | ${xs.map((v) => dec(v)).join(' | ')} |\n|---|${xs.map(() => '---').join('|')}|\n| $y_i$ | ${ys.map((v) => dec(v)).join(' | ')} |\n| coef. Simpson | ${coefS.join(' | ')} |`,
        `**a)** Simpson :`,
        bloc(`J_S = \\frac{${dec(h)}}{3}\\Big(${dec(ys[0])} + ${dec(ys[n])} + 4 \\times ${dec(impairs)}${n > 2 ? ` + 2 \\times ${dec(pairs)}` : ''}\\Big) = ${decOuApprox(JS)}`),
        `(${n > 2 ? `$${dec(impairs)}$ est la somme des valeurs d'indice impair, $${dec(pairs)}$ celle des valeurs d'indice pair intérieur.` : `$${dec(impairs)}$ est la valeur du milieu.`})`,
        `**b)** Trapèzes :`,
        bloc(`J_T = \\frac{${dec(h)}}{2}\\Big(${dec(ys[0])} + ${dec(ys[n])} + 2 \\times ${dec(interieurs)}\\Big) = ${decOuApprox(JT)}`),
      ].join('\n\n'),
    };
  },
};

// ---------- Euler ----------

const euler: Generateur = {
  id: 'mn-euler',
  chapitre: CH,
  titre: 'Méthode d’Euler : quelques itérations',
  niveau: 1,
  description: 'Appliquer y(k+1) = y(k) + h f(x(k), y(k)) deux ou trois fois.',
  denominateurMax: 1000,
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const a = rng.pick([-2, -1, 1, 2]);
    const b = rng.int(-2, 2);
    const c = rng.int(-2, 2);
    const y0 = F(rng.pick([-1, 1, 1, 2]));
    const h = rng.pick(PAS);
    const N = rng.pick([2, 3]);
    const f = lineaire(a, b, c);
    const lignes: { x: Fraction; y: Fraction; pente: Fraction; suivant: Fraction }[] = [];
    let x = ZERO;
    let y = y0;
    for (let k = 0; k < N; k++) {
      const pente = f.val(x, y);
      const suivant = y.add(h.mul(pente));
      lignes.push({ x, y, pente, suivant });
      x = x.add(h);
      y = suivant;
    }
    const xN = h.mul(F(N));
    const verif = (k: number) => ({
      type: 'analyse' as const,
      definitions: {},
      variables: {},
      zeros: [],
      valeur: `euler(${f.expr}, x, y, 0, ${m(y0)}, ${m(h)}, ${k})`,
    });
    return {
      titre: `Euler : $y' = ${f.tex}$, $y(0) = ${dec(y0)}$, $h = ${dec(h)}$`,
      enonce: `On considère $y' = ${f.tex}$ avec $y(0) = ${dec(y0)}$. Appliquer la méthode d'Euler avec le pas $h = ${dec(h)}$ pour approcher $y(${dec(xN)})$.`,
      questions: [
        { id: 'a', enonce: `a) $y_1 \\approx y(${dec(h)})$`, reponse: { type: 'numerique', valeur: lignes[0].suivant.toString() }, verif: verif(1) },
        { id: 'b', enonce: `b) $y_${N} \\approx y(${dec(xN)})$`, reponse: { type: 'numerique', valeur: y.toString() }, verif: verif(N) },
      ],
      indices: [
        `$f(x, y) = ${f.tex}$, $x_0 = 0$, $y_0 = ${dec(y0)}$.`,
        `$y_{k+1} = y_k + ${dec(h)} \\times f(x_k, y_k)$ et $x_{k+1} = x_k + ${dec(h)}$.`,
        `Premier pas : $f(0, ${dec(y0)}) = ${dec(lignes[0].pente)}$.`,
      ],
      corrige: [
        `$f(x, y) = ${f.tex}$ et $y_{k+1} = y_k + ${dec(h)}\\,f(x_k, y_k)$.`,
        `| $k$ | $x_k$ | $y_k$ | $f(x_k, y_k)$ | $y_{k+1}$ |\n|---|---|---|---|---|\n${lignes.map((l, k) => `| ${k} | ${dec(l.x)} | ${dec(l.y)} | ${dec(l.pente)} | ${dec(l.suivant)} |`).join('\n')}`,
        `Donc $y_1 = ${dec(lignes[0].suivant)}$ et $y(${dec(xN)}) \\approx y_${N} = ${dec(y)}$.`,
      ].join('\n\n'),
    };
  },
};

// ---------- Point milieu ou RK4 : un pas ----------

const rungeKutta: Generateur = {
  id: 'mn-runge-kutta',
  chapitre: CH,
  titre: 'Point milieu ou Runge-Kutta 4 : un pas détaillé',
  niveau: 2,
  description: 'Calculer les pentes intermédiaires puis la valeur après un pas.',
  denominateurMax: 1000,
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    const methode = rng.pick(['pointmilieu', 'rk4'] as const);
    const a = rng.pick([-2, -1, 1, 2]);
    const b = rng.int(-2, 2);
    const c = rng.int(-2, 2);
    const x0 = F(rng.int(0, 1));
    const y0 = F(rng.pick([-1, 1, 2]));
    const h = rng.pick(PAS);
    const f = lineaire(a, b, c);
    const demi = h.div(F(2));
    const p1 = f.val(x0, y0);
    const yM = y0.add(demi.mul(p1));
    const p2 = f.val(x0.add(demi), yM);
    const x1 = x0.add(h);
    const pente2 = `at(at(${f.expr}, x, ${m(x0)} + ${m(h)}/2), y, ${m(y0)} + ${m(h)}/2*at(at(${f.expr}, x, ${m(x0)}), y, ${m(y0)}))`;
    const nom = methode === 'pointmilieu' ? 'du point milieu' : 'de Runge-Kutta d’ordre 4';
    const base = {
      titre: `${methode === 'pointmilieu' ? 'Point milieu' : 'RK4'} : $y' = ${f.tex}$, $y(${dec(x0)}) = ${dec(y0)}$, $h = ${dec(h)}$`,
      enonce: `On considère $y' = ${f.tex}$ avec $y(${dec(x0)}) = ${dec(y0)}$. Faire **un pas** de la méthode ${nom} avec $h = ${dec(h)}$ pour approcher $y(${dec(x1)})$.`,
    };
    if (methode === 'pointmilieu') {
      const y1 = y0.add(h.mul(p2));
      return {
        ...base,
        questions: [
          { id: 'a', enonce: 'a) Pente au point milieu $f\\!\\left(x_0 + \\frac{h}{2},\\ y_0 + \\frac{h}{2}f(x_0, y_0)\\right)$.', reponse: { type: 'numerique', valeur: p2.toString() }, verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: pente2 } },
          { id: 'b', enonce: `b) $y_1 \\approx y(${dec(x1)})$.`, reponse: { type: 'numerique', valeur: y1.toString() }, verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `pointmilieu(${f.expr}, x, y, ${m(x0)}, ${m(y0)}, ${m(h)}, 1)` } },
        ],
        indices: [
          `Pente au départ : $f(${dec(x0)}, ${dec(y0)}) = ${dec(p1)}$.`,
          `Point milieu : $x_M = ${dec(x0)} + ${dec(demi)}$, $y_M = ${dec(y0)} + ${dec(demi)} \\times ${dec(p1).startsWith('-') ? `(${dec(p1)})` : dec(p1)}$.`,
          '$y_1 = y_0 + h \\times$ (pente au milieu).',
        ],
        corrige: [
          `$f(x, y) = ${f.tex}$, $x_0 = ${dec(x0)}$, $y_0 = ${dec(y0)}$, $h = ${dec(h)}$.`,
          `- Pente au départ : $f(x_0, y_0) = ${dec(p1)}$.`,
          `- Point milieu : $x_M = ${dec(x0.add(demi))}$, $y_M = ${dec(y0)} + ${dec(demi)} \\times ${dec(p1).startsWith('-') ? `(${dec(p1)})` : dec(p1)} = ${dec(yM)}$.`,
          `- **a)** Pente au milieu : $f(${dec(x0.add(demi))} ; ${dec(yM)}) = ${dec(p2)}$.`,
          `- **b)** $y_1 = ${dec(y0)} + ${dec(h)} \\times ${dec(p2).startsWith('-') ? `(${dec(p2)})` : dec(p2)} = ${dec(y1)}$.`,
        ].join('\n'),
      };
    }
    const p3 = f.val(x0.add(demi), y0.add(demi.mul(p2)));
    const p4 = f.val(x1, y0.add(h.mul(p3)));
    const p = p1.add(p2.mul(F(2))).add(p3.mul(F(2))).add(p4).div(F(6));
    const y1 = y0.add(h.mul(p));
    return {
      ...base,
      questions: [
        { id: 'a', enonce: 'a) $p_2 = f\\!\\left(x_0 + \\frac{h}{2},\\ y_0 + \\frac{h}{2}\\,p_1\\right)$.', reponse: { type: 'numerique', valeur: p2.toString() }, verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: pente2 } },
        {
          id: 'b',
          enonce: `b) $y_1 \\approx y(${dec(x1)})$ (au moins 4 décimales).`,
          reponse: { type: 'numerique', valeur: y1.toString(), tolerance: 0.00005 },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `rk4(${f.expr}, x, y, ${m(x0)}, ${m(y0)}, ${m(h)}, 1)` },
        },
      ],
      indices: [
        `$p_1 = f(${dec(x0)}, ${dec(y0)}) = ${dec(p1)}$.`,
        `$p_2$ et $p_3$ se calculent en $x_0 + \\frac{h}{2} = ${dec(x0.add(demi))}$ ; $p_4$ en $x_0 + h = ${dec(x1)}$.`,
        '$p = \\frac{p_1 + 2p_2 + 2p_3 + p_4}{6}$ puis $y_1 = y_0 + h\\,p$.',
      ],
      corrige: [
        `$f(x, y) = ${f.tex}$, $x_0 = ${dec(x0)}$, $y_0 = ${dec(y0)}$, $h = ${dec(h)}$.`,
        `- $p_1 = f(${dec(x0)} ; ${dec(y0)}) = ${dec(p1)}$`,
        `- $p_2 = f(${dec(x0.add(demi))} ; ${dec(yM)}) = ${dec(p2)}$`,
        `- $p_3 = f(${dec(x0.add(demi))} ; ${dec(y0.add(demi.mul(p2)))}) = ${dec(p3)}$`,
        `- $p_4 = f(${dec(x1)} ; ${dec(y0.add(h.mul(p3)))}) = ${dec(p4)}$`,
        bloc(`p = \\frac{${dec(p1)} + 2 \\times ${dec(p2).startsWith('-') ? `(${dec(p2)})` : dec(p2)} + 2 \\times ${dec(p3).startsWith('-') ? `(${dec(p3)})` : dec(p3)} ${p4.sign() < 0 ? '' : '+'} ${dec(p4)}}{6} = ${decOuApprox(p)}`),
        bloc(`y_1 = y_0 + h\\,p = ${decOuApprox(y1)}`),
      ].join('\n'),
    };
  },
};

// ---------- Nombre de morceaux pour une précision donnée ----------

interface CasPrecision {
  fTex: string;
  fExpr: string;
  a: string;
  b: string;
  /** Longueur b − a (nombre). */
  L: number;
  /** b − a en LaTeX. */
  LTex: string;
  /** M2 et M4 : valeur, LaTeX, expression machine, point où le maximum est atteint, dérivées en LaTeX. */
  M2: { v: number; tex: string; expr: string; en: string; derivee: string };
  M4?: { v: number; tex: string; expr: string; en: string; derivee: string };
}

const CAS: CasPrecision[] = [
  {
    fTex: 'x^3', fExpr: 'x^3', a: '0', b: '2', L: 2, LTex: '2',
    M2: { v: 12, tex: '12', expr: '12', en: '2', derivee: "f''(x) = 6x" },
  },
  {
    fTex: 'x^4', fExpr: 'x^4', a: '0', b: '1', L: 1, LTex: '1',
    M2: { v: 12, tex: '12', expr: '12', en: '1', derivee: "f''(x) = 12x^2" },
    M4: { v: 24, tex: '24', expr: '24', en: '1', derivee: 'f^{(4)}(x) = 24' },
  },
  {
    fTex: '\\sin x', fExpr: 'sin(x)', a: '0', b: '\\pi', L: Math.PI, LTex: '\\pi',
    M2: { v: 1, tex: '1', expr: '1', en: 'pi/2', derivee: "f''(x) = -\\sin x" },
    M4: { v: 1, tex: '1', expr: '1', en: 'pi/2', derivee: 'f^{(4)}(x) = \\sin x' },
  },
  {
    fTex: 'e^{x}', fExpr: 'exp(x)', a: '0', b: '1', L: 1, LTex: '1',
    M2: { v: Math.E, tex: 'e', expr: 'exp(1)', en: '1', derivee: "f''(x) = e^x" },
    M4: { v: Math.E, tex: 'e', expr: 'exp(1)', en: '1', derivee: 'f^{(4)}(x) = e^x' },
  },
  {
    fTex: '\\ln x', fExpr: 'ln(x)', a: '1', b: '2', L: 1, LTex: '1',
    M2: { v: 1, tex: '1', expr: '1', en: '1', derivee: "f''(x) = -\\frac{1}{x^2}" },
    M4: { v: 6, tex: '6', expr: '6', en: '1', derivee: 'f^{(4)}(x) = -\\frac{6}{x^4}' },
  },
  {
    fTex: 'e^{-x}', fExpr: 'exp(-x)', a: '0', b: '2', L: 2, LTex: '2',
    M2: { v: 1, tex: '1', expr: '1', en: '0', derivee: "f''(x) = e^{-x}" },
    M4: { v: 1, tex: '1', expr: '1', en: '0', derivee: 'f^{(4)}(x) = e^{-x}' },
  },
];

const METHODES = {
  rectangles: { nom: 'des rectangles (point milieu)', k: 24, puissance: 2 },
  trapezes: { nom: 'des trapèzes', k: 12, puissance: 2 },
  simpson: { nom: 'de Simpson', k: 180, puissance: 4 },
} as const;

const precision: Generateur = {
  id: 'mn-precision',
  chapitre: CH,
  titre: 'Combien de morceaux pour une précision donnée ?',
  niveau: 2,
  description: 'Trouver M₂ ou M₄, puis le plus petit n tel que la majoration soit inférieure à ε.',
  generer(graine): ExerciceGenere {
    const rng = creerRng(graine);
    for (;;) {
      const cas = rng.pick(CAS);
      const choix = cas.M4 ? rng.pick(['rectangles', 'trapezes', 'simpson'] as const) : rng.pick(['rectangles', 'trapezes'] as const);
      const meth = METHODES[choix];
      const M = choix === 'simpson' ? cas.M4! : cas.M2;
      const expo = rng.pick([2, 3, 4]);
      const eps = 10 ** -expo;
      const LP = cas.L ** (meth.puissance + 1);
      const borne = (n: number) => (LP * M.v) / (meth.k * n ** meth.puissance);
      // Plus petit n (pair pour Simpson) : recherche directe, la vérification utilise la formule fermée.
      let n = choix === 'simpson' ? 2 : 1;
      while (borne(n) > eps) n += choix === 'simpson' ? 2 : 1;
      const seuil = ((LP * M.v) / (meth.k * eps)) ** (1 / meth.puissance);
      if (n < 3 || n > 200 || Math.abs(seuil - Math.round(seuil)) < 1e-6) continue;
      const nomM = choix === 'simpson' ? 'M_4' : 'M_2';
      const racine = meth.puissance === 2 ? (t: string) => `\\sqrt{${t}}` : (t: string) => `\\sqrt[4]{${t}}`;
      const fermee =
        choix === 'simpson'
          ? `2*ceil(((${cas.L === Math.PI ? 'pi' : cas.L})^5*${M.expr}/(180*${eps}))^(1/4)/2)`
          : `ceil(sqrt((${cas.L === Math.PI ? 'pi' : cas.L})^3*${M.expr}/(${meth.k}*${eps})))`;
      const derivee = choix === 'simpson' ? 'D(D(D(D(F, x), x), x), x)' : 'D(D(F, x), x)';
      const epsTex = `10^{-${expo}}`;
      return {
        titre: `Méthode ${meth.nom} : $\\int_{${cas.a}}^{${cas.b}} ${cas.fTex}\\,dx$ à $${epsTex}$ près`,
        enonce: `On veut approcher $\\displaystyle\\int_{${cas.a}}^{${cas.b}} ${cas.fTex}\\,dx$ par la méthode ${meth.nom}, avec une erreur au plus $\\varepsilon = ${epsTex}$.`,
        questions: [
          {
            id: 'a',
            enonce: `a) Que vaut $${nomM}$ ?${M.tex === 'e' ? ' (On peut écrire « e » ou « exp(1) ».)' : ''}`,
            reponse: { type: 'numerique', expr: M.expr },
            verif: { type: 'analyse', definitions: { F: cas.fExpr }, variables: {}, zeros: [], valeur: `abs(at(${derivee}, x, ${M.en}))`, tolerance: 0.01 },
          },
          {
            id: 'b',
            enonce: `b) Plus petit nombre $n$ de morceaux qui convient${choix === 'simpson' ? ' ($n$ pair)' : ''}.`,
            reponse: { type: 'numerique', valeur: n },
            verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: fermee },
          },
        ],
        indices: [
          `Dérive $f(x) = ${cas.fTex}$ ${choix === 'simpson' ? 'quatre' : 'deux'} fois et cherche le maximum de la valeur absolue sur $[${cas.a} ; ${cas.b}]$.`,
          `On veut $\\frac{(b-a)^{${meth.puissance + 1}}}{${meth.k}\\,n^{${meth.puissance}}}\\,${nomM} \\leq ${epsTex}$ : isole $n$.`,
          choix === 'simpson' ? 'Prends le premier entier **pair** qui convient.' : 'Prends le premier entier qui convient.',
        ],
        corrige: [
          `**a)** $${M.derivee}$ ; sur $[${cas.a} ; ${cas.b}]$, sa valeur absolue est la plus grande en $x = ${M.en === 'pi/2' ? '\\frac{\\pi}{2}' : M.en}$ : $${nomM} = ${M.tex}$.`,
          `**b)** Ici $b - a = ${cas.LTex}$. On veut $\\dfrac{${cas.LTex === '1' ? '1' : `${cas.LTex}^{${meth.puissance + 1}}`}}{${meth.k}\\,n^{${meth.puissance}}} \\times ${M.tex} \\leq ${epsTex}$, c'est-à-dire`,
          bloc(`n \\geq ${racine(`\\frac{${cas.LTex === '1' ? '1' : `${cas.LTex}^{${meth.puissance + 1}}`} \\times ${M.tex}}{${meth.k} \\times ${epsTex}}`)} \\approx ${seuil.toFixed(2).replace('.', '{,}')}`),
          `Le premier entier${choix === 'simpson' ? ' **pair**' : ''} qui convient est $n = ${n}$.`,
        ].join('\n\n'),
      };
    }
  },
};

export const GENERATEURS_NUMERIQUES: Generateur[] = [trapezes, tableau, euler, rungeKutta, precision];
