// Tests de la bibliothèque de calcul exact, sur des valeurs vérifiées à la main (diapos du cours).
import { describe, expect, it } from 'vitest';
import { corrigerNombre, corriger } from '../src/lib/correction.ts';
import { evaluer, construireEnvironnement, valeurEnTexte } from '../src/lib/expr.ts';
import { F, lireNombre } from '../src/lib/fraction.ts';
import * as m from '../src/lib/matrice.ts';

const txt = (A: m.Matrice) => m.versTexte(A);

describe('fractions', () => {
  it('simplifie et calcule exactement', () => {
    expect(F(6, 8).toString()).toBe('3/4');
    expect(F('1/3').add(F('1/6')).toString()).toBe('1/2');
    expect(F(-3, -6).toString()).toBe('1/2');
    expect(F('-0.25').toString()).toBe('-1/4');
    expect(F('3/4').toTex()).toBe('\\frac{3}{4}');
    expect(F('-3/4').toTex()).toBe('-\\frac{3}{4}');
  });

  it('lit les écritures tapées par l’utilisateur', () => {
    expect(lireNombre('−3')?.valeur.toString()).toBe('-3');
    expect(lireNombre(' 3 / 4 ')?.valeur.toString()).toBe('3/4');
    expect(lireNombre('0,75')?.valeur.toString()).toBe('3/4');
    expect(lireNombre('1.5')?.decimales).toBe(1);
    expect(lireNombre('abc')).toBeNull();
    expect(lireNombre('1/0')).toBeNull();
  });
});

describe('correction des réponses', () => {
  it('accepte les écritures exactes équivalentes', () => {
    expect(corrigerNombre('6/4', '3/2')).toBe('juste');
    expect(corrigerNombre('1,5', '3/2')).toBe('juste');
    expect(corrigerNombre('2', '3/2')).toBe('faux');
    expect(corrigerNombre('', '3/2')).toBe('vide');
    expect(corrigerNombre('x', '3/2')).toBe('invalide');
  });
  it('accepte un décimal correctement arrondi (au moins 2 décimales)', () => {
    expect(corrigerNombre('0.33', '1/3')).toBe('juste');
    expect(corrigerNombre('0.333', '1/3')).toBe('juste');
    expect(corrigerNombre('0.3', '1/3')).toBe('faux');
    expect(corrigerNombre('0.34', '1/3')).toBe('faux');
  });
  it('respecte une tolérance donnée', () => {
    expect(corrigerNombre('7.19', '7.1891', 0.01)).toBe('juste');
    expect(corrigerNombre('7.2', '7.1891', 0.001)).toBe('faux');
  });
  it('corrige une matrice case par case', () => {
    const r = corriger({ type: 'matrice', valeurs: [['1', '2'], ['3', '4']] }, [['1', '2'], ['3', '5']]);
    expect(r.etat).toBe('faux');
    expect(r.cases).toEqual([['juste', 'juste'], ['juste', 'faux']]);
  });
});

describe('matrices (exemples du cours)', () => {
  it('produit non commutatif (diapo 11)', () => {
    const A = m.M([[0, 1], [1, 1]]);
    const B = m.M([[1, 2], [1, 0]]);
    expect(txt(m.produit(A, B))).toEqual([['1', '0'], ['2', '2']]);
    expect(txt(m.produit(B, A))).toEqual([['2', '3'], ['0', '1']]);
  });
  it('produit 3×3 par 3×2 (diapo 12)', () => {
    const A = m.M([[1, 3, 2], [2, 0, 1], [1, 2, 0]]);
    const B = m.M([[1, 1], [2, 0], [0, 2]]);
    expect(txt(m.produit(A, B))).toEqual([['7', '5'], ['2', '4'], ['5', '1']]);
  });
  it('déterminant 3×3 (diapo 17) = 21', () => {
    expect(m.determinant(m.M([[3, 5, 6], [-1, 2, 2], [1, -1, 1]])).toString()).toBe('21');
  });
  it('cofacteurs et inverse (diapo 19)', () => {
    const A = m.M([[2, 1, 3], [1, 1, 1], [0, 0, 1]]);
    expect(txt(m.comatrice(A))).toEqual([['1', '-1', '0'], ['-1', '2', '0'], ['-2', '1', '1']]);
    expect(txt(m.inverse(A))).toEqual([['1', '-1', '-2'], ['-1', '2', '1'], ['0', '0', '1']]);
  });
  it('systèmes : matrice inverse, Gauss, Cramer (diapos 22, 24, 29)', () => {
    const r1 = m.resoudre(m.M([[2, 1, 3], [1, 1, 1], [0, 0, 1]]), m.V([2, 1, 3]));
    expect(r1.type === 'unique' && txt(r1.x)).toEqual([['-5'], ['3'], ['3']]);
    const r2 = m.resoudre(m.M([[1, 2, 2], [1, 3, -2], [3, 5, 8]]), m.V([2, -1, 8]));
    expect(r2.type === 'unique' && txt(r2.x)).toEqual([['3'], ['-1'], ['1/2']]);
    const A = m.M([[3, 5, 7], [2, 10, 6], [1, 2, 3]]);
    const B = m.V([101, 134, 40]);
    expect(m.determinant(A).toString()).toBe('12');
    expect(m.determinant(m.remplacerColonne(A, 1, B)).toString()).toBe('108');
  });
  it('détecte aucune / infinité de solutions', () => {
    expect(m.resoudre(m.M([[1, 1, 1], [2, 2, 2], [1, 2, 0]]), m.V([1, 2, 7])).type).toBe('infinie');
    expect(m.resoudre(m.M([[1, 1, 1], [2, 2, 2], [1, 2, 0]]), m.V([1, 3, 7])).type).toBe('aucune');
  });
});

describe('évaluateur d’expressions', () => {
  it('calcule avec la multiplication implicite et les fonctions', () => {
    const env = construireEnvironnement({ A: [[2, 5], [1, 3]] });
    expect(valeurEnTexte(evaluer('A^2 - 5A', env))).toBe('[["-1","0"],["0","-1"]]');
    expect(valeurEnTexte(evaluer('det(A)', env))).toBe('1');
    expect(valeurEnTexte(evaluer('cofacteur(A, 1, 2)', env))).toBe('-1');
  });
  it('accepte des coefficients littéraux avec paramètres', () => {
    const env = construireEnvironnement({ M: [['a', 0], [0, '2*a']] }, { a: F(3) });
    expect(valeurEnTexte(evaluer('det(M)', env))).toBe('18');
  });
});
