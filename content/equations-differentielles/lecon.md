---
titre: Équations différentielles
ordre: 5
resume: Trouver une fonction quand on connaît une relation entre elle et ses dérivées - 1er et 2e ordre à coefficients constants, solution particulière, conditions initiales.
sources:
  - "Équations différentielles - SAM.pdf (S. Houlier, CESI)"
  - "Équations différentielles linéaires à coefficients constants - Workshop - Correction.pdf"
---

:::idee
D'habitude, on cherche un **nombre** inconnu $x$ (comme dans $2x + 1 = 7$).
Ici, on cherche une **fonction** inconnue $y(x)$, et l'équation relie $y$ à ses dérivées $y'$, $y''$.
C'est la langue de la physique : une poutre qui vibre, un condensateur qui se décharge, une température qui s'équilibre…
La méthode est toujours la même, en **3 étapes** :
1. résoudre l'équation **sans second membre** (homogène) ;
2. trouver **une** solution particulière ;
3. **additionner** les deux, puis utiliser les conditions initiales pour trouver les constantes.
:::

## Définitions

:::definition[Équation différentielle, ordre]
Une **équation différentielle** est une relation entre une fonction inconnue et ses dérivées.
Son **ordre** est le plus grand ordre de dérivation qui apparaît : $y'$ seul → ordre 1 ; $y''$ → ordre 2.
:::

:::definition[Équation du 1er ordre à coefficients constants]
Elle s'écrit

$$
(E) : \quad a\,y'(x) + b\,y(x) = h(x), \qquad a \in \mathbb{R}^*,\ b \in \mathbb{R}
$$

$h(x)$ est le **second membre**. L'équation **homogène** (ou sans second membre) associée est $(E_0) : a\,y' + b\,y = 0$.
:::

:::definition[Équation du 2e ordre à coefficients constants]
Elle s'écrit

$$
(E) : \quad a\,y''(x) + b\,y'(x) + c\,y(x) = h(x), \qquad a \in \mathbb{R}^*,\ b, c \in \mathbb{R}
$$

et l'équation homogène associée est $(E_0) : a\,y'' + b\,y' + c\,y = 0$.
:::

:::correction
Sur la diapo « Méthode de résolution » du 2e ordre, l'équation homogène est écrite « $a\,y'' + b\,y' + c\,y'x) = 0$ » : il faut lire $c\,y(x)$.
:::

:::definition[Équation caractéristique]
- Au 1er ordre, à $a\,y' + b\,y = 0$ on associe $a\,r + b = 0$, de solution $r_0 = -\dfrac{b}{a}$.
- Au 2e ordre, à $a\,y'' + b\,y' + c\,y = 0$ on associe $(E_C) : a\,r^2 + b\,r + c = 0$, de discriminant $\Delta = b^2 - 4ac$.

