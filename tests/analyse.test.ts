// Tests du moteur d'expressions (saisie des réponses + vérifications numériques).
import { describe, expect, it } from 'vitest';
import { evaluer, lire, memesFonctions, valeurNumerique, versLatex } from '../src/lib/analyse.ts';
import { corriger, corrigerNombre } from '../src/lib/correction.ts';
import { Polynome } from '../src/lib/polynome.ts';

const proche = (a: number, b: number, tol = 1e-8) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('lecture des saisies', () => {
  it('comprend la multiplication implicite et les écritures courantes', () => {
    const v = ['x', 'y'];
    const f = lire('2xy+3', v);
    proche(evaluer(f, { x: 2, y: 5 }), 23);
    proche(evaluer(lire('x²y - 3x', v), { x: 2, y: 1 }), -2);
    proche(evaluer(lire('e^(2x)', v), { x: 1, y: 0 }), Math.exp(2));
    proche(evaluer(lire('sin x cos(y)', v), { x: 1, y: 2 }), Math.sin(1) * Math.cos(2));
    proche(evaluer(lire('-x^2', v), { x: 3, y: 0 }), -9);
    proche(evaluer(lire('(x+1)(y-1)', v), { x: 2, y: 4 }), 9);
    proche(evaluer(lire('0,5x', v), { x: 4, y: 0 }), 2);
  });
  it('refuse une variable qui n’existe pas', () => {
    expect(() => lire('2xz', ['x', 'y'])).toThrow();
  });
  it('calcule des valeurs exactes', () => {
    proche(valeurNumerique('pi/3'), Math.PI / 3);
    proche(valeurNumerique('4ln(2) - 11/4'), 4 * Math.log(2) - 2.75);
    proche(valeurNumerique('sqrt(2)'), Math.SQRT2);
  });
  it('écrit ce qu’il a compris en LaTeX', () => {
    expect(versLatex(lire('2xy+3', ['x', 'y']))).toBe('2 x y + 3');
  });
});

describe('comparaison de fonctions', () => {
  it('reconnaît deux écritures d’une même fonction', () => {
    const v = ['x', 'y'];
    expect(memesFonctions(lire('2x*y+3', v), lire('3 + 2yx', v), v)).toBe(true);
    expect(memesFonctions(lire('2x*y+3', v), lire('2xy', v), v)).toBe(false);
    expect(memesFonctions(lire('x^2', ['x']), lire('x^2 + 7', ['x']), ['x'], {}, true)).toBe(true);
  });
  it('corrige une réponse « expression »', () => {
    const r = { type: 'expression' as const, attendus: ['2*x*y + 3', 'x^2 + 2*y'], variables: ['x', 'y'], domaine: {}, constante: false };
    expect(corriger(r, ['3+2xy', 'x^2+2y']).etat).toBe('juste');
    expect(corriger(r, ['3+2xy', 'x^2+y']).etat).toBe('faux');
    expect(corriger(r, ['3+2xy', 'x^2+2w']).etat).toBe('invalide');
  });
  it('accepte une valeur exacte ou bien arrondie pour un nombre irrationnel', () => {
    expect(corrigerNombre('pi/3', 0, undefined, 'pi/3')).toBe('juste');
    expect(corrigerNombre('1,047', 0, undefined, 'pi/3')).toBe('juste');
    expect(corrigerNombre('1,04', 0, undefined, 'pi/3')).toBe('faux');
    expect(corrigerNombre('2/2', 1)).toBe('juste');
  });
});

describe('polynômes exacts', () => {
  const x = Polynome.v('x');
  const y = Polynome.v('y');
  it('dérive et écrit proprement', () => {
    const f = x.pow(2).mul(y).add(y.pow(2)).add(x.scale(3)); // x²y + y² + 3x
    expect(f.derive('x').toTex()).toBe('2xy + 3');
    expect(f.derive('y').toTex()).toBe('x^{2} + 2y');
    expect(f.derive('x').toExpr()).toBe('2*x*y + 3');
  });
  it('calcule des intégrales doubles exactes (exemples du cours)', () => {
    // Exemple 3.12 : ∫₁⁴ ∫_{x²−4x}^{−x²+6x−5} (3x − 2y + 1) dy dx = 153
    const f = x.scale(3).sub(y.scale(2)).add(Polynome.cst(1));
    const u = x.pow(2).sub(x.scale(4));
    const v = x.pow(2).scale(-1).add(x.scale(6)).sub(Polynome.cst(5));
    expect(f.integrer('y', u, v).integrer('x', 1, 4).constante().toString()).toBe('153');
    // ∬ (x² + y²) sur le triangle 0 ≤ x ≤ 1, 0 ≤ y ≤ 1 − x : 1/6
    const g = x.pow(2).add(y.pow(2));
    expect(g.integrer('y', 0, Polynome.cst(1).sub(x)).integrer('x', 0, 1).constante().toString()).toBe('1/6');
  });
});

describe('outils numériques de vérification', () => {
  it('dérive, intègre et évalue', () => {
    proche(evaluer(lire('D(x^3, x)'), { x: 2 }), 12, 1e-7);
    proche(evaluer(lire('D(D(sin(x), x), x)'), { x: 1 }), -Math.sin(1), 1e-6);
    proche(evaluer(lire('I(x^2, x, 0, 3)')), 9);
    proche(evaluer(lire('I(I(x*y + y^2 + 1, y, 0, 3), x, 1, 2)')), 75 / 4, 1e-9); // Fubini, exemple 3.8
    proche(evaluer(lire('at(x^2 + 1, x, 3)')), 10);
  });
  it('reproduit les méthodes numériques du cours (∫₀⁵ e^sin x)', () => {
    proche(evaluer(lire('rectangles(exp(sin(x)), x, 0, 5, 5)')), 7.2263, 1e-4);
    proche(evaluer(lire('trapezes(exp(sin(x)), x, 0, 5, 5)')), 7.1147, 1e-4);
    proche(evaluer(lire('simpson(exp(sin(x)), x, 0, 5, 4)')), 7.3387, 1e-4);
  });
  it('fait des pas d’Euler et de Runge-Kutta', () => {
    // y' = y, y(0) = 1 : Euler h=0.1, 10 pas = 1.1^10 ; RK4 ≈ e
    proche(evaluer(lire('euler(y, t, y, 0, 1, 0.1, 10)')), 1.1 ** 10);
    proche(evaluer(lire('rk4(y, t, y, 0, 1, 0.1, 10)')), Math.E, 1e-5);
  });
});
