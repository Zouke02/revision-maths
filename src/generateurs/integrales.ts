// Générateurs du chapitre « Intégrales doubles et triples » (résultats exacts grâce aux polynômes).
import { F, Fraction } from '../lib/fraction.ts';
import { Polynome } from '../lib/polynome.ts';
import { creerRng, type Rng } from '../lib/rng.ts';
import type { Generateur } from './types.ts';

const CH = 'integrales-multiples';
const bloc = (t: string) => `\n$$\n${t}\n$$\n`;
const x = Polynome.v('x');
const y = Polynome.v('y');

/** Polynôme simple en x, y : 1 à 3 termes (x, y, xy, x², y², constante ; « simple » : seulement x, y, constante). */
function petitPoly(rng: Rng, nb: number, simple = false): Polynome {
  const formes = simple ? [x, y, Polynome.cst(1)] : [x, y, x.mul(y), x.pow(2), y.pow(2), Polynome.cst(1)];
  let p = new Polynome();
  const choisis = rng.shuffle(formes).slice(0, nb);
  for (const m of choisis) p = p.add(m.scale(rng.intNonNul(-3, 4)));
  return p.estNul() ? x.add(y) : p;
}

/** Corrigé d'une intégrale « d'abord en y, puis en x ». */
function corrigeEnYPuisX(f: Polynome, a: number, b: number, bas: Polynome, haut: Polynome): { texte: string; valeur: Fraction } {
  const Fy = f.primitive('y');
  const interieur = f.integrer('y', bas, haut);
  const valeur = interieur.integrer('x', a, b).constante();
  const texte = [
    '**Étape 1 — intégrale intérieure** (par rapport à $y$, $x$ est fixé). Une primitive en $y$ est :',
    bloc(`\\int ${paren(f)}\\,dy = ${Fy.toTex()}`),
    `Entre $y = ${bas.toTex()}$ et $y = ${haut.toTex()}$, on obtient (en développant) :`,
    bloc(`\\int_{${bas.toTex()}}^{${haut.toTex()}} ${paren(f)}\\,dy = ${interieur.toTex()}`),
    '**Étape 2 — intégrale extérieure** (par rapport à $x$) :',
    bloc(`\\int_{${a}}^{${b}} \\left(${interieur.toTex()}\\right)dx = \\left[${interieur.primitive('x').toTex()}\\right]_{${a}}^{${b}} = ${valeur.toTex()}`),
  ].join('\n\n');
  return { texte, valeur };
}

function paren(p: Polynome): string {
  return p.monomes().length > 1 ? `\\left(${p.toTex()}\\right)` : p.toTex();
}

// ---------- 1. Rectangle ----------

const rectangle: Generateur = {
  id: 'int-rectangle',
  chapitre: CH,
  titre: 'Intégrale double sur un rectangle',
  niveau: 1,
  description: 'Fubini : intégrer en y, puis en x.',
  denominateurMax: 12,
  generer(graine) {
    const rng = creerRng(graine);
    const f = petitPoly(rng, rng.int(2, 3));
    const a = rng.int(-1, 1);
    const b = a + rng.int(1, 2);
    const c = rng.int(0, 1);
    const d = c + rng.int(1, 2);
    const { texte, valeur } = corrigeEnYPuisX(f, a, b, Polynome.cst(c), Polynome.cst(d));
    return {
      titre: `$\\iint (${f.toTex()})$ sur $[${a}, ${b}] \\times [${c}, ${d}]$`,
      enonce: `Calculer $\\displaystyle\\iint_{\\mathcal{R}} \\left(${f.toTex()}\\right)dx\\,dy$ avec $\\mathcal{R} = [${a}, ${b}] \\times [${c}, ${d}]$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'numerique', valeur: valeur.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `I(I(${f.toExpr()}, y, ${c}, ${d}, 2), x, ${a}, ${b}, 2)` },
        },
      ],
      indices: [
        `Fubini : $\\displaystyle\\int_{${a}}^{${b}}\\left(\\int_{${c}}^{${d}} f(x, y)\\,dy\\right)dx$. Dans l'intégrale intérieure, $x$ est une constante.`,
        'Intègre terme par terme : $\\int y\\,dy = \\frac{y^2}{2}$, $\\int x\\,dy = xy$ (car $x$ est constant).',
      ],
      corrige: texte,
    };
  },
};

// ---------- 2. Domaine non rectangulaire ----------

