import type { Niveau, Question } from '../content/schema.ts';

/** Exercice produit par un générateur (même forme qu'un exercice du JSON, sans id ni provenance). */
export interface ExerciceGenere {
  titre: string;
  enonce: string;
  questions: Question[];
  indices: string[];
  corrige: string;
}

export interface Generateur {
  /** Identifiant stable, utilisé dans l'adresse et la progression (ex. « mat-produit »). */
  id: string;
  /** Dossier du chapitre dans content/. */
  chapitre: string;
  titre: string;
  niveau: Niveau;
  description: string;
  /** Plus grand dénominateur accepté dans les réponses (test « faisable à la main »). Défaut : 4. */
  denominateurMax?: number;
  generer(graine: number): ExerciceGenere;
}
