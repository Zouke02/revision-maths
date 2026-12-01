// Expressions réelles (fonctions de x, y, z, t…) : lecture, évaluation numérique, écriture LaTeX.
// Sert à corriger les réponses du type « 2xy + 3 » ou « pi/3 », et à vérifier le contenu
// (dérivées, intégrales, équations différentielles, méthodes numériques) par le calcul.

export type Noeud =
  | { t: 'nb'; v: number }
  | { t: 'var'; n: string }
  | { t: 'un'; op: '-'; a: Noeud }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Noeud; b: Noeud }
  | { t: 'app'; f: string; args: Noeud[] };

const FONCTIONS_1: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ceil: Math.ceil,
  floor: Math.floor,
  arctan: Math.atan,
  atan: Math.atan,
  arcsin: Math.asin,
  asin: Math.asin,
  arccos: Math.acos,
  acos: Math.acos,
  sgn: (x: number) => (Math.abs(x) < 1e-9 ? 0 : Math.sign(x)),
  sh: Math.sinh,
  ch: Math.cosh,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
};

/** Fonctions spéciales (leurs arguments sont des expressions, évaluées à la demande). */
const SPECIALES = new Set([
  'D', // D(expr, x) : dérivée de expr par rapport à x
  'at', // at(expr, x, valeur) : expr évaluée en x = valeur
  'I', // I(expr, x, a, b) : intégrale de a à b
  'rectangles', // rectangles(expr, x, a, b, n) : point milieu
  'trapezes',
  'simpson',
  'euler', // euler(f, t, y, t0, y0, h, n) : y_n pour y' = f(t, y)
  'heun',
  'pointmilieu',
  'rk4',
  'nature', // nature(f, x, y, x0, y0) : 1 minimum, -1 maximum, 0 pas d'extremum, 0.5 on ne peut pas conclure
]);

const CONSTANTES: Record<string, number> = { pi: Math.PI, e: Math.E };

export function estNomConnu(n: string): boolean {
  return n in FONCTIONS_1 || SPECIALES.has(n) || n in CONSTANTES;
}

// ---------- Lecture ----------