(Astuce : on remplace $y''$ par $r^2$, $y'$ par $r$ et $y$ par $1$.)
:::

:::remarque[Exemples de la physique (diapos du cours)]
- Décharge d'un condensateur : $u'(t) + \frac{1}{RC}u(t) = 0$ (1er ordre).
- Désintégration radioactive : $N'(t) = -\lambda N(t)$ (1er ordre).
- Ressort : $m\,x''(t) + k\,x(t) = 0$, avec $k$ la raideur et $m$ la masse (2e ordre).
- Circuit RLC : $LC\,u''(t) + RC\,u'(t) + u(t) = 0$ (2e ordre).
:::

:::correction
Pour la désintégration radioactive, la diapo appelle $N(t)$ « le nombre de noyaux cassés ». Avec $N' = -\lambda N$, $N$ **diminue** : c'est le nombre de noyaux **pas encore désintégrés** (ceux qui restent).
:::

## Propriétés et théorèmes

:::theoreme[Structure des solutions]
Les solutions de $(E)$ sont les fonctions

$$
y = y_0 + y_1
$$

où $y_0$ décrit **toutes** les solutions de l'équation homogène $(E_0)$ et $y_1$ est **une** solution particulière de $(E)$.
:::

:::theoreme[Solutions de l'équation homogène du 1er ordre]
Les solutions de $a\,y' + b\,y = 0$ sont $y_0(x) = K\,e^{r_0 x}$, $K \in \mathbb{R}$, avec $r_0 = -\dfrac{b}{a}$.
:::

:::theoreme[Solutions de l'équation homogène du 2e ordre]
Selon le signe de $\Delta = b^2 - 4ac$ :

| $\Delta$ | Racines de $(E_C)$ | Solutions $y_0$ ($A, B \in \mathbb{R}$) |
|---|---|---|
| $\Delta > 0$ | deux réelles $r_1 = \frac{-b - \sqrt\Delta}{2a}$, $r_2 = \frac{-b + \sqrt\Delta}{2a}$ | $A\,e^{r_1 x} + B\,e^{r_2 x}$ |
| $\Delta = 0$ | une double $r = -\frac{b}{2a}$ | $(Ax + B)\,e^{rx}$ |
| $\Delta < 0$ | deux complexes $r = \alpha \pm i\beta$ | $e^{\alpha x}\big(A\cos(\beta x) + B\sin(\beta x)\big)$ |
:::

:::propriete[Forme de la solution particulière (1er ordre)]
Pour $a\,y' + b\,y = h(x)$ ($P_n$, $\Psi_n$ : polynômes de degré $n$) :
- $h(x) = P_n(x)$ : $y_1 = \Psi_n(x)$ si $b \neq 0$ ; $y_1 = x\,\Psi_n(x)$ si $b = 0$ ;
- $h(x) = P_n(x)\,e^{\lambda x}$ : $y_1 = \Psi_n(x)\,e^{\lambda x}$ si $\lambda \neq r_0$ ; $y_1 = x\,\Psi_n(x)\,e^{\lambda x}$ si $\lambda = r_0$ ;
- $h(x) = A\cos(px) + B\sin(px)$ : $y_1 = C\cos(px) + D\sin(px)$.
:::

:::propriete[Forme de la solution particulière (2e ordre)]
Pour $a\,y'' + b\,y' + c\,y = h(x)$ :
- $h(x) = P_n(x)$ : $y_1 = \Psi_n(x)$ si $c \neq 0$ ; $x\,\Psi_n(x)$ si $c = 0$ et $b \neq 0$ ; $x^2\,\Psi_n(x)$ si $b = c = 0$ ;
- $h(x) = P_n(x)\,e^{\lambda x}$ : $y_1 = \Psi_n(x)\,e^{\lambda x}$ si $\lambda$ **n'est pas racine** de $(E_C)$ ; $x\,\Psi_n(x)\,e^{\lambda x}$ si $\lambda$ est **racine simple** ; $x^2\,\Psi_n(x)\,e^{\lambda x}$ si $\lambda$ est **racine double** ;
- $h(x) = P_n(x)\cos(px)$ ou $P_n(x)\sin(px)$ : $y_1 = \Psi_n(x)\cos(px) + \Phi_n(x)\sin(px)$ si $ip$ n'est pas racine de $(E_C)$ ; $y_1 = x\big[\Psi_n(x)\cos(px) + \Phi_n(x)\sin(px)\big]$ si $ip$ est racine.

**Idée à retenir :** on essaie une fonction « de la même famille » que $h$ ; si elle est déjà solution de l'équation homogène, on la multiplie par $x$ (voire $x^2$).
:::

:::correction
La diapo écrit « si $\lambda$ est **une** solution de (Ec) » puis « si $\lambda$ est **la** solution de (Ec) ». Cela veut dire : racine **simple** (on multiplie par $x$) et racine **double** (on multiplie par $x^2$).
:::

:::theoreme[Conditions initiales]
- Au 1er ordre, **une** condition $y(x_0)$ fixe la constante $K$ : la solution est alors **unique**.
- Au 2e ordre, il faut **deux** conditions, $y(x_0)$ et $y'(x_0)$, pour fixer $A$ et $B$.
:::

## Méthodes

:::methode[Résoudre une équation du 1er ordre]
1. **Homogène** : $a\,r + b = 0$, $r_0 = -\frac{b}{a}$, $y_0 = K\,e^{r_0 x}$.
2. **Particulière** : choisir la forme de $y_1$ d'après $h(x)$, calculer $y_1'$, remplacer dans $(E)$ et **identifier** les coefficients.
3. **Générale** : $y = K\,e^{r_0 x} + y_1$.
4. **Condition initiale** : remplacer $x$ par $x_0$ pour trouver $K$.
:::

:::methode[Résoudre une équation du 2e ordre]
1. **Homogène** : écrire $a\,r^2 + b\,r + c = 0$, calculer $\Delta$, écrire $y_0$ avec le tableau.
2. **Particulière** : forme de $y_1$ d'après $h(x)$ (attention aux racines !), calculer $y_1'$ et $y_1''$, remplacer, identifier.
3. **Générale** : $y = y_0 + y_1$ (avec $A$ et $B$).
4. **Conditions initiales** : $y(x_0)$ et $y'(x_0)$ donnent un système de 2 équations en $A$ et $B$.
:::

:::methode[Identifier les coefficients]
Après avoir remplacé $y_1$ dans l'équation, on range les deux côtés par « famille » ($x^2$, $x$, constante ; ou $\cos$, $\sin$). Deux expressions égales pour **tout** $x$ ont les **mêmes coefficients** : cela donne un petit système.
:::

:::methode[Méthode de Lagrange (variation de la constante), 1er ordre]
Quand on ne trouve pas facilement de solution particulière :
1. partir de $y_0 = K\,e^{r_0 x}$ et chercher $y = K(x)\,e^{r_0 x}$ (la constante devient une **fonction**) ;
2. remplacer dans $(E)$ : les termes en $K(x)$ s'éliminent, il reste une équation en $K'(x)$ ;
3. intégrer pour trouver $K(x)$ (avec une constante $C$).
:::

## Exemples résolus

::::exemple[1. Trois équations homogènes du 1er ordre (diapo 7)]
Résoudre $y' - 2y = 0$, puis $y' + y = 0$, puis $2y' - y = 0$.

:::solution
- $y' - 2y = 0$ : $r - 2 = 0$, $r_0 = 2$, donc $y_0 = K\,e^{2x}$.
- $y' + y = 0$ : $r + 1 = 0$, $r_0 = -1$, donc $y_0 = K\,e^{-x}$.
- $2y' - y = 0$ : $2r - 1 = 0$, $r_0 = \frac{1}{2}$, donc $y_0 = K\,e^{x/2}$.

($K$ est un réel quelconque : il y a une infinité de solutions.)
:::
::::

::::exemple[2. Solutions particulières au 1er ordre (diapos 9-10)]
Trouver une solution particulière de : a) $y' - 2y = 2x$ ; b) $y' + y = 2x\,e^{-x}$ ; c) $2y' - y = \sin x$.

:::solution
**a)** $h = 2x$ est un polynôme de degré 1 et $b = -2 \neq 0$ : on cherche $y_1 = cx + d$, $y_1' = c$.
$c - 2(cx + d) = 2x \iff -2cx + (c - 2d) = 2x$. On identifie : $-2c = 2$ et $c - 2d = 0$, donc $c = -1$, $d = -\frac{1}{2}$.
$y_1 = -x - \frac{1}{2}$.

