// Générateurs du chapitre « Opérateurs vectoriels » (champs polynomiaux, calculs exacts).
import { F } from '../lib/fraction.ts';
import { Polynome } from '../lib/polynome.ts';
import { creerRng, type Rng } from '../lib/rng.ts';
import type { Generateur } from './types.ts';

const CH = 'operateurs-vectoriels';
const XYZ = ['x', 'y', 'z'];
const bloc = (t: string) => `\n$$\n${t}\n$$\n`;
const DOMAINE = { x: [-2, 2] as [number, number], y: [-2, 2] as [number, number], z: [-2, 2] as [number, number] };
const grad = '\\overrightarrow{\\text{grad}}\\,f';
const rot = '\\overrightarrow{\\text{rot}}\\,\\vec V';

/** Polynôme aléatoire en x, y, z : `n` monômes distincts, degré total entre 1 et degMax. */
function poly3(rng: Rng, n: number, degMax: number): Polynome {
  const vus = new Set<string>();
  let p = new Polynome();
  while (vus.size < n) {
    const e = { x: rng.int(0, 2), y: rng.int(0, 2), z: rng.int(0, 2) };
    const d = e.x + e.y + e.z;
    const k = `${e.x}${e.y}${e.z}`;
    if (d === 0 || d > degMax || vus.has(k)) continue;
    vus.add(k);
    p = p.add(new Polynome([{ e, c: F(rng.intNonNul(-4, 4)) }]));
  }
  return p;
}

const t = (p: Polynome) => p.toTex(XYZ);
const ex = (p: Polynome) => p.toExpr(XYZ);
const champ = (V: Polynome[]) => `\\left(${V.map(t).join(',\\ ')}\\right)`;

// ---------- Gradient ----------

const gradient: Generateur = {
  id: 'ov-gradient',
  chapitre: CH,
  titre: 'Gradient d’un champ scalaire',
  niveau: 1,
  description: 'Les trois dérivées partielles, rangées dans un vecteur.',
  generer(graine) {
    const rng = creerRng(graine);
    let f: Polynome;
    do f = poly3(rng, 3, 3);
    while (f.variables().length < 3);
    const G = XYZ.map((v) => f.derive(v));
    return {
      titre: `Gradient de $${t(f)}$`,
      enonce: `Calculer le gradient de $f(x, y, z) = ${t(f)}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: G.map(ex), noms: ['\\frac{\\partial f}{\\partial x}', '\\frac{\\partial f}{\\partial y}', '\\frac{\\partial f}{\\partial z}'], variables: XYZ, domaine: {}, constante: false },
          verif: { type: 'analyse', definitions: { f: ex(f) }, variables: DOMAINE, zeros: ['R1 - D(f, x)', 'R2 - D(f, y)', 'R3 - D(f, z)'] },
        },
      ],
      indices: [
        `$${grad} = \\left(\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}, \\frac{\\partial f}{\\partial z}\\right)$.`,
        'Pour chaque dérivée, les deux autres variables sont des constantes.',
      ],
      corrige: [
        'On dérive par rapport à chaque variable (les deux autres sont constantes) :',
        bloc(`${grad} = \\begin{pmatrix} ${G.map(t).join(' \\\\ ')} \\end{pmatrix}`),
      ].join('\n\n'),
    };
  },
};

// ---------- Divergence ----------

const divergence: Generateur = {
  id: 'ov-divergence',
  chapitre: CH,
  titre: 'Divergence d’un champ de vecteurs',
  niveau: 1,
  description: '∂P/∂x + ∂Q/∂y + ∂R/∂z : un nombre.',
  generer(graine) {
    const rng = creerRng(graine);
    const V = [poly3(rng, 2, 3), poly3(rng, 2, 3), poly3(rng, 2, 3)];
    const morceaux = V.map((c, i) => c.derive(XYZ[i]));
    const div = morceaux.reduce((s, p) => s.add(p), new Polynome());
    return {
      titre: `Divergence de $${champ(V)}$`,
      enonce: `Calculer $\\text{div}\\,\\vec V$ pour $\\vec V(x, y, z) = ${champ(V)}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: [ex(div)], noms: ['\\text{div}\\,\\vec V'], variables: XYZ, domaine: {}, constante: false },
          verif: { type: 'analyse', definitions: { P: ex(V[0]), Q: ex(V[1]), W: ex(V[2]) }, variables: DOMAINE, zeros: ['R - (D(P, x) + D(Q, y) + D(W, z))'] },
        },
      ],
      indices: [
        '$\\text{div}\\,\\vec V = \\frac{\\partial \\mathbf{P}}{\\partial x} + \\frac{\\partial \\mathbf{Q}}{\\partial y} + \\frac{\\partial \\mathbf{R}}{\\partial z}$.',
        'Chaque composante se dérive par rapport à **sa** variable : la 1re par rapport à $x$, etc.',
      ],
      corrige: [
        `$\\mathbf{P} = ${t(V[0])}$, $\\mathbf{Q} = ${t(V[1])}$, $\\mathbf{R} = ${t(V[2])}$.`,
        bloc(
          `\\frac{\\partial \\mathbf{P}}{\\partial x} = ${t(morceaux[0])} \\qquad \\frac{\\partial \\mathbf{Q}}{\\partial y} = ${t(morceaux[1])} \\qquad \\frac{\\partial \\mathbf{R}}{\\partial z} = ${t(morceaux[2])}`,
        ),
        bloc(`\\text{div}\\,\\vec V = ${t(div)}`),
      ].join('\n\n'),
    };
  },
};

