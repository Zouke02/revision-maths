## Vocabulaire

- $A \in M_{n,p}(\mathbb{R})$ : $n$ **lignes**, $p$ **colonnes** ; $a_{ij}$ = ligne $i$, colonne $j$.
- **Carrée** ($n = p$), **diagonale**, **identité** $I$ (des 1 sur la diagonale), **triangulaire** sup. (zéros sous la diagonale) / inf. (zéros au-dessus).
- **Transposée** ${}^tA$ : lignes ↔ colonnes.
- **Symétrique** : ${}^tA = A$ · **antisymétrique** : ${}^tA = -A$ · **orthogonale** : ${}^tA = A^{-1}$.

## Calculs

| Opération | Condition | Règle |
|---|---|---|
| $A + B$, $A - B$ | même taille | place par place |
| $\lambda A$ | — | chaque coefficient × $\lambda$ |
| $AB$ | colonnes de $A$ = lignes de $B$ | $(n \times p)(p \times q) \to n \times q$, $\;c_{ij} = \sum_k a_{ik}b_{kj}$ |
| ${}^t(AB)$ | — | $= {}^tB\,{}^tA$ (ordre inversé) |

- $AB \neq BA$ en général · $AI = IA = A$ · ${}^t(\lambda A) = \lambda\,{}^tA$.

## Déterminant

$$
\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc
$$

**Sarrus (3×3 seulement)** : 3 diagonales descendantes moins 3 montantes :

$$
\begin{aligned} \det A = {}& a_{11}a_{22}a_{33} + a_{21}a_{32}a_{13} + a_{31}a_{12}a_{23} \\ & - a_{31}a_{22}a_{13} - a_{11}a_{32}a_{23} - a_{21}a_{12}a_{33} \end{aligned}
$$

**Développement** suivant une ligne : $|A| = \sum_j a_{ij}\Delta_{ij}$ avec $\Delta_{ij} = (-1)^{i+j}|M_{ij}|$ (on barre ligne $i$, colonne $j$). Signes :
$\begin{pmatrix} + & - & + \\ - & + & - \\ + & - & + \end{pmatrix}$

- $\det(I) = 1$ · $\det(AB) = \det A \cdot \det B$ · $\det({}^tA) = \det A$
- $\det(\lambda A) = \lambda^{\boldsymbol{n}} \det A$ · $\det(A^{-1}) = \dfrac{1}{\det A}$

## Inverse

- $A$ inversible $\iff \det A \neq 0$ ; alors $A^{-1}A = AA^{-1} = I$.
- **2×2** : $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$
- **Général** : $A^{-1} = \dfrac{1}{|A|}\,{}^t\Delta$ ($\Delta$ = matrice des cofacteurs, **à transposer**).

## Systèmes $AX = B$

| Méthode | Quand | Comment |
|---|---|---|
| Matrice inverse | $A^{-1}$ déjà connue | $X = A^{-1}B$ (multiplier **à gauche**) |
| Pivot de Gauss | 3×3 quelconque | zéros sous la diagonale ($L_i \leftarrow L_i - kL_j$), puis on remonte $z \to y \to x$ |
| Cramer | $\det A \neq 0$ | $x_k = \dfrac{\Delta x_k}{\det A}$, $\Delta x_k$ : colonne $k$ remplacée par $B$ |

- $\det A \neq 0$ → **une seule** solution (système de Cramer).
- $\det A = 0$ → **aucune** solution (équations contradictoires) **ou une infinité** (une équation est combinaison des autres avec les mêmes seconds membres → on paramètre).

## Pièges classiques

- Vérifier les **tailles** avant tout produit.
- Une inconnue absente d'une équation → coefficient **0** dans $A$.
- Cofacteurs : ne pas oublier les **signes** du damier, ni de **transposer** $\Delta$.
- $\det(2A) = 2^n \det A$, pas $2\det A$.
- Toujours **vérifier** : $A \times A^{-1} = I$, ou la solution dans une équation.