**b)** $h = 2x\,e^{-x}$ avec $\lambda = -1 = r_0$ : on multiplie par $x$, $y_1 = x(cx + d)e^{-x} = (cx^2 + dx)e^{-x}$.
$y_1' = (2cx + d)e^{-x} - (cx^2 + dx)e^{-x}$, donc $y_1' + y_1 = (2cx + d)e^{-x} = 2x\,e^{-x}$ : $2c = 2$, $d = 0$.
$y_1 = x^2 e^{-x}$.

**c)** $h = \sin x$ ($A = 0$, $B = 1$, $p = 1$) : $y_1 = C\cos x + D\sin x$, $y_1' = -C\sin x + D\cos x$.
$2y_1' - y_1 = (2D - C)\cos x + (-2C - D)\sin x = \sin x$, donc $2D - C = 0$ et $-2C - D = 1$ : $C = 2D$, $-5D = 1$.
$D = -\frac{1}{5}$, $C = -\frac{2}{5}$ : $y_1 = -\frac{2}{5}\cos x - \frac{1}{5}\sin x$.
:::
::::

::::exemple[3. Solution générale et condition initiale (diapos 11-12)]
Trouver la solution de $y' + y = 2x\,e^{-x}$ vérifiant $y(0) = 1$.

:::solution
- Homogène : $y_0 = K\,e^{-x}$.
- Particulière (exemple 2b) : $y_1 = x^2 e^{-x}$.
- Générale : $y = K\,e^{-x} + x^2 e^{-x}$.
- Condition : $y(0) = K + 0 = 1$, donc $K = 1$.