// ---------- Rotationnel ----------

const rotationnel: Generateur = {
  id: 'ov-rotationnel',
  chapitre: CH,
  titre: 'Rotationnel d’un champ de vecteurs',
  niveau: 2,
  description: '(∂R/∂y − ∂Q/∂z ; ∂P/∂z − ∂R/∂x ; ∂Q/∂x − ∂P/∂y).',
  generer(graine) {
    const rng = creerRng(graine);
    const V = [poly3(rng, 2, 3), poly3(rng, 2, 3), poly3(rng, 2, 3)];
    const [P, Q, R] = V;
    const d = {
      Ry: R.derive('y'), Qz: Q.derive('z'), Pz: P.derive('z'), Rx: R.derive('x'), Qx: Q.derive('x'), Py: P.derive('y'),
    };
    const rv = [d.Ry.sub(d.Qz), d.Pz.sub(d.Rx), d.Qx.sub(d.Py)];
    return {
      titre: `Rotationnel de $${champ(V)}$`,
      enonce: `Calculer $${rot}$ pour $\\vec V(x, y, z) = ${champ(V)}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: rv.map(ex), noms: ['(\\text{rot}\\,\\vec V)_x', '(\\text{rot}\\,\\vec V)_y', '(\\text{rot}\\,\\vec V)_z'], variables: XYZ, domaine: {}, constante: false },
          verif: {
            type: 'analyse',
            definitions: { P: ex(P), Q: ex(Q), W: ex(R) },
            variables: DOMAINE,
            zeros: ['R1 - (D(W, y) - D(Q, z))', 'R2 - (D(P, z) - D(W, x))', 'R3 - (D(Q, x) - D(P, y))'],
          },
        },
      ],
      indices: [
        '1re composante : $\\partial_y\\mathbf{R} - \\partial_z\\mathbf{Q}$ ; 2e : $\\partial_z\\mathbf{P} - \\partial_x\\mathbf{R}$ ; 3e : $\\partial_x\\mathbf{Q} - \\partial_y\\mathbf{P}$.',
        'Calcule d’abord les 6 dérivées dont tu as besoin, puis assemble.',
      ],
      corrige: [
        `$\\mathbf{P} = ${t(P)}$, $\\mathbf{Q} = ${t(Q)}$, $\\mathbf{R} = ${t(R)}$. Les 6 dérivées utiles :`,
        bloc(
          `\\partial_y\\mathbf{R} = ${t(d.Ry)},\\ \\partial_z\\mathbf{Q} = ${t(d.Qz)},\\ \\partial_z\\mathbf{P} = ${t(d.Pz)},\\ \\partial_x\\mathbf{R} = ${t(d.Rx)},\\ \\partial_x\\mathbf{Q} = ${t(d.Qx)},\\ \\partial_y\\mathbf{P} = ${t(d.Py)}`,
        ),
        bloc(`${rot} = \\begin{pmatrix} ${rv.map(t).join(' \\\\ ')} \\end{pmatrix}`),
      ].join('\n\n'),
    };
  },
};

// ---------- Laplacien ----------

const laplacien: Generateur = {
  id: 'ov-laplacien',
  chapitre: CH,
  titre: 'Laplacien d’un champ scalaire',
  niveau: 1,
  description: 'Somme des trois dérivées secondes « pures ».',
  generer(graine) {
    const rng = creerRng(graine);
    let f: Polynome;
    do f = poly3(rng, 3, 4);
    while (f.variables().length < 2);
    const sec = XYZ.map((v) => f.derive(v).derive(v));
    const L = sec.reduce((s, p) => s.add(p), new Polynome());
    return {
      titre: `Laplacien de $${t(f)}$`,
      enonce: `Calculer le laplacien de $f(x, y, z) = ${t(f)}$.`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: [ex(L)], noms: ['\\Delta f'], variables: XYZ, domaine: {}, constante: false },
          verif: { type: 'analyse', definitions: { f: ex(f) }, variables: DOMAINE, zeros: ['R - (D(D(f, x), x) + D(D(f, y), y) + D(D(f, z), z))'], tolerance: 1e-5 },
        },
      ],
      indices: [
        '$\\Delta f = \\frac{\\partial^2 f}{\\partial x^2} + \\frac{\\partial^2 f}{\\partial y^2} + \\frac{\\partial^2 f}{\\partial z^2}$ : pas de dérivée croisée.',
        'Dérive deux fois de suite par rapport à $x$, puis deux fois par rapport à $y$, puis à $z$.',
      ],
      corrige: [
        bloc(
          `\\frac{\\partial^2 f}{\\partial x^2} = ${t(sec[0])} \\qquad \\frac{\\partial^2 f}{\\partial y^2} = ${t(sec[1])} \\qquad \\frac{\\partial^2 f}{\\partial z^2} = ${t(sec[2])}`,
        ),
        bloc(`\\Delta f = ${t(L)}`),
      ].join('\n\n'),
    };
  },
};

// ---------- Potentiel ----------

const potentiel: Generateur = {
  id: 'ov-potentiel',
  chapitre: CH,
  titre: 'Retrouver un potentiel scalaire',
  niveau: 2,
  description: 'Le rotationnel est nul : intégrer une composante après l’autre.',
  generer(graine) {
    const rng = creerRng(graine);
    let f: Polynome;
    do f = poly3(rng, 3, 3);
    while (f.variables().length < 3);
    const [P, Q, R] = XYZ.map((v) => f.derive(v));
    // Méthode du cours, étape par étape.
    const A = P.primitive('x');
    const hy = Q.sub(A.derive('y'));
    const B = hy.primitive('y');
    const kz = R.sub(A.add(B).derive('z'));
    const C = kz.primitive('z');
    const pot = A.add(B).add(C);
    return {
      titre: `Potentiel de $${champ([P, Q, R])}$`,
      enonce: `Le champ $\\vec V = ${champ([P, Q, R])}$ a un rotationnel nul. Trouver un potentiel scalaire $f$ tel que $\\overrightarrow{\\text{grad}}\\,f = \\vec V$ (à une constante près).`,
      questions: [
        {
          id: 'q1',
          reponse: { type: 'expression', attendus: [ex(pot)], noms: ['f'], variables: XYZ, domaine: {}, constante: true },
          verif: {
            type: 'analyse',
            definitions: { P: ex(P), Q: ex(Q), W: ex(R) },
            variables: DOMAINE,
            zeros: ['D(R, x) - P', 'D(R, y) - Q', 'D(R, z) - W'],
          },
        },
      ],
      indices: [
        `$\\frac{\\partial f}{\\partial x} = ${t(P)}$ : intègre par rapport à $x$, en ajoutant une « constante » $h(y, z)$.`,
        'Dérive ton résultat par rapport à $y$ et compare avec la 2e composante pour trouver $h$.',
        'Termine avec la 3e composante, puis vérifie en recalculant le gradient.',
      ],
      corrige: [
        `**1.** $\\frac{\\partial f}{\\partial x} = ${t(P)}$, donc $f = ${t(A)} + h(y, z)$.`,
        `**2.** $\\frac{\\partial f}{\\partial y} = ${t(A.derive('y'))} + \\frac{\\partial h}{\\partial y}$ doit valoir $${t(Q)}$, donc $\\frac{\\partial h}{\\partial y} = ${t(hy)}$ et $h = ${t(B)} + k(z)$.`,
        `**3.** $\\frac{\\partial f}{\\partial z} = ${t(A.add(B).derive('z'))} + k'(z)$ doit valoir $${t(R)}$, donc $k'(z) = ${t(kz)}$ et $k(z) = ${t(C)} + C$.`,
        bloc(`f(x, y, z) = ${t(pot)} + C`),
        '**Vérification :** en dérivant $f$ par rapport à $x$, $y$ et $z$, on retrouve bien les trois composantes de $\\vec V$. ✔',
      ].join('\n\n'),
    };
  },
};

export const GENERATEURS_OPERATEURS: Generateur[] = [gradient, divergence, rotationnel, laplacien, potentiel];