type Jeton = { t: 'nb'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

function decouper(src: string, variables: string[] | null): Jeton[] {
  const s = src
    .replace(/[−–]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
  const jetons: Jeton[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      // En saisie, « 0,5 » est un nombre décimal ; dans le contenu, la virgule sépare les arguments.
      while (j < s.length && (/[0-9.]/.test(s[j]) || (variables !== null && s[j] === ',' && /[0-9]/.test(s[j + 1] ?? '')))) j++;
      const brut = s.slice(i, j).replace(',', '.');
      const v = Number(brut);
      if (Number.isNaN(v)) throw new Error(`Nombre illisible « ${brut} »`);
      jetons.push({ t: 'nb', v });
      i = j;
      continue;
    }
    if (/[A-Za-z_αβγλθφψωμε]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-z0-9_αβγλθφψωμε']/.test(s[j])) j++;
      const mot = s.slice(i, j);
      i = j;
      if (estNomConnu(mot) || variables === null || variables.includes(mot)) {
        jetons.push({ t: 'id', v: mot });
        continue;
      }
      // Mot inconnu tapé par l'utilisateur : « xy » = x × y, « xsin » = x × sin…
      let k = 0;
      while (k < mot.length) {
        const fonction = Object.keys(FONCTIONS_1)
          .concat(Object.keys(CONSTANTES))
          .sort((a, b) => b.length - a.length)
          .find((f) => mot.startsWith(f, k));
        if (fonction) { jetons.push({ t: 'id', v: fonction }); k += fonction.length; continue; }
        const lettre = mot[k];
        if (/[0-9]/.test(lettre)) {
          let l = k;
          while (l < mot.length && /[0-9]/.test(mot[l])) l++;
          jetons.push({ t: 'nb', v: Number(mot.slice(k, l)) });
          k = l;
          continue;
        }
        if (!variables.includes(lettre)) throw new Error(`« ${lettre} » n’est pas une variable de l’exercice`);
        jetons.push({ t: 'id', v: lettre });
        k++;
      }
      continue;
    }
    if ('+-*/^(),'.includes(c)) { jetons.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`Caractère inattendu « ${c} »`);
  }
  return jetons;
}

class Lecteur {
  private p = 0;
  private readonly j: Jeton[];
  constructor(j: Jeton[]) {
    this.j = j;
  }
  private voir() {
    return this.j[this.p];
  }
  private op(v: string) {
    const x = this.voir();
    return x?.t === 'op' && x.v === v;
  }
  tout(): Noeud {
    const n = this.somme();
    if (this.p < this.j.length) throw new Error('Expression mal formée (parenthèse ou opérateur en trop ?)');
    return n;
  }
  private somme(): Noeud {
    let n = this.produit();
    while (this.op('+') || this.op('-')) {
      const o = (this.j[this.p++] as { v: '+' | '-' }).v;
      n = { t: 'bin', op: o, a: n, b: this.produit() };
    }
    return n;
  }
  private debutFacteur() {
    const x = this.voir();
    return !!x && (x.t === 'nb' || x.t === 'id' || (x.t === 'op' && x.v === '('));
  }
  private produit(): Noeud {
    let n = this.unaire();
    for (;;) {
      if (this.op('*') || this.op('/')) {
        const o = (this.j[this.p++] as { v: '*' | '/' }).v;
        n = { t: 'bin', op: o, a: n, b: this.unaire() };
      } else if (this.debutFacteur()) {
        n = { t: 'bin', op: '*', a: n, b: this.puissance() };
      } else return n;
    }
  }
  private unaire(): Noeud {
    if (this.op('-')) { this.p++; return { t: 'un', op: '-', a: this.unaire() }; }
    if (this.op('+')) { this.p++; return this.unaire(); }
    return this.puissance();
  }
  private puissance(): Noeud {
    const base = this.primaire();
    if (this.op('^')) {
      this.p++;
      return { t: 'bin', op: '^', a: base, b: this.unaire() };
    }
    return base;
  }
  private primaire(): Noeud {
    const x = this.voir();
    if (!x) throw new Error('Expression incomplète');
    if (x.t === 'nb') { this.p++; return { t: 'nb', v: x.v }; }
    if (x.t === 'id') {
      this.p++;
      if (x.v in CONSTANTES) {
        // « e^x » est lu comme exp(x).
        return { t: 'nb', v: CONSTANTES[x.v] };
      }
      if (x.v in FONCTIONS_1 || SPECIALES.has(x.v)) {
        if (this.op('(')) {
          this.p++;
          const args: Noeud[] = [this.somme()];
          while (this.op(',')) { this.p++; args.push(this.somme()); }
          if (!this.op(')')) throw new Error('Parenthèse fermante manquante');
          this.p++;
          if (this.op('^') && x.v in FONCTIONS_1) {
            // sin(x)^2
            this.p++;
            return { t: 'bin', op: '^', a: { t: 'app', f: x.v, args }, b: this.unaire() };
          }
          return { t: 'app', f: x.v, args };
        }
        if (SPECIALES.has(x.v)) throw new Error(`${x.v} doit être suivi de parenthèses`);
        // « sin x », « ln 2 » : la fonction s'applique au facteur suivant.
        return { t: 'app', f: x.v, args: [this.puissance()] };
      }
      return { t: 'var', n: x.v };
    }
    if (x.v === '(') {
      this.p++;
      const n = this.somme();
      if (!this.op(')')) throw new Error('Parenthèse fermante manquante');
      this.p++;
      return n;
    }
    throw new Error(`Symbole inattendu « ${x.v} »`);
  }
}

/**
 * Lit une expression.
 * @param variables variables permises (saisie de l'utilisateur : « xy » est alors lu x × y).
 *                  null = mode contenu : tout nom est accepté tel quel (f, R1, alpha…).
 */
export function lire(src: string, variables: string[] | null = null): Noeud {
  if (!src.trim()) throw new Error('Expression vide');
  return new Lecteur(decouper(src, variables)).tout();
}

// ---------- Évaluation ----------

export type Env = Record<string, number | Noeud>;

const GL_X = [
  -0.9739065285171717, -0.8650633666889845, -0.6794095682990244, -0.4333953941292472, -0.1488743389816312,
  0.1488743389816312, 0.4333953941292472, 0.6794095682990244, 0.8650633666889845, 0.9739065285171717,
];
const GL_W = [
  0.0666713443086881, 0.1494513491505806, 0.219086362515982, 0.2692667193099963, 0.2955242247147529,
  0.2955242247147529, 0.2692667193099963, 0.219086362515982, 0.1494513491505806, 0.0666713443086881,
];

function nomVar(n: Noeud, quoi: string): string {
  if (n.t !== 'var') throw new Error(`${quoi} : le 2e argument doit être un nom de variable`);
  return n.n;
}

export function evaluer(n: Noeud, env: Env = {}): number {
  switch (n.t) {
    case 'nb':
      return n.v;
    case 'var': {
      const v = env[n.n];
      if (v === undefined) throw new Error(`Variable « ${n.n} » sans valeur`);
      return typeof v === 'number' ? v : evaluer(v, env);
    }
    case 'un':
      return -evaluer(n.a, env);
    case 'bin': {
      const a = evaluer(n.a, env);
      const b = evaluer(n.b, env);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': return Math.pow(a, b);
      }
      break;
    }
    case 'app':
      return appliquer(n.f, n.args, env);
  }
  throw new Error('Nœud inconnu');
}