const domaine: Generateur = {
  id: 'int-domaine',
  chapitre: CH,
  titre: 'Intégrale double sur un domaine',
  niveau: 2,
  description: 'Écrire les bornes (la borne intérieure dépend de x), puis intégrer.',
  denominateurMax: 60,
  generer(graine) {
    const rng = creerRng(graine);
    const f = petitPoly(rng, rng.int(1, 2), true);
    const famille = rng.int(0, 2);
    let a: number, b: number, bas: Polynome, haut: Polynome, description: string, dessin: string;
    if (famille === 0) {
      const m = rng.int(1, 2);
      a = 0;
      b = rng.int(1, 2);
      bas = Polynome.cst(0);
      haut = x.scale(m);
      description = `\\{(x, y) \\,;\\, 0 \\leq x \\leq ${b},\\ 0 \\leq y \\leq ${m === 1 ? '' : m}x\\}`;
      dessin = `C'est le triangle sous la droite $y = ${m === 1 ? '' : m}x$, au-dessus de l'axe des $x$, pour $0 \\leq x \\leq ${b}$.`;
    } else if (famille === 1) {
      const s = rng.int(1, 2);
      a = 0;
      b = s;
      bas = Polynome.cst(0);
      haut = Polynome.cst(s).sub(x);
      description = `\\{(x, y) \\,;\\, x \\geq 0,\\ y \\geq 0,\\ x + y \\leq ${s}\\}`;
      dessin = `C'est le triangle de sommets $(0, 0)$, $(${s}, 0)$, $(0, ${s})$ : pour $x$ fixé entre 0 et ${s}, $y$ va de 0 à $${s} - x$.`;
    } else {
      a = 0;
      b = 1;
      bas = x.pow(2);
      haut = x;
      description = '\\{(x, y) \\,;\\, 0 \\leq x \\leq 1,\\ x^2 \\leq y \\leq x\\}';
      dessin = 'C\'est la zone entre la parabole $y = x^2$ (en bas) et la droite $y = x$ (en haut), qui se coupent en $x = 0$ et $x = 1$.';
    }
    const { texte, valeur } = corrigeEnYPuisX(f, a, b, bas, haut);
    return {
      titre: `$\\iint (${f.toTex()})$ sur un domaine`,
      enonce: `Calculer $\\displaystyle\\iint_{\\mathcal{D}} \\left(${f.toTex()}\\right)dx\\,dy$ avec $\\mathcal{D} = ${description}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'numerique', valeur: valeur.toString() },
          verif: {
            type: 'analyse',
            definitions: {},
            variables: {},
            zeros: [],
            valeur: `I(I(${f.toExpr()}, y, ${bas.toExpr()}, ${haut.toExpr()}, 2), x, ${a}, ${b}, 2)`,
          },
        },
      ],
      indices: [
        'Dessine le domaine ! Pour $x$ fixé, de quelle courbe à quelle courbe va $y$ ?',
        `Bornes : $x$ de $${a}$ à $${b}$ (nombres), puis $y$ de $${bas.toTex()}$ à $${haut.toTex()}$.`,
        'Après l’intégrale intérieure, développe avant d’intégrer en $x$.',
      ],
      corrige: [`**Le domaine.** ${dessin}`, bloc(`I = \\int_{${a}}^{${b}}\\left(\\int_{${bas.toTex()}}^{${haut.toTex()}} ${paren(f)}\\,dy\\right)dx`), texte].join('\n\n'),
    };
  },
};

// ---------- 3. Aire entre une parabole et une droite ----------

const aire: Generateur = {
  id: 'int-aire',
  chapitre: CH,
  titre: 'Aire entre une parabole et une droite',
  niveau: 1,
  description: 'Trouver les points d’intersection, puis intégrer (haut − bas).',
  denominateurMax: 6,
  generer(graine) {
    const rng = creerRng(graine);
    const alpha = rng.int(-3, 1);
    const beta = alpha + rng.int(1, 4);
    const s = alpha + beta;
    const t = -alpha * beta;
    const droite = x.scale(s).add(Polynome.cst(t));
    const parabole = x.pow(2);
    const ecart = droite.sub(parabole);
    const A = ecart.integrer('x', alpha, beta).constante();
    const milieu = F(alpha + beta, 2);
    return {
      titre: `Aire entre $y = x^2$ et $y = ${droite.toTex()}$`,
      enonce: `Calculer l'aire du domaine compris entre la parabole $y = x^2$ et la droite $y = ${droite.toTex()}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'numerique', valeur: A.toString() },
          verif: { type: 'analyse', definitions: {}, variables: {}, zeros: [], valeur: `I(I(1, y, x^2, ${droite.toExpr()}, 2), x, ${alpha}, ${beta}, 2)` },
        },
      ],
      indices: [
        `Les courbes se coupent quand $x^2 = ${droite.toTex()}$ : résous cette équation du second degré.`,
        `Tu dois trouver $x = ${alpha}$ et $x = ${beta}$. Entre les deux, qui est au-dessus ? Teste en $x = ${milieu.toTex()}$.`,
        'Aire $= \\int_{x_1}^{x_2} (\\text{haut} - \\text{bas})\\,dx$.',
      ],
      corrige: [
        `**Intersections :** $x^2 = ${droite.toTex()} \\iff ${parabole.sub(droite).toTex()} = 0 \\iff (x ${alpha < 0 ? '+' : '-'} ${Math.abs(alpha)})(x ${beta < 0 ? '+' : '-'} ${Math.abs(beta)}) = 0$, donc $x = ${alpha}$ ou $x = ${beta}$.`,
        `Entre les deux, la **droite est au-dessus** (par exemple en $x = ${milieu.toTex()}$ : $${droite.valeur({ x: milieu }).toTex()} > ${milieu.mul(milieu).toTex()}$).`,
        '**Aire :**',
        bloc(
          `\\mathcal{A} = \\int_{${alpha}}^{${beta}} \\left(${ecart.toTex()}\\right)dx = \\left[${ecart.primitive('x').toTex()}\\right]_{${alpha}}^{${beta}} = ${A.toTex()}`,
        ),
      ].join('\n\n'),
    };
  },
};

