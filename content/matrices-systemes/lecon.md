---
titre: Matrices et systèmes linéaires
ordre: 1
resume: Calculer avec des tableaux de nombres (somme, produit, déterminant, inverse), puis s'en servir pour résoudre des systèmes d'équations.
sources:
  - "Matrices - SAM.pptx (A. Croguennec, CESI Brest)"
  - "Matrices et système de Cramer - Workshop.pdf (CESI)"
---

:::idee
Une **matrice**, c'est simplement un **tableau de nombres** rangés en lignes et en colonnes.
On apprend à calculer avec ces tableaux (les additionner, les multiplier, calculer leur « déterminant »)
pour une raison très concrète : **résoudre des systèmes de plusieurs équations à plusieurs inconnues**,
d'un seul coup et avec une méthode toujours la même.
:::

## Définitions

### Matrice

:::definition[Matrice]
Soient $n, p \in \mathbb{N}^*$. Une **matrice de taille $(n,p)$** à coefficients dans $\mathbb{R}$ est un tableau de nombres réels
à **$n$ lignes** et **$p$ colonnes**.

- L'ensemble de ces matrices se note $M_{n,p}(\mathbb{R})$.
- On écrit $M = (m_{i,j})$ : le nombre $m_{i,j}$ (on dit « coefficient ») est **à la ligne $i$ et à la colonne $j$**.
- On dit souvent « matrice $n \times p$ » (on lit « $n$ fois $p$ » ou « $n$ croix $p$ »).
:::

$$
A = \begin{pmatrix} a_{11} & a_{12} & \dots & a_{1p} \\ a_{21} & a_{22} & \dots & a_{2p} \\ \vdots & & & \vdots \\ a_{n1} & a_{n2} & \dots & a_{np} \end{pmatrix}
\qquad
\text{exemple : } \begin{pmatrix} 1 & 3 & 1 \\ 2 & 0 & 1 \end{pmatrix} \in M_{2,3}(\mathbb{R})
$$

Dans l'exemple, la matrice a 2 lignes et 3 colonnes ; le coefficient $a_{12}$ (ligne 1, colonne 2) vaut $3$.

:::remarque[Astuce pour ne pas se tromper]
On donne **toujours la ligne d'abord, la colonne ensuite** : « $a_{ij}$ », « taille $n \times p$ ». Comme pour lire : on choisit la ligne, puis on avance dans la ligne.
:::

:::correction
Sur la diapo « Définitions et notations », l'ensemble des numéros de colonnes est écrit $J = \{1, 2, \dots, n\}$.
Il faut lire $J = \{1, 2, \dots, p\}$ : il y a $p$ colonnes.
:::

### Matrices particulières

:::definition[Vocabulaire]
- **Matrice carrée** : autant de lignes que de colonnes ($n = p$). Leur ensemble se note $M_n(\mathbb{R})$.
- **Matrice diagonale** : matrice carrée dont tous les coefficients **hors de la diagonale** sont nuls ($a_{ij} = 0$ dès que $i \neq j$).
- **Matrice identité** $I$ : la matrice diagonale qui n'a **que des 1** sur la diagonale.
- **Triangulaire supérieure** : que des zéros **sous** la diagonale ($a_{ij} = 0$ si $i > j$).
- **Triangulaire inférieure** : que des zéros **au-dessus** de la diagonale ($a_{ij} = 0$ si $i < j$).
- **Matrice nulle** $0$ : tous les coefficients valent $0$.
- **Égalité** : $A = B$ quand elles ont la même taille et $a_{ij} = b_{ij}$ pour toutes les places.
- **Vecteur colonne** : matrice à une seule colonne, par exemple $Y = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$.
:::

$$
I = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix}
\qquad
\underbrace{\begin{pmatrix} 2 & 1 & 1 \\ 0 & -2 & 0 \\ 0 & 0 & 4 \end{pmatrix}}_{\text{triangulaire supérieure}}
\qquad
\underbrace{\begin{pmatrix} 2 & 0 & 0 \\ 1 & -2 & 0 \\ 1 & 3 & 4 \end{pmatrix}}_{\text{triangulaire inférieure}}
$$

:::correction
La diapo « Terminologies » dit d'une matrice diagonale : « on parle aussi de matrice identité ». C'est un raccourci :
**l'identité est un cas particulier** de matrice diagonale (celle qui a des 1 sur la diagonale).
Par exemple $\begin{pmatrix} 3 & 0 \\ 0 & -1 \end{pmatrix}$ est diagonale mais ce n'est pas l'identité.
:::

