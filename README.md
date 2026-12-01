# Révision maths : BUT Génie Civil

Site personnel de révision construit à partir des cours du prof : leçons expliquées simplement, fiches mémo,
QCM corrigés, exercices avec indices et corrigés détaillés, exercices générés au hasard, examen blanc et suivi
de la progression. Tout fonctionne dans le navigateur, sans compte ni serveur.

## Chapitres

1. Matrices et systèmes linéaires
2. Fonctions de plusieurs variables
3. Intégrales doubles et triples
4. Opérateurs vectoriels
5. Équations différentielles
6. Méthodes numériques

## Lancer le site sur l'ordinateur

Il faut [Node.js](https://nodejs.org) (version 22 ou plus récente).

```powershell
npm install
```

```powershell
npm run dev
```

Puis ouvrir http://localhost:5173 dans le navigateur.

## Vérifier le contenu

```powershell
npm test
```

Cette commande valide tous les chapitres (format, formules) et **recalcule chaque réponse** des QCM et des
exercices, ainsi que 300 exercices de chaque générateur. Pour voir le bilan chapitre par chapitre :

```powershell
npm run verifier
```

## Construire la version à mettre en ligne

```powershell
npm run build
```

Le site prêt à publier est dans le dossier `dist/`. Pour le tester avant de le publier :

```powershell
npm run preview
```

## Mettre le site en ligne (pour l'avoir sur le téléphone)

### Avec GitHub Pages (gratuit)

1. Créer un dépôt sur GitHub (par exemple `revision-maths`).
2. Dans le dossier du projet, envoyer le code :

   ```powershell
   git init
   ```

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "Site de révision"
   ```

   ```powershell
   git branch -M main
   ```

   ```powershell
   git remote add origin https://github.com/<ton-compte>/revision-maths.git
   ```

   ```powershell
   git push -u origin main
   ```

3. Sur GitHub : **Settings → Pages → Source : GitHub Actions**.
4. À chaque `git push`, le fichier `.github/workflows/deploy.yml` lance les tests, construit le site et le publie
   à l'adresse `https://<ton-compte>.github.io/revision-maths/`.

Les documents du prof (`sources/` et `a-integrer/`) ne sont **pas** envoyés sur GitHub (voir `.gitignore`).
Le site publié contient, lui, les leçons et exercices rédigés à partir de ces cours : un dépôt GitHub gratuit
doit être public pour utiliser Pages, donc à toi de voir si tu veux le rendre accessible à d'autres.

### Avec Vercel (autre solution)

1. Se connecter sur [vercel.com](https://vercel.com) avec son compte GitHub.
2. **Add New → Project**, choisir le dépôt.
3. Vercel reconnaît Vite : commande de build `npm run build`, dossier de sortie `dist`. Cliquer sur **Deploy**.

Sur le téléphone, ouvrir l'adresse du site puis « Ajouter à l'écran d'accueil » pour l'avoir comme une application.

## Ajouter un nouveau cours

1. Déposer les fichiers du prof (PDF, PowerPoint, scans…) dans le dossier `a-integrer/`.
2. Ouvrir Claude Code dans le dossier du projet et écrire : **« intègre les nouveaux cours »**.
3. Claude lit les fichiers, crée ou complète le chapitre (leçon, fiche, au moins 10 QCM, au moins 8 exercices dont
   tous ceux du prof), vérifie toutes les réponses par le calcul, range les originaux dans `sources/<chapitre>/`
   et fait un résumé. La procédure détaillée est dans [CLAUDE.md](CLAUDE.md).

Ajouter un chapitre à la main est aussi possible : créer un dossier `content/<nom-du-chapitre>/` avec `lecon.md`,
`fiche.md`, `qcm.json` et `exercices.json` (le format est décrit dans [CLAUDE.md](CLAUDE.md)). Aucun code à modifier.

## Ta progression

Les scores, les erreurs et les dernières séances sont enregistrés dans le navigateur (localStorage) : ils restent
sur l'appareil utilisé. Pour les transférer (de l'ordinateur au téléphone par exemple), utiliser
**Progression → Exporter**, puis **Importer** le fichier JSON sur l'autre appareil.

## Organisation du projet

| Dossier | Contenu |
|---|---|
| `content/` | Un dossier par chapitre : leçon, fiche, QCM, exercices |
| `src/` | Le site (React + TypeScript), les générateurs d'exercices, le calcul exact |
| `outils/`, `tests/` | Validation du contenu et recalcul automatique des réponses |
| `a-integrer/` | Où déposer les nouveaux cours |
| `sources/` | Les documents d'origine, rangés par chapitre |
