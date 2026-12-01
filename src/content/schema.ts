// Schémas du contenu (content/<chapitre>/*). Vérifiés au build (vite.config.ts) et par les tests.
import { z } from 'zod';

const Texte = z.string().trim().min(1, 'texte vide');
/** Texte Markdown + formules KaTeX ($...$, $$...$$) + blocs ::: (voir blocs.ts). */
const Markdown = Texte;
const Id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'identifiant attendu en minuscules-avec-tirets (ex. « ws-ex3 »)');

export const NiveauSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Niveau = z.infer<typeof NiveauSchema>;

/** Nombre exact : 3, -2, "3/4", "0.5". */
const Nombre = z.union([z.number(), z.string().regex(/^-?\d+(\.\d+)?(\/\d+)?$/, 'nombre attendu (ex. "3/4")')]);
const LigneMatrice = z.array(Nombre).min(1);
/** Valeur d'une option (pour la vérification) : nombre, fraction, expression ("pi/2") ou matrice. */
const ValeurMachine = z.union([z.number(), z.string(), z.array(LigneMatrice).min(1)]);
export type ValeurMachine = z.infer<typeof ValeurMachine>;

/**
 * Vérification automatique d'une réponse (exécutée par `npm test`).
 * - matrices : `expr` est évaluée avec les `donnees` ; le résultat doit être la réponse attendue.
 * - identite : `expr` doit valoir 0 (ou la matrice nulle) pour des valeurs aléatoires des `parametres`.
 * - manuelle : réponse non calculable (définition, rédaction) ; `note` explique pourquoi.
 */
export const VerifSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('matrices'),
    donnees: z.record(z.string(), z.unknown()).default({}),
    expr: Texte,
  }),
  z.object({
    type: z.literal('identite'),
    donnees: z.record(z.string(), z.unknown()).default({}),
    parametres: z.array(z.string()).min(1),
    expr: Texte,
  }),
  z.object({ type: z.literal('manuelle'), note: Texte }),
  /**
   * analyse : calcul numérique (voir src/lib/analyse.ts : D, I, at, simpson, euler, rk4…).
   * - `definitions` : expressions nommées réutilisables (ex. { "f": "x^2*y + y^2" }).
   * - La réponse est disponible sous les noms R (1re composante) et R1, R2, … ; un nombre pour une réponse
   *   numérique ou un vecteur, une fonction pour une réponse « expression ».
   * - `valeur` : expression dont la valeur doit être celle de la réponse (ou de la bonne option d'un choix/QCM).
   * - `zeros` : expressions qui doivent valoir 0, en des points tirés au hasard dans `variables`.
   */
  z.object({
    type: z.literal('analyse'),
    definitions: z.record(z.string(), z.string()).default({}),
    variables: z.record(z.string(), z.tuple([z.number(), z.number()])).default({}),
    valeur: z.string().optional(),
    zeros: z.array(z.string()).default([]),
    tolerance: z.number().positive().optional(),
  }),
]);
export type Verif = z.infer<typeof VerifSchema>;

const OptionChoix = z.object({ texte: Markdown, valeur: ValeurMachine.optional() });