$$
y(x) = (x^2 + 1)\,e^{-x}
$$
:::
::::

::::exemple[4. Méthode de Lagrange (diapo 13)]
Résoudre $y' + y = 2x\,e^{-x}$ par la méthode de Lagrange.

:::solution
$y_0 = K\,e^{-x}$. On cherche $y = K(x)\,e^{-x}$, donc $y' = K'(x)e^{-x} - K(x)e^{-x}$.
En remplaçant : $K'(x)e^{-x} - K(x)e^{-x} + K(x)e^{-x} = 2x\,e^{-x}$, soit $K'(x) = 2x$, d'où $K(x) = x^2 + C$.

$$
y(x) = (x^2 + C)\,e^{-x}
$$

On retrouve le résultat précédent, sans avoir eu à deviner la forme de $y_1$.
:::
::::

::::exemple[5. Trois équations homogènes du 2e ordre (diapo 18)]
Résoudre $y'' + y' = 0$, $y'' - 2y' + y = 0$ et $y'' + 4y = 0$.

:::solution
- $y'' + y' = 0$ : $r^2 + r = r(r + 1) = 0$, racines $0$ et $-1$ ($\Delta > 0$) : $y_0 = A\,e^{0x} + B\,e^{-x} = A + B\,e^{-x}$.
- $y'' - 2y' + y = 0$ : $r^2 - 2r + 1 = (r - 1)^2 = 0$, racine double $r = 1$ ($\Delta = 0$) : $y_0 = (Ax + B)\,e^{x}$.
- $y'' + 4y = 0$ : $r^2 + 4 = 0$, racines $\pm 2i$ ($\alpha = 0$, $\beta = 2$) : $y_0 = A\cos(2x) + B\sin(2x)$.
:::
::::

::::exemple[6. Solutions particulières au 2e ordre (diapos 21-22)]
a) $y'' + y' = 2x$ ; b) $y'' - 2y' + y = 2e^{x}$ ; c) $y'' + 4y = \sin x$.

:::solution
**a)** $h = 2x$, $b = 1 \neq 0$ mais $c = 0$ : $y_1 = x(cx + d) = cx^2 + dx$, $y_1' = 2cx + d$, $y_1'' = 2c$.
$2c + 2cx + d = 2x$ : $2c = 2$, $2c + d = 0$, donc $c = 1$, $d = -2$ : $y_1 = x(x - 2)$.

**b)** $h = 2e^{x}$ avec $\lambda = 1$ = racine **double** : $y_1 = Cx^2e^{x}$.
$y_1' = (Cx^2 + 2Cx)e^x$, $y_1'' = (Cx^2 + 4Cx + 2C)e^x$. En remplaçant, tout se simplifie en $2C\,e^{x} = 2e^{x}$, donc $C = 1$ : $y_1 = x^2 e^{x}$.

**c)** $h = \sin x$, $p = 1$, et $i$ n'est pas racine de $r^2 + 4 = 0$ : $y_1 = C\cos x + D\sin x$.
$y_1'' + 4y_1 = 3C\cos x + 3D\sin x = \sin x$, donc $C = 0$, $D = \frac{1}{3}$ : $y_1 = \frac{1}{3}\sin x$.
:::
::::

:::correction
Diapo 21, cas b) : le second membre est recopié « $2e^{-x}$ » deux fois au lieu de $2e^{x}$ (la suite du calcul, et le résultat $y_1 = x^2e^x$, sont faits avec $2e^x$).
:::

::::exemple[7. Deux conditions initiales (diapo 25)]
Trouver la solution de $y'' + 4y = \sin x$ vérifiant $y(0) = 1$ et $y'(0) = 0$.

:::solution
Générale : $y = A\cos(2x) + B\sin(2x) + \frac{1}{3}\sin x$.
- $y(0) = A = 1$.
- $y'(x) = -2A\sin(2x) + 2B\cos(2x) + \frac{1}{3}\cos x$, donc $y'(0) = 2B + \frac{1}{3} = 0$, $B = -\frac{1}{6}$.

$$
y(x) = \cos(2x) - \frac{1}{6}\sin(2x) + \frac{1}{3}\sin x
$$
:::
::::