// ---------- 4. Coordonnées polaires ----------

const polaire: Generateur = {
  id: 'int-polaire',
  chapitre: CH,
  titre: 'Intégrale en coordonnées polaires',
  niveau: 2,
  description: 'Disque, couronne ou quart de disque : r dr dθ.',
  generer(graine) {
    const rng = creerRng(graine);
    const r1 = rng.pick([0, 0, 1]);
    const r2 = r1 + rng.int(1, 2);
    const secteur = rng.pick([
      { angle: F(2), nom: '', theta: '0 \\leq \\theta \\leq 2\\pi', fin: '2\\pi', finExpr: '2*pi' },
      { angle: F(1), nom: ', $y \\geq 0$', theta: '0 \\leq \\theta \\leq \\pi', fin: '\\pi', finExpr: 'pi' },
      { angle: F(1, 2), nom: ', $x \\geq 0$, $y \\geq 0$', theta: '0 \\leq \\theta \\leq \\frac{\\pi}{2}', fin: '\\frac{\\pi}{2}', finExpr: 'pi/2' },
    ]);
    const fonction = rng.pick([
      { tex: '1', n: 1, expr: '1', enR: '1' },
      { tex: 'x^2 + y^2', n: 3, expr: 'r^2', enR: 'r^2' },
      { tex: '\\sqrt{x^2 + y^2}', n: 2, expr: 'r', enR: 'r' },
    ]);
    // ∫ r^n dr de r1 à r2
    const radial = F(r2 ** (fonction.n + 1) - r1 ** (fonction.n + 1), fonction.n + 1);
    const coef = radial.mul(secteur.angle); // résultat = coef × π
    const domaine = r1 === 0 ? `le disque de centre $O$ et de rayon ${r2}${secteur.nom}` : `la couronne $${r1} \\leq \\sqrt{x^2 + y^2} \\leq ${r2}$${secteur.nom}`;
    const resultatTex = coef.isInteger() ? `${coef.eq(F(1)) ? '' : coef.toTex()}\\pi` : `\\frac{${coef.n}\\pi}{${coef.d}}`;
    return {
      titre: `$\\iint ${fonction.tex}$ en polaires`,
      enonce: `Calculer $\\displaystyle\\iint_{\\mathcal{D}} ${fonction.tex}\\;dx\\,dy$ où $\\mathcal{D}$ est ${domaine}.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'numerique', expr: `${coef.toString()}*pi` },
          verif: {
            type: 'analyse',
            definitions: {},
            variables: {},
            zeros: [],
            valeur: `I(I(${fonction.expr}*r, r, ${r1}, ${r2}, 2), t, 0, ${secteur.finExpr}, 2)`,
          },
        },
      ],
      indices: [
        `En polaires : $${r1} \\leq r \\leq ${r2}$ et $${secteur.theta}$.`,
        `$${fonction.tex} = ${fonction.enR}$ en polaires, et surtout $dx\\,dy = r\\,dr\\,d\\theta$.`,
        'Les bornes sont des nombres : sépare en (intégrale en $\\theta$) × (intégrale en $r$).',
      ],
      corrige: [
        `**Polaires :** $x = r\\cos\\theta$, $y = r\\sin\\theta$, $dx\\,dy = r\\,dr\\,d\\theta$. Le domaine devient $${r1} \\leq r \\leq ${r2}$, $${secteur.theta}$, et $${fonction.tex} = ${fonction.enR}$.`,
        bloc(
          `I = \\int_0^{${secteur.fin}}\\left(\\int_{${r1}}^{${r2}} ${fonction.enR === '1' ? '' : fonction.enR + ' \\times '}r\\,dr\\right)d\\theta = ${secteur.fin} \\times \\left[\\frac{r^{${fonction.n + 1}}}{${fonction.n + 1}}\\right]_{${r1}}^{${r2}} = ${secteur.fin} \\times ${radial.toTex()} = ${resultatTex}`,
        ),
        fonction.n === 1 ? 'Ici $f = 1$ : c’est l’**aire** du domaine.' : 'N’oublie jamais le $r$ du jacobien : sans lui, le résultat serait faux.',
      ].join('\n\n'),
    };
  },
};

export const GENERATEURS_INTEGRALES: Generateur[] = [rectangle, domaine, aire, polaire];