export const ReponseSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('numerique'),
    /** Valeur exacte (fraction) ou approchée (avec `tolerance`). */
    valeur: Nombre.optional(),
    /** Valeur exacte écrite comme une expression, ex. "pi/3" ou "4*ln(2) - 11/4" (à la place de `valeur`). */
    expr: z.string().optional(),
    /** Écart absolu accepté. Sans tolérance : valeur exacte, ou écriture décimale correctement arrondie (≥ 2 décimales). */
    tolerance: z.number().nonnegative().optional(),
    unite: z.string().optional(),
  }),
  /** Une ou plusieurs fonctions à taper (ex. une dérivée partielle « 2xy + 3 »), comparées numériquement. */
  z.object({
    type: z.literal('expression'),
    /** Réponses attendues, une par case (écriture « calculatrice » : 2*x*y + 3, exp(2*x), sqrt(x)…). */
    attendus: z.array(Texte).min(1),
    /** Étiquettes LaTeX affichées devant chaque case, ex. ["\\dfrac{\\partial f}{\\partial x}"]. */
    noms: z.array(z.string()).optional(),
    /** Variables utilisables, ex. ["x", "y"]. */
    variables: z.array(z.string()).default([]),
    /** Intervalle de test de chaque variable (défaut [-2, 2]). */
    domaine: z.record(z.string(), z.tuple([z.number(), z.number()])).default({}),
    /** Accepter la réponse à une constante additive près (primitive, potentiel). */
    constante: z.boolean().default(false),
  }),
  z.object({
    type: z.literal('matrice'),
    valeurs: z.array(LigneMatrice).min(1),
    tolerance: z.number().nonnegative().optional(),
  }),
  z.object({
    type: z.literal('vecteur'),
    /** Noms affichés devant chaque case, ex. ["x", "y", "z"]. */
    noms: z.array(z.string()).optional(),
    valeurs: z.array(Nombre).min(1),
    tolerance: z.number().nonnegative().optional(),
  }),
  z.object({
    type: z.literal('choix'),
    options: z.array(OptionChoix).min(2),
    /** Indice (à partir de 0) de la bonne option. */
    bonne: z.number().int().nonnegative(),
  }),
  /** Réponse rédigée : auto-évaluation (juste / partiel / faux) après lecture du corrigé. */
  z.object({ type: z.literal('redige') }),
]);
export type Reponse = z.infer<typeof ReponseSchema>;

export const QuestionSchema = z.object({
  id: Id,
  /** Texte de la sous-question (ex. « a) Calculer A² »). Facultatif s'il n'y a qu'une question. */
  enonce: Markdown.optional(),
  reponse: ReponseSchema,
  verif: VerifSchema.optional(),
});
export type Question = z.infer<typeof QuestionSchema>;

export const ProvenanceSchema = z.discriminatedUnion('type', [
  /** Exercice donné par le prof. `source` : document et numéro, ex. « Workshop Cramer – Ex. 3 ». */
  z.object({ type: z.literal('prof'), source: Texte, corrigeFourni: z.boolean().default(false) }),
  /** Exercice rédigé pour le site (pas dans les documents du prof). */
  z.object({ type: z.literal('ajoute') }),
]);

export const ExerciceSchema = z.object({
  id: Id,
  titre: Texte,
  niveau: NiveauSchema,
  provenance: ProvenanceSchema,
  enonce: Markdown,
  questions: z.array(QuestionSchema).min(1),
  /** Indices débloqués un par un. */
  indices: z.array(Markdown).default([]),
  /** Corrigé détaillé. */
  corrige: Markdown,
  tags: z.array(z.string()).default([]),
});
export type Exercice = z.infer<typeof ExerciceSchema>;

export const ExercicesFichierSchema = z.object({ exercices: z.array(ExerciceSchema) });

export const OptionQcmSchema = z
  .object({
    /** Texte affiché. Si absent, la `valeur` est affichée (nombre ou matrice). */
    texte: Markdown.optional(),
    valeur: ValeurMachine.optional(),
    correct: z.boolean().default(false),
    /** Pour une mauvaise option : l'erreur commise. Pour la bonne : pourquoi c'est juste. */
    explication: Markdown,
  })
  .refine((o) => o.texte !== undefined || o.valeur !== undefined, 'une option doit avoir un texte ou une valeur');

export const QcmSchema = z
  .object({
    id: Id,
    niveau: NiveauSchema,
    question: Markdown,
    options: z.array(OptionQcmSchema).min(2),
    /** Explication générale affichée après la réponse. */
    explication: Markdown.optional(),
    verif: VerifSchema.optional(),
    tags: z.array(z.string()).default([]),
  })
  .refine((q) => q.options.filter((o) => o.correct).length === 1, 'un QCM doit avoir exactement une bonne option');
export type Qcm = z.infer<typeof QcmSchema>;

export const QcmFichierSchema = z.object({ qcm: z.array(QcmSchema) });

export const MetaLeconSchema = z.object({
  titre: Texte,
  /** Ordre d'affichage des chapitres. */
  ordre: z.number(),
  /** Une phrase qui résume le chapitre. */
  resume: Texte,
  /** Documents d'origine (déplacés dans sources/<chapitre>/). */
  sources: z.array(Texte).default([]),
});
export type MetaLecon = z.infer<typeof MetaLeconSchema>;