### Transposée

:::definition[Transposée]
La **transposée** de $A$, notée ${}^tA$ (ou $A^T$), est la matrice obtenue en **échangeant les lignes et les colonnes** :
la 1re ligne de $A$ devient la 1re colonne de ${}^tA$, et ainsi de suite. Si $A$ est $n \times p$, alors ${}^tA$ est $p \times n$.
:::

$$
A = \begin{pmatrix} 1 & 3 & 1 \\ 2 & 0 & 1 \end{pmatrix}
\quad\Longrightarrow\quad
{}^tA = \begin{pmatrix} 1 & 2 \\ 3 & 0 \\ 1 & 1 \end{pmatrix}
$$

:::definition[Symétrique, antisymétrique, orthogonale]
Soit $A$ une matrice carrée.
- $A$ est **symétrique** si ${}^tA = A$ (le tableau est « en miroir » par rapport à la diagonale).
- $A$ est **antisymétrique** si ${}^tA = -A$ (il y a alors forcément des 0 sur la diagonale).
- $A$ est **orthogonale** si ${}^tA = A^{-1}$, c'est-à-dire ${}^tA \, A = I$.
:::

:::correction
La diapo « Transposée de matrice » écrit « Si ${}^tA = A$, alors $A$ est orthogonale » : c'est une coquille
(c'est la même phrase que pour « symétrique »). La bonne définition est ${}^tA = A^{-1}$.
:::

### Déterminant, mineur, cofacteur

:::definition[Déterminant d'une matrice 2×2]
Pour une matrice $2 \times 2$ formée de deux vecteurs colonnes $\vec u \begin{pmatrix} a \\ b \end{pmatrix}$ et $\vec v \begin{pmatrix} c \\ d \end{pmatrix}$ :

$$
\det(A) = |A| = \begin{vmatrix} a & c \\ b & d \end{vmatrix} = ad - bc
$$

En clair : **(produit de la diagonale principale) moins (produit de l'autre diagonale)**.
:::

Le déterminant est **un nombre** (pas un tableau). Il dit si la matrice est « inversible » (voir plus bas).

:::definition[Mineur et cofacteur]
Soit $A$ une matrice carrée d'ordre $n$.
- Le **mineur** $|M_{ij}|$ de l'élément $a_{ij}$ est le déterminant d'ordre $n-1$ obtenu en **barrant la ligne $i$ et la colonne $j$**.
- Le **cofacteur** $\Delta_{ij}$ est ce mineur avec un signe : $\Delta_{ij} = (-1)^{i+j}\,|M_{ij}|$.
- La **matrice des cofacteurs** $\Delta$ est le tableau de tous les $\Delta_{ij}$.
:::

Le signe $(-1)^{i+j}$ suit un damier, en commençant par $+$ en haut à gauche :

$$
\begin{pmatrix} + & - & + \\ - & + & - \\ + & - & + \end{pmatrix}
$$

Exemple du cours : pour $|A_3| = \begin{vmatrix} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \end{vmatrix}$,
on barre la ligne 1 et la colonne 1 : $|M_{11}| = \begin{vmatrix} a_{22} & a_{23} \\ a_{32} & a_{33} \end{vmatrix} = a_{22}a_{33} - a_{32}a_{23}$,
et $\Delta_{12} = (-1)^{1+2}|M_{12}| = -(a_{21}a_{33} - a_{31}a_{23})$.

### Matrice inversible

:::definition[Matrice inversible]
Une matrice **carrée** $A$ de dimension $n$ est **inversible** s'il existe une matrice $A^{-1}$ telle que

$$
A^{-1}A = AA^{-1} = I
$$

où $I$ est l'identité de dimension $n$. Quand elle existe, $A^{-1}$ est **unique**.
:::

C'est l'équivalent de « diviser » : pour les nombres, $\frac{1}{3} \times 3 = 1$ ; pour les matrices, $A^{-1} \times A = I$.

### Système linéaire

:::definition[Système linéaire et écriture AX = B]
Un système de $n$ équations à $n$ inconnues $x_1, \dots, x_n$ :

$$
\begin{cases} a_{11}x_1 + \dots + a_{1n}x_n = b_1 \\ \quad\vdots \\ a_{n1}x_1 + \dots + a_{nn}x_n = b_n \end{cases}
$$

s'écrit sous la forme $AX = B$ avec :
- $A$ : la **matrice du système** (les coefficients $a_{ij}$) ;
- $X$ : la **colonne des inconnues** ;
- $B$ : la **colonne des seconds membres** $b_1, \dots, b_n$.

Si $\det(A) \neq 0$, on dit que c'est un **système de Cramer**.
:::

$$
\begin{cases} 2x + y + 3z = 2 \\ x + y + z = 1 \\ z = 3 \end{cases}
\iff
\underbrace{\begin{pmatrix} 2 & 1 & 3 \\ 1 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}}_{A}
\underbrace{\begin{pmatrix} x \\ y \\ z \end{pmatrix}}_{X}
=
\underbrace{\begin{pmatrix} 2 \\ 1 \\ 3 \end{pmatrix}}_{B}
$$

Attention : quand une inconnue manque dans une équation, son coefficient est **0** (ici, pas de $x$ ni de $y$ dans la 3e équation).

## Propriétés et théorèmes

### Somme et multiplication par un nombre

:::propriete[Somme, différence, multiplication par un réel]
Soit $\lambda \in \mathbb{R}$ et $A = (a_{ij})$, $B = (b_{ij})$ deux matrices **de même taille**.
- $A + B = (a_{ij} + b_{ij})$ et $A - B = (a_{ij} - b_{ij})$ : on calcule **place par place**.
- $\lambda A = (\lambda a_{ij})$ : on multiplie **chaque** coefficient par $\lambda$.
- Le résultat a la même taille que $A$ et $B$.
:::

:::propriete[Règles de calcul]
Pour trois matrices $A$, $B$, $C$ de même taille :
- $A + B = B + A$ ;
- $A + 0 = 0 + A = A$ et $A - 0 = A$ ;
- $A - A = 0$ ;
- $A + (B + C) = (A + B) + C$.

On dit que $(M_{n,p}(\mathbb{R}), +)$ est un **groupe commutatif** : l'addition des matrices se comporte comme celle des nombres.
:::

:::attention
On **ne peut pas** additionner deux matrices de tailles différentes.
:::

### Produit de matrices

:::theoreme[Produit AB]
Soit $A \in M_{n,p}(\mathbb{R})$ et $B \in M_{p,q}(\mathbb{R})$.
- **Le produit $AB$ existe si et seulement si le nombre de colonnes de $A$ est égal au nombre de lignes de $B$.**
- $AB$ est alors de taille $n \times q$ et son coefficient (ligne $i$, colonne $j$) vaut :

$$
c_{ij} = \sum_{k=1}^{p} a_{ik}b_{kj} = a_{i1}b_{1j} + a_{i2}b_{2j} + \dots + a_{ip}b_{pj}
$$

En clair : **ligne $i$ de $A$ « fois » colonne $j$ de $B$** (on multiplie terme à terme, puis on additionne).
:::

:::propriete[Règles du produit]
- $M(A + B) = MA + MB$ et $(A + B)M = AM + BM$ ;
- $M(AB) = (MA)B$ ;
- $\lambda(AB) = (\lambda A)B = A(\lambda B)$ ;
- $A \times I = I \times A = A$ ;
- **le produit n'est pas commutatif** : en général $AB \neq BA$.
- Le produit d'une matrice par un vecteur colonne est un vecteur colonne.
:::

:::attention[L'ordre compte]
$AB$ et $BA$ sont en général **différents**, et parfois l'un existe et l'autre non.
Exemple du cours : $A = \begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$, $B = \begin{pmatrix} 1 & 2 \\ 1 & 0 \end{pmatrix}$ donnent
$AB = \begin{pmatrix} 1 & 0 \\ 2 & 2 \end{pmatrix}$ mais $BA = \begin{pmatrix} 2 & 3 \\ 0 & 1 \end{pmatrix}$.
:::

### Transposée

:::propriete[Transposée]
- ${}^t(A + B) = {}^tA + {}^tB$ ;
- ${}^t(\lambda A) = \lambda\,{}^tA$ ;
- ${}^t(AB) = {}^tB\,{}^tA$ (**l'ordre s'inverse**).
:::

:::correction
La diapo écrit ${}^t(\lambda A) = \lambda\,{}^tB$ : c'est une coquille, il faut lire $\lambda\,{}^tA$.
:::

### Déterminant

:::propriete[Propriétés du déterminant]
Pour des matrices carrées de dimension $n$ et $\lambda \in \mathbb{R}$ :
- $\det(I) = 1$ ;
- $\det(AB) = \det(A) \times \det(B)$ ;
- $\det(\lambda A) = \lambda^n \det(A)$ (attention à la puissance $n$ : chaque ligne est multipliée par $\lambda$) ;
- $\det({}^tA) = \det(A)$ ;
- si $\det(\vec u, \vec v) = 0$, alors $\vec u$ et $\vec v$ sont **colinéaires** ;
- si $\det(A) \neq 0$, les colonnes de $A$ sont linéairement indépendantes, $A$ est inversible et $\det(A^{-1}) = \dfrac{1}{\det(A)}$.
:::

:::theoreme[Inversibilité]
Une matrice carrée $A$ est **inversible si et seulement si $\det(A) \neq 0$**. Dans ce cas :

$$
A^{-1} = \frac{1}{|A|}\,{}^t\Delta
$$

où $\Delta$ est la matrice des cofacteurs de $A$. En dimension 2 :

$$
A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}
\quad\Longrightarrow\quad
A^{-1} = \frac{1}{|A|}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}
$$
:::

### Systèmes : théorème de Cramer

:::theoreme[Cramer]
Soit un système $AX = B$ de $n$ équations à $n$ inconnues.

**1er cas : $\det(A) \neq 0$ (système de Cramer).** Le système a **une solution unique**, donnée par

$$
x_1 = \frac{\Delta x_1}{\det(A)}, \quad x_2 = \frac{\Delta x_2}{\det(A)}, \quad \dots, \quad x_n = \frac{\Delta x_n}{\det(A)}
$$

où $\Delta x_k$ est le déterminant de la matrice $A$ dans laquelle on a **remplacé la $k$-ième colonne par le second membre $B$**.

**2e cas : $\det(A) = 0$.** Le système n'a **pas** de solution unique. Deux situations :
- le système est **compatible** : il a **une infinité de solutions** (on les écrit en fonction d'un paramètre) ;
- le système est **incompatible** : il n'a **aucune solution** (les équations se contredisent).
:::

:::correction
La diapo « 2ème cas » range la phrase « on doit paramétrer les équations pour trouver la solution » dans le cas **sans solution**.
C'est l'inverse : on paramètre quand il y a **une infinité** de solutions. Quand il n'y a aucune solution, il n'y a rien à paramétrer.
:::

## Méthodes

:::methode[Additionner, soustraire, multiplier par un nombre]
1. Vérifier que les matrices ont **la même taille**.
2. Multiplier chaque coefficient par le nombre (pour $\lambda A$).
3. Additionner (ou soustraire) les coefficients **qui sont à la même place**.
:::

:::methode[Multiplier deux matrices AB]
1. **Vérifier la taille** : $A$ est $n \times p$, $B$ est $p' \times q$. Le produit existe seulement si $p = p'$. Le résultat est $n \times q$.
2. Pour chaque case (ligne $i$, colonne $j$) du résultat : prendre la **ligne $i$ de $A$** et la **colonne $j$ de $B$**, multiplier les nombres deux à deux, puis tout additionner.
3. Astuce : écris $B$ en haut à droite et $A$ en bas à gauche (comme sur la diapo « Produit matriciel ») : chaque case du résultat est au croisement d'une ligne de $A$ et d'une colonne de $B$.
:::

:::methode[Déterminant 3×3 : règle de Sarrus]
On recopie les deux premières lignes sous la matrice, puis :
- on additionne les produits des **3 diagonales qui descendent** (vers la droite) ;
- on soustrait les produits des **3 diagonales qui montent**.

$$
\begin{array}{|ccc|} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \\ \hline a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \end{array}
$$

$$
\det(A) = a_{11}a_{22}a_{33} + a_{21}a_{32}a_{13} + a_{31}a_{12}a_{23} - a_{31}a_{22}a_{13} - a_{11}a_{32}a_{23} - a_{21}a_{12}a_{33}
$$

⚠️ La règle de Sarrus ne marche **que pour les matrices 3×3**.
:::

:::methode[Déterminant : développement suivant une ligne (ou une colonne)]
On choisit une ligne $i$ (de préférence **celle qui contient le plus de zéros**) et on calcule :

$$
|A| = \sum_{j=1}^{n} a_{ij}\,\Delta_{ij} = a_{i1}\Delta_{i1} + a_{i2}\Delta_{i2} + \dots + a_{in}\Delta_{in}
$$

avec $\Delta_{ij} = (-1)^{i+j}|M_{ij}|$. Pour la 1re ligne d'une matrice 3×3, avec les signes $+\,-\,+$ :

$$
|A| = a_{11}\begin{vmatrix} a_{22} & a_{23} \\ a_{32} & a_{33} \end{vmatrix} - a_{12}\begin{vmatrix} a_{21} & a_{23} \\ a_{31} & a_{33} \end{vmatrix} + a_{13}\begin{vmatrix} a_{21} & a_{22} \\ a_{31} & a_{32} \end{vmatrix}
$$

On peut aussi développer suivant une colonne : $|A| = \sum_{i=1}^{n} a_{ij}\,\Delta_{ij}$.
:::

:::methode[Inverser une matrice]
1. Calculer $|A|$. **Si $|A| = 0$, stop** : la matrice n'est pas inversible.
2. **Matrice 2×2** : échanger $a$ et $d$, changer le signe de $b$ et $c$, diviser par $|A|$.
3. **Matrice 3×3** :
   1. calculer les 9 cofacteurs $\Delta_{ij} = (-1)^{i+j}|M_{ij}|$ (chacun est un petit déterminant 2×2 avec un signe) ;
   2. écrire la matrice des cofacteurs $\Delta$, puis la **transposer** : ${}^t\Delta$ ;
   3. diviser par $|A|$ : $A^{-1} = \frac{1}{|A|}\,{}^t\Delta$.
4. **Vérifier** (au moins une case) que $A \times A^{-1} = I$.
:::

:::methode[Résoudre AX = B avec la matrice inverse]
Si $A$ est inversible (et qu'on connaît déjà $A^{-1}$), on multiplie **à gauche** les deux côtés par $A^{-1}$ :

$$
A^{-1}AX = A^{-1}B \quad\Longrightarrow\quad X = A^{-1}B
$$

Il suffit alors d'un produit matrice × vecteur. Attention : c'est $A^{-1}B$ et **pas** $BA^{-1}$ (qui n'existe même pas).
:::

:::methode[Pivot de Gauss]
1. Écrire la **matrice augmentée** $(A \mid B)$ : les coefficients, une barre, les seconds membres.
2. Faire apparaître des **zéros sous la diagonale**, colonne par colonne, avec des opérations du type $L_2 \leftarrow L_2 - k\,L_1$
   (on remplace une ligne par elle-même moins un multiple d'une autre ligne ; on choisit $k$ pour que le coefficient voulu devienne 0).
3. On obtient un système **triangulaire** : la dernière équation n'a plus qu'une inconnue.
4. **Remonter** : trouver $z$ avec la dernière ligne, le remplacer dans la ligne du dessus pour trouver $y$, puis $x$.
:::

:::methode[Méthode de Cramer]
1. Écrire $A$ et $B$, calculer $\det(A)$.
2. Si $\det(A) \neq 0$ : calculer $\Delta x$, $\Delta y$, $\Delta z$ en remplaçant **la colonne de l'inconnue** par $B$.
3. Diviser : $x = \dfrac{\Delta x}{\det(A)}$, $y = \dfrac{\Delta y}{\det(A)}$, $z = \dfrac{\Delta z}{\det(A)}$.
4. Vérifier dans une équation.

Si $\det(A) = 0$ : chercher si une équation est une combinaison des autres (par exemple $L_3 = L_1 + L_2$) et comparer les seconds membres.
Même relation → infinité de solutions ; relation différente → aucune solution.
:::

:::remarque[Quelle méthode choisir ?]
- **On connaît déjà $A^{-1}$** (calculée avant) → matrice inverse, c'est le plus rapide.
- **Système 2×2** ou on ne demande qu'une seule inconnue → Cramer.
- **Système 3×3 « quelconque »** → pivot de Gauss (moins de calculs que 4 déterminants).
- **On veut savoir combien il y a de solutions** → commencer par $\det(A)$.
:::

## Exemples résolus

::::exemple[1. Somme et différence (diapo 8)]
Soient $A = \begin{pmatrix} 1 & 2 & 3 \\ 8 & 7 & 4 \\ 9 & 6 & 5 \end{pmatrix}$ et $B = \begin{pmatrix} 3 & 5 & 7 \\ 8 & 6 & 0 \\ 9 & 4 & 2 \end{pmatrix}$. Calculer $A + B$ et $A - B$.

:::solution
Les deux matrices sont 3×3 : on peut les additionner. On calcule **place par place**.
Par exemple en haut à gauche : $1 + 3 = 4$ et $1 - 3 = -2$.

$$
A + B = \begin{pmatrix} 4 & 7 & 10 \\ 16 & 13 & 4 \\ 18 & 10 & 7 \end{pmatrix}
\qquad
A - B = \begin{pmatrix} -2 & -3 & -4 \\ 0 & 1 & 4 \\ 0 & 2 & 3 \end{pmatrix}
$$
:::
::::

::::exemple[2. Le produit n'est pas commutatif (diapo 11)]
Soient $A = \begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$ et $B = \begin{pmatrix} 1 & 2 \\ 1 & 0 \end{pmatrix}$. Comparer $AB$ et $BA$.

:::solution
Les deux sont 2×2, les deux produits existent et sont 2×2.

**Calcul de $AB$** (ligne de $A$ × colonne de $B$) :

$$
\begin{aligned}
c_{11} &= 0 \times 1 + 1 \times 1 = 1 & c_{12} &= 0 \times 2 + 1 \times 0 = 0 \\
c_{21} &= 1 \times 1 + 1 \times 1 = 2 & c_{22} &= 1 \times 2 + 1 \times 0 = 2
\end{aligned}
\qquad AB = \begin{pmatrix} 1 & 0 \\ 2 & 2 \end{pmatrix}
$$

**Calcul de $BA$** (ligne de $B$ × colonne de $A$) :

$$
\begin{aligned}
c_{11} &= 1 \times 0 + 2 \times 1 = 2 & c_{12} &= 1 \times 1 + 2 \times 1 = 3 \\
c_{21} &= 1 \times 0 + 0 \times 1 = 0 & c_{22} &= 1 \times 1 + 0 \times 1 = 1
\end{aligned}
\qquad BA = \begin{pmatrix} 2 & 3 \\ 0 & 1 \end{pmatrix}
$$

Conclusion : $AB \neq BA$. **L'ordre des facteurs compte.**
:::
::::

::::exemple[3. Produit d'une 3×3 par une 3×2 (diapo 12)]
Soient $A = \begin{pmatrix} 1 & 3 & 2 \\ 2 & 0 & 1 \\ 1 & 2 & 0 \end{pmatrix} \in M_3(\mathbb{R})$ et $B = \begin{pmatrix} 1 & 1 \\ 2 & 0 \\ 0 & 2 \end{pmatrix} \in M_{3,2}(\mathbb{R})$. Calculer $AB$.

:::solution
**Taille** : $A$ a 3 colonnes et $B$ a 3 lignes, donc $AB$ existe ; il est de taille $3 \times 2$.

$$
\begin{aligned}
c_{11} &= 1 \times 1 + 3 \times 2 + 2 \times 0 = 7 & c_{12} &= 1 \times 1 + 3 \times 0 + 2 \times 2 = 5 \\
c_{21} &= 2 \times 1 + 0 \times 2 + 1 \times 0 = 2 & c_{22} &= 2 \times 1 + 0 \times 0 + 1 \times 2 = 4 \\
c_{31} &= 1 \times 1 + 2 \times 2 + 0 \times 0 = 5 & c_{32} &= 1 \times 1 + 2 \times 0 + 0 \times 2 = 1
\end{aligned}
\qquad
AB = \begin{pmatrix} 7 & 5 \\ 2 & 4 \\ 5 & 1 \end{pmatrix} \in M_{3,2}(\mathbb{R})
$$

Autre exemple de la diapo : $M = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ et $Y = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$ donnent
$MY = \begin{pmatrix} 1 \times 2 + 2 \times 3 \\ 2 \times 2 + 4 \times 3 \end{pmatrix} = \begin{pmatrix} 8 \\ 16 \end{pmatrix}$ : une matrice fois un vecteur donne un vecteur.
:::
::::

::::exemple[4. Déterminant 3×3 (diapo 17)]
Calculer le déterminant de $A = \begin{pmatrix} 3 & 5 & 6 \\ -1 & 2 & 2 \\ 1 & -1 & 1 \end{pmatrix}$.

:::solution
**Méthode 1 : développement suivant la 1re ligne** (c'est la méthode de la correction manuscrite). Signes $+\,-\,+$ :

$$
\begin{aligned}
\det(A) &= 3 \times \begin{vmatrix} 2 & 2 \\ -1 & 1 \end{vmatrix} - 5 \times \begin{vmatrix} -1 & 2 \\ 1 & 1 \end{vmatrix} + 6 \times \begin{vmatrix} -1 & 2 \\ 1 & -1 \end{vmatrix} \\
&= 3 \times (2 \times 1 - (-1) \times 2) - 5 \times ((-1) \times 1 - 2 \times 1) + 6 \times ((-1) \times (-1) - 2 \times 1) \\
&= 3 \times 4 - 5 \times (-3) + 6 \times (-1) \\
&= 12 + 15 - 6 = 21
\end{aligned}
$$

**Méthode 2 : règle de Sarrus** (pour vérifier) :

$$
\begin{aligned}
\det(A) &= 3 \times 2 \times 1 + (-1) \times (-1) \times 6 + 1 \times 5 \times 2 \\
&\quad - 1 \times 2 \times 6 - 3 \times (-1) \times 2 - (-1) \times 5 \times 1 \\
&= 6 + 6 + 10 - 12 + 6 + 5 = 21
\end{aligned}
$$

Les deux méthodes donnent bien $\det(A) = 21$.
:::
::::

::::exemple[5. Inverse d'une matrice 3×3 (diapo 19)]
Soit $A = \begin{pmatrix} 2 & 1 & 3 \\ 1 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$. $A$ est-elle inversible ? Si oui, donner $A^{-1}$.

:::solution
**1. Déterminant** (Sarrus) :

$$
|A| = 2 \times 1 \times 1 + 1 \times 0 \times 3 + 0 \times 1 \times 1 - 0 \times 1 \times 3 - 2 \times 0 \times 1 - 1 \times 1 \times 1 = 2 - 1 = 1 \neq 0
$$

donc $A$ est inversible.

**2. Les 9 cofacteurs** $\Delta_{ij} = (-1)^{i+j}|M_{ij}|$ (on barre ligne $i$ et colonne $j$) :

$$
\Delta =
\begin{pmatrix}
+(1 \times 1 - 1 \times 0) & -(1 \times 1 - 0 \times 1) & +(1 \times 0 - 1 \times 0) \\
-(1 \times 1 - 0 \times 3) & +(2 \times 1 - 0 \times 3) & -(2 \times 0 - 0 \times 1) \\
+(1 \times 1 - 1 \times 3) & -(2 \times 1 - 1 \times 3) & +(2 \times 1 - 1 \times 1)
\end{pmatrix}
=
\begin{pmatrix} 1 & -1 & 0 \\ -1 & 2 & 0 \\ -2 & 1 & 1 \end{pmatrix}
$$

**3. Transposer et diviser par $|A| = 1$** :

$$
A^{-1} = \frac{1}{1}\,{}^t\Delta = \begin{pmatrix} 1 & -1 & -2 \\ -1 & 2 & 1 \\ 0 & 0 & 1 \end{pmatrix}
$$

**Vérification** (1re ligne de $A$ × colonnes de $A^{-1}$) : $2 \times 1 + 1 \times (-1) + 3 \times 0 = 1$,
$2 \times (-1) + 1 \times 2 + 3 \times 0 = 0$, $2 \times (-2) + 1 \times 1 + 3 \times 1 = 0$. On retrouve bien la 1re ligne de $I$.
:::
::::

::::exemple[6. Système résolu avec la matrice inverse (diapo 22)]
Résoudre $\begin{cases} 2x + y + 3z = 2 \\ x + y + z = 1 \\ z = 3 \end{cases}$

:::solution
On écrit $AX = B$ avec $A = \begin{pmatrix} 2 & 1 & 3 \\ 1 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$ et $B = \begin{pmatrix} 2 \\ 1 \\ 3 \end{pmatrix}$.
C'est la matrice de l'exemple 5 : on connaît déjà $A^{-1}$. Donc $X = A^{-1}B$ :

$$
X = \begin{pmatrix} 1 & -1 & -2 \\ -1 & 2 & 1 \\ 0 & 0 & 1 \end{pmatrix}\begin{pmatrix} 2 \\ 1 \\ 3 \end{pmatrix}
= \begin{pmatrix} 1 \times 2 + (-1) \times 1 + (-2) \times 3 \\ (-1) \times 2 + 2 \times 1 + 1 \times 3 \\ 0 \times 2 + 0 \times 1 + 1 \times 3 \end{pmatrix}
= \begin{pmatrix} -5 \\ 3 \\ 3 \end{pmatrix}
$$

Vérification dans la 1re équation : $2 \times (-5) + 3 + 3 \times 3 = -10 + 3 + 9 = 2$. ✔
:::
::::

::::exemple[7. Pivot de Gauss (diapo 24)]
Résoudre $\begin{cases} x + 2y + 2z = 2 \\ x + 3y - 2z = -1 \\ 3x + 5y + 8z = 8 \end{cases}$

:::solution
**Matrice augmentée** puis zéros dans la 1re colonne avec $L_2 \leftarrow L_2 - L_1$ et $L_3 \leftarrow L_3 - 3L_1$ :

$$
\left(\begin{array}{ccc|c} 1 & 2 & 2 & 2 \\ 1 & 3 & -2 & -1 \\ 3 & 5 & 8 & 8 \end{array}\right)
\;\sim\;
\left(\begin{array}{ccc|c} 1 & 2 & 2 & 2 \\ 0 & 1 & -4 & -3 \\ 0 & -1 & 2 & 2 \end{array}\right)
$$

Zéro sous le 2e pivot avec $L_3 \leftarrow L_3 + L_2$ :

$$
\left(\begin{array}{ccc|c} 1 & 2 & 2 & 2 \\ 0 & 1 & -4 & -3 \\ 0 & 0 & -2 & -1 \end{array}\right)
\iff
\begin{cases} x + 2y + 2z = 2 \\ y - 4z = -3 \\ -2z = -1 \end{cases}
$$

**On remonte** :
- $-2z = -1 \Rightarrow z = \frac{1}{2}$ ;
- $y = -3 + 4z = -3 + 2 = -1$ ;
- $x = 2 - 2y - 2z = 2 + 2 - 1 = 3$.

$$
S = \left\{\left(3 \,;\, -1 \,;\, \tfrac{1}{2}\right)\right\}
$$
:::
::::

::::exemple[8. Méthode de Cramer (diapo 29)]
Résoudre $\begin{cases} 3x + 5y + 7z = 101 \\ 2x + 10y + 6z = 134 \\ x + 2y + 3z = 40 \end{cases}$

:::solution
**1. Déterminant de la matrice du système** (Sarrus) :

$$
\det(A) = \begin{vmatrix} 3 & 5 & 7 \\ 2 & 10 & 6 \\ 1 & 2 & 3 \end{vmatrix} = (90 + 28 + 30) - (70 + 36 + 30) = 148 - 136 = 12 \neq 0
$$

C'est un système de Cramer : une solution unique.

**2. Les déterminants $\Delta x$, $\Delta y$, $\Delta z$** (on remplace une colonne par $B = (101 ; 134 ; 40)$) :

$$
\Delta x = \begin{vmatrix} 101 & 5 & 7 \\ 134 & 10 & 6 \\ 40 & 2 & 3 \end{vmatrix} = 84
\qquad
\Delta y = \begin{vmatrix} 3 & 101 & 7 \\ 2 & 134 & 6 \\ 1 & 40 & 3 \end{vmatrix} = 108
\qquad
\Delta z = \begin{vmatrix} 3 & 5 & 101 \\ 2 & 10 & 134 \\ 1 & 2 & 40 \end{vmatrix} = 60
$$

(par Sarrus, par exemple $\Delta y = (1206 + 560 + 606) - (938 + 720 + 606) = 2372 - 2264 = 108$).

**3. Solution** :

$$
x = \frac{84}{12} = 7 \qquad y = \frac{108}{12} = 9 \qquad z = \frac{60}{12} = 5
$$

Vérification : $3 \times 7 + 5 \times 9 + 7 \times 5 = 21 + 45 + 35 = 101$. ✔
(La diapo ne détaille que $y = 9$ ; $x$ et $z$ sont calculés ici de la même façon.)
:::
::::