function appliquer(f: string, args: Noeud[], env: Env): number {
  const ev = (k: number, e: Env = env) => evaluer(args[k], e);
  if (f in FONCTIONS_1) return FONCTIONS_1[f](ev(0));
  switch (f) {
    case 'D': {
      const x = nomVar(args[1], 'D');
      const x0 = ev(1);
      const h = 1e-3 * Math.max(1, Math.abs(x0));
      const g = (d: number) => evaluer(args[0], { ...env, [x]: x0 + d });
      return (8 * (g(h) - g(-h)) - (g(2 * h) - g(-2 * h))) / (12 * h);
    }
    case 'at': {
      const x = nomVar(args[1], 'at');
      return evaluer(args[0], { ...env, [x]: ev(2) });
    }
    case 'nature': {
      // Critère du cours : rt − s² au point critique (x0, y0).
      const x = nomVar(args[1], 'nature');
      const y = nomVar(args[2], 'nature');
      const x0 = ev(3);
      const y0 = ev(4);
      const h = 1e-3;
      const g = (a: number, b: number) => evaluer(args[0], { ...env, [x]: x0 + a, [y]: y0 + b });
      const c = g(0, 0);
      const r = (g(h, 0) - 2 * c + g(-h, 0)) / (h * h);
      const t = (g(0, h) - 2 * c + g(0, -h)) / (h * h);
      const s = (g(h, h) - g(h, -h) - g(-h, h) + g(-h, -h)) / (4 * h * h);
      const delta = r * t - s * s;
      const echelle = 1e-4 * (1 + Math.abs(r * t) + s * s);
      if (Math.abs(delta) < echelle) return 0.5;
      if (delta < 0) return 0;
      return r > 0 ? 1 : -1;
    }
    case 'I': {
      const x = nomVar(args[1], 'I');
      const a = ev(2);
      const b = ev(3);
      const morceaux = args[4] ? Math.round(ev(4)) : 12;
      const h = (b - a) / morceaux;
      let s = 0;
      for (let k = 0; k < morceaux; k++) {
        const m = a + (k + 0.5) * h;
        for (let i = 0; i < 10; i++) s += GL_W[i] * evaluer(args[0], { ...env, [x]: m + (GL_X[i] * h) / 2 });
      }
      return (s * h) / 2;
    }
    case 'rectangles':
    case 'trapezes':
    case 'simpson': {
      const x = nomVar(args[1], f);
      const a = ev(2);
      const b = ev(3);
      const n = Math.round(ev(4));
      const h = (b - a) / n;
      const g = (t: number) => evaluer(args[0], { ...env, [x]: t });
      let s = 0;
      if (f === 'rectangles') for (let i = 0; i < n; i++) s += g(a + (i + 0.5) * h);
      if (f === 'trapezes') {
        s = (g(a) + g(b)) / 2;
        for (let i = 1; i < n; i++) s += g(a + i * h);
      }
      if (f === 'simpson') {
        if (n % 2) throw new Error('Simpson : n doit être pair');
        s = g(a) + g(b);
        for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
        return (s * h) / 3;
      }
      return s * h;
    }
    case 'euler':
    case 'heun':
    case 'pointmilieu':
    case 'rk4': {
      const tv = nomVar(args[1], f);
      const yv = nomVar(args[2], f);
      let t = ev(3);
      let y = ev(4);
      const h = ev(5);
      const n = Math.round(ev(6));
      const F = (tt: number, yy: number) => evaluer(args[0], { ...env, [tv]: tt, [yv]: yy });
      for (let k = 0; k < n; k++) {
        if (f === 'euler') y = y + h * F(t, y);
        else if (f === 'heun') {
          const p1 = F(t, y);
          const p2 = F(t + h, y + h * p1);
          y = y + (h / 2) * (p1 + p2);
        } else if (f === 'pointmilieu') y = y + h * F(t + h / 2, y + (h / 2) * F(t, y));
        else {
          const p1 = F(t, y);
          const p2 = F(t + h / 2, y + (p1 * h) / 2);
          const p3 = F(t + h / 2, y + (p2 * h) / 2);
          const p4 = F(t + h, y + p3 * h);
          y = y + (h * (p1 + 2 * p2 + 2 * p3 + p4)) / 6;
        }
        t += h;
      }
      return y;
    }
  }
  throw new Error(`Fonction inconnue « ${f} »`);
}

