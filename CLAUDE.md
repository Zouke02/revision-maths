# CLAUDE.md : site de révision de maths

Site **statique** et personnel de révision (BUT Génie Civil, 3e année) construit à partir des cours du prof.
Vite + React + TypeScript, formules en KaTeX, aucun serveur, aucune clé d'API. Interface en français.

## Ce qui compte le plus

1. **Exactitude absolue.** Aucune réponse n'est écrite sans être recalculée (champ `verif`, exécuté par `npm test`).
   Un passage de scan illisible ou ambigu : on ne devine pas, on le signale à l'utilisateur (ou on choisit une
   lecture par défaut, clairement indiquée dans l'énoncé par un bloc `:::attention`).
2. **Explications très simples**, pas à pas, avec des exemples : l'utilisateur l'a demandé explicitement.
3. **Fidélité au prof** : mêmes notations, mêmes noms de méthodes. Les coquilles des supports sont corrigées dans un
   bloc `:::correction`. Toute notion absente des supports est marquée `:::complement`.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Site en local (http://localhost:5173), contenu revalidé à chaque modification |
| `npm test` | Valide tout le contenu et **recalcule toutes les réponses** + teste les générateurs (300 tirages chacun) |
| `npm run verifier` | Pareil, avec le bilan détaillé par chapitre (« N réponses recalculées OK… ») |
| `npm run build` | Vérification de types + validation du contenu + construction dans `dist/` |
| `npx tsc -p tsconfig.json` | Vérification de types seule |

## Organisation

```
content/<chapitre>/        un dossier = un chapitre (ajouter un dossier suffit, aucun code à modifier)
  lecon.md                 en-tête YAML + leçon (Définitions / Propriétés et théorèmes / Méthodes / Exemples résolus)
  fiche.md                 fiche mémo imprimable
  qcm.json                 au moins 10 QCM
  exercices.json           au moins 8 exercices, dont TOUS ceux du prof
src/content/schema.ts      schémas Zod du contenu (vérifiés au build et par les tests)
src/content/blocs.ts       blocs ::: disponibles
src/generateurs/           exercices aléatoires : un fichier par chapitre, enregistré dans index.ts
src/lib/                   calcul exact : fraction.ts, matrice.ts, expr.ts (matrices), analyse.ts (fonctions réelles,
                           dérivées, intégrales, méthodes numériques), polynome.ts
outils/                    validation-contenu.ts, verification-reponses.ts (utilisés par les tests et par Vite)
tests/                     maths, contenu, générateurs, analyse
a-integrer/                l'utilisateur y dépose les nouveaux cours
sources/<chapitre>/        les documents d'origine, une fois intégrés (non publiés : voir .gitignore)
```

Chapitres actuels (champ `ordre`) : 1 matrices-systemes, 2 fonctions-plusieurs-variables, 3 integrales-multiples,
4 operateurs-vectoriels, 5 equations-differentielles, 6 methodes-numeriques.

## Procédure « intègre les nouveaux cours »

Quand l'utilisateur dit « intègre les nouveaux cours » :

1. **Lire** tous les fichiers de `a-integrer/`, en entier.
   - `.pptx` : convertir en PDF avec PowerPoint (COM, PowerShell) dans le scratchpad, ou extraire le texte.
   - PDF de plus de ~10 pages : le découper (pdf-lib, dans le scratchpad) et lire chaque morceau avec l'outil Read.
   - Noter les passages illisibles ou ambigus, les erreurs du support, les exercices et leurs corrigés éventuels.
2. **Décider** : nouveau chapitre ou complément d'un chapitre existant (comparer aux titres des `lecon.md`).
   En cas de doute réel (découpage, lecture ambiguë d'un énoncé), demander à l'utilisateur avant d'écrire.
3. **Créer ou compléter** `content/<chapitre>/` :
   - `lecon.md` : très simple, progressif, blocs colorés, exemples résolus du prof avec solution masquable ;
   - `fiche.md` : l'essentiel sur une page (formules, tableaux, pièges) ;
   - `qcm.json` : au moins 10 QCM, avec l'explication de la bonne réponse et de **chaque** erreur ;
   - `exercices.json` : au moins 8 exercices, **tous** ceux du prof compris (`provenance.type: "prof"`, corrigé du prof
     repris s'il existe, `corrigeFourni: true`), complétés par des exercices `"ajoute"` ; 1 à 3 indices chacun ;
   - si le chapitre contient des calculs répétitifs : un générateur `src/generateurs/<chapitre>.ts`.
4. **Vérifier** : chaque réponse calculable a un `verif` ; `npm test` doit passer sans erreur ; lire le bilan
   (`npm run verifier`) ; `npm run build` ; contrôle visuel dans le navigateur (leçon, un exercice, un QCM).
5. **Déplacer** les originaux dans `sources/<chapitre>/` et les citer dans le champ `sources` de `lecon.md`.
6. **Résumer** à l'utilisateur : chapitres créés ou complétés, nombre de QCM et d'exercices, coquilles corrigées,
   passages ambigus et choix faits, ce qui reste à valider.

## Format du contenu

### `lecon.md`

```markdown
---
titre: Méthodes numériques
ordre: 6
resume: Une phrase qui résume le chapitre.
sources:
  - "Méthodes numériques - SAM.pptx (CESI)"
---

:::idee
L'idée du chapitre, en trois lignes.
:::

## Définitions

:::definition[Pas]
Texte, $h = \frac{b-a}{n}$…
:::

## Exemples résolus

::::exemple[1. Titre (diapo 7)]
Énoncé.

:::solution
Solution détaillée (masquée par défaut).
:::
::::
```

- Blocs (`src/content/blocs.ts`) : `idee`, `definition`, `propriete`, `theoreme`, `methode`, `exemple`, `solution`,
  `remarque`, `attention`, `correction`, `complement`. Un bloc qui en contient un autre a **plus de `:`** que lui.
- Formules : `$…$` en ligne, et `$$` seuls sur leur ligne pour les formules centrées. Virgule décimale : `1{,}25`.
  Les formules sont compilées par KaTeX pendant les tests : une erreur de syntaxe fait échouer `npm test`.
- Les sections `##` sont numérotées et colorées automatiquement ; `###` pour les sous-parties.

### `qcm.json`

```json
{ "qcm": [ {
  "id": "trapezes-calcul", "niveau": 1,
  "question": "Valeur approchée de $\\int_0^2 x^2\\,dx$ par les trapèzes avec $n = 2$ ?",
  "options": [
    { "valeur": 3, "correct": true, "explication": "Pourquoi c'est juste." },
    { "texte": "$2{,}5$", "valeur": "5/2", "explication": "L'erreur commise." }
  ],
  "verif": { "type": "analyse", "valeur": "trapezes(x^2, x, 0, 2, 2)" }
} ] }
```

Exactement une option `correct`. `texte` est affiché s'il existe, sinon `valeur` (nombre, `"3/4"`, ou matrice).

### `exercices.json`

Champs : `id` (minuscules-avec-tirets), `titre`, `niveau` (1, 2, 3), `provenance`
(`{ "type": "prof", "source": "Workshop X – Ex. 3", "corrigeFourni": false }` ou `{ "type": "ajoute" }`),
`enonce`, `questions`, `indices`, `corrige`, `tags`.

Types de `reponse` :
- `numerique` : `valeur` exacte (`3`, `"3/4"`, `"0.5"`) ou `expr` (`"pi/3"`), `tolerance` facultative.
  Sans tolérance, l'utilisateur peut taper la valeur exacte ou une écriture décimale correctement arrondie.
- `vecteur` (`valeurs`, `noms` facultatifs) et `matrice` (`valeurs`, liste de lignes) ; `tolerance` facultative.
- `expression` : `attendus` (écriture calculatrice : `2*x*y + exp(x)`), `noms`, `variables`, `domaine`, `constante`.
- `choix` : `options` (`texte`, `valeur` facultative), `bonne` (indice).
- `redige` : auto-évaluation après lecture du corrigé.

### Vérifications (`verif`)

- `matrices` : `{ "donnees": { "A": [[1,2],[3,4]] }, "expr": "det(A)" }` (calcul exact en fractions).
- `identite` : `expr` doit valoir 0 pour des valeurs aléatoires des `parametres`.
- `analyse` (fonctions réelles, `src/lib/analyse.ts`) :
  - `valeur` : expression dont la valeur doit être la réponse (ou la `valeur` de la bonne option) ;
  - `zeros` : expressions qui doivent valoir 0 en des points tirés dans `variables` (`{ "x": [-2, 2] }`) ;
  - la réponse est disponible sous `R` (et `R1`, `R2`… pour plusieurs cases) ; `definitions` nomme des expressions ;
  - fonctions spéciales : `D(f, x)`, `at(f, x, a)`, `I(f, x, a, b)`, `rectangles/trapezes/simpson(f, x, a, b, n)`,
    `euler/heun/pointmilieu/rk4(f, t, y, t0, y0, h, n)`, `nature(f, x, y, x0, y0)`, plus `sgn`, `ceil`, `floor`, `abs`…
- `manuelle` : `{ "note": "pourquoi ce n'est pas calculable" }` (définition, rédaction, propriété du cours).

Une question `choix` d'exercice **doit** avoir un `verif` (valeurs dans les options + `analyse`, ou `manuelle`).

## Générateurs

- Un générateur (`src/generateurs/types.ts`) a `id`, `chapitre`, `titre`, `niveau`, `description`,
  `denominateurMax` facultatif et `generer(graine): ExerciceGenere` (déterministe : même graine, même exercice).
- L'ajouter dans `src/generateurs/index.ts`. Les tests le lancent sur 300 graines : format, formules KaTeX,
  réponses recalculées par le `verif`, valeurs « faisables à la main » (dénominateur ≤ `denominateurMax`, |valeur| ≤ 200).
- Calculer en fractions exactes (`Fraction`, `Polynome`) et faire vérifier **par un autre chemin**
  (le `verif` utilise le moteur d'analyse, pas le code du générateur).
- Mettre `generer(graine): ExerciceGenere` explicitement (sinon TypeScript infère mal les unions).

## Pièges connus

- KaTeX est fixé à la version de `rehype-katex` (0.16.x) : sinon le CSS ne correspond plus (symboles mal affichés).
- Dans les expressions d'`analyse`, `0.5e-3` est lu « 0,5 × e − 3 » : écrire `0.0005`.
  Les nombres négatifs s'écrivent entre parenthèses : `(-1)^2`, sinon `-1^2` vaut −1.
- Dans les corrigés générés, séparer les paragraphes par `\n\n` (sinon les lignes fusionnent).
- `${}^tA` dans un gabarit JavaScript : passer par une constante (`const tA = '{}^tA'`).

## Déploiement

GitHub Pages par `.github/workflows/deploy.yml` (tests puis build à chaque push sur `main`).
`base: './'` et `HashRouter` : le site marche dans n'importe quel sous-dossier, sans configuration serveur.
Ne commiter et ne pousser que si l'utilisateur le demande.