/** Lit et évalue une expression sans variable (ex. « 4*ln(2) - 11/4 »). */
export function valeurNumerique(src: string): number {
  return evaluer(lire(src, []));
}

// ---------- Comparaison de deux fonctions ----------

/** Tirage pseudo-aléatoire fixe des points de test. */
function pointsDeTest(variables: string[], domaine: Record<string, [number, number]>, nb: number): Record<string, number>[] {
  let s = 987654321;
  const alea = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  return Array.from({ length: nb }, () =>
    Object.fromEntries(
      variables.map((v) => {
        const [a, b] = domaine[v] ?? [-2, 2];
        return [v, a + (b - a) * (0.05 + 0.9 * alea())];
      }),
    ),
  );
}

/**
 * Deux expressions sont-elles égales (comme fonctions) ?
 * On compare leurs valeurs en 12 points ; les points où l'expression attendue n'est pas définie sont ignorés.
 * @param aUneConstantePres accepte une différence constante (primitive, potentiel…).
 */
export function memesFonctions(
  a: Noeud,
  b: Noeud,
  variables: string[],
  domaine: Record<string, [number, number]> = {},
  aUneConstantePres = false,
): boolean {
  const pts = pointsDeTest(variables, domaine, 14);
  let ecartRef: number | null = null;
  let testes = 0;
  for (const p of pts) {
    const va = evaluer(a, p);
    if (!Number.isFinite(va)) continue;
    const vb = evaluer(b, p);
    if (!Number.isFinite(vb)) return false;
    let d = vb - va;
    if (aUneConstantePres) {
      if (ecartRef === null) ecartRef = d;
      d -= ecartRef;
    }
    if (Math.abs(d) > 1e-6 * (1 + Math.abs(va))) return false;
    testes++;
  }
  return testes >= 5;
}

// ---------- Écriture LaTeX (aperçu de ce qui a été compris) ----------

const PRIO: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };

function prio(n: Noeud): number {
  if (n.t === 'bin') return PRIO[n.op];
  if (n.t === 'un') return 3;
  return 5;
}

function nombreTex(v: number): string {
  if (Math.abs(v - Math.PI) < 1e-12) return '\\pi';
  if (Math.abs(v - Math.E) < 1e-12) return 'e';
  return String(v).replace('.', '{,}');
}

export function versLatex(n: Noeud): string {
  const par = (x: Noeud, p: number) => (prio(x) < p ? `\\left(${versLatex(x)}\\right)` : versLatex(x));
  switch (n.t) {
    case 'nb':
      return nombreTex(n.v);
    case 'var':
      return n.n.length > 1 ? `\\${n.n}` : n.n;
    case 'un':
      return `-${par(n.a, 3)}`;
    case 'bin':
      if (n.op === '/') return `\\frac{${versLatex(n.a)}}{${versLatex(n.b)}}`;
      if (n.op === '^') return `{${par(n.a, 5)}}^{${versLatex(n.b)}}`;
      if (n.op === '*') {
        const droite = par(n.b, 2);
        const besoinFois = n.b.t === 'nb' || (n.b.t === 'un') || /^[0-9]/.test(droite);
        return `${par(n.a, 2)}${besoinFois ? ' \\times ' : ' '}${droite}`;
      }
      return `${versLatex(n.a)} ${n.op} ${n.op === '-' ? par(n.b, 2) : versLatex(n.b)}`;
    case 'app': {
      const noms: Record<string, string> = { sqrt: '\\sqrt', ln: '\\ln', exp: '\\exp', sin: '\\sin', cos: '\\cos', tan: '\\tan' };
      if (n.f === 'sqrt') return `\\sqrt{${versLatex(n.args[0])}}`;
      if (n.f === 'abs') return `\\left|${versLatex(n.args[0])}\\right|`;
      if (n.f === 'exp') return `e^{${versLatex(n.args[0])}}`;
      return `${noms[n.f] ?? `\\operatorname{${n.f}}`}\\left(${n.args.map(versLatex).join(', ')}\\right)`;
    }
  }
}
