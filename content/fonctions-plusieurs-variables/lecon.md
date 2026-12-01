---
titre: Fonctions de plusieurs variables
ordre: 2
resume: Des fonctions qui dépendent de x et de y (comme une carte d'altitude) - domaine, limites, dérivées partielles et recherche des minimums et maximums.
sources:
  - "Fonctions à plusieurs variables - SAM.pptx (diapos 1 à 40, ETS 15, CESI)"
  - "Fonctions à plusieurs variables - Workshop.pptx (exercices 1 à 4)"
---

:::idee
Jusqu'ici, une fonction prenait **un** nombre $x$ et donnait un nombre $f(x)$.
Ici, la fonction prend **deux** nombres $(x, y)$ et donne un nombre $z = f(x, y)$.
Pense à une **carte** : en chaque point $(x, y)$ du terrain, on lit une altitude $z$.
En génie civil, ce peut être la température dans une dalle, le tassement d'un sol, la contrainte dans une plaque…
On apprend à dériver ces fonctions (dans chaque direction) et à trouver leurs **sommets** et leurs **creux**.
:::

## Définitions

### Distance et voisinage

:::definition[Distance euclidienne]
La distance entre deux points $M_1 = (x_1, y_1)$ et $M_2 = (x_2, y_2)$ est :

$$
d(M_1, M_2) = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}
$$

C'est le **théorème de Pythagore** dans un repère orthonormé.
:::

:::definition[Boule ouverte, ouvert]
- La **boule ouverte** de centre $A$ et de rayon $r > 0$ est l'ensemble des points $M$ tels que $d(A, M) < r$ : c'est un **disque sans son bord**.
- Un **ouvert** $U$ de $\mathbb{R}^2$ est un ensemble où, autour de **chaque** point, on peut dessiner un petit disque qui reste entièrement dans $U$ (il ne contient pas son « bord »).
:::

### Fonction de deux variables

:::definition[Fonction de deux variables, ensemble de définition]
Une fonction numérique $f$ de $\mathbb{R}^2$ dans $\mathbb{R}$ associe à un couple $(x, y)$ **un unique** réel $z$, noté $f(x, y)$ :

$$
f : D_f \to \mathbb{R}, \qquad (x, y) \mapsto f(x, y)
$$

L'**ensemble de définition** $D_f$ est l'ensemble des couples $(x, y)$ pour lesquels on **peut** calculer $f(x, y)$.
:::

:::definition[Fonctions partielles]
On « gèle » une des deux variables :
- la fonction partielle $f_x : x \mapsto f(x, y)$, où $y$ est vu comme un **paramètre** (un nombre fixé) ;
- la fonction partielle $f_y : y \mapsto f(x, y)$, où c'est $x$ qui est fixé.

Ce sont des fonctions d'**une seule** variable : on sait les étudier (dérivée, variations, limites…).
:::

### Limite et continuité

:::definition[Limite]
On dit que $f(x, y)$ tend vers $l$ quand $(x, y)$ tend vers $(x_0, y_0)$ si $f(x, y)$ devient aussi proche de $l$ qu'on veut,
dès que le point $M = (x, y)$ est assez proche de $M_0 = (x_0, y_0)$ :

$$
\lim_{(x,y) \to (x_0,y_0)} f(x, y) = l \iff \forall \varepsilon > 0,\ \exists \alpha > 0,\ d(M, M_0) < \alpha \Rightarrow |f(x, y) - l| < \varepsilon
$$

**Important :** le point $M$ peut s'approcher de $M_0$ **par n'importe quel chemin** (en ligne droite, en spirale…). La limite doit être la même par tous les chemins.
:::

:::definition[Continuité]
$f$ est **continue** en $M_0 = (x_0, y_0)$ si $\displaystyle\lim_{(x,y) \to (x_0,y_0)} f(x, y) = f(x_0, y_0)$ :
la limite existe et vaut la valeur de la fonction. Concrètement : pas de « saut » ni de « trou » dans la carte.
:::

### Dérivées partielles

:::definition[Dérivées partielles d'ordre 1]
La **dérivée partielle de $f$ par rapport à $x$** en $(x_0, y_0)$ est la dérivée de la fonction partielle $f_x$ (on fait varier $x$, $y$ reste fixé à $y_0$) :

$$
\frac{\partial f}{\partial x}(x_0, y_0) = f'_x(x_0, y_0) = \lim_{x \to x_0} \frac{f(x, y_0) - f(x_0, y_0)}{x - x_0}
$$

De même, $\dfrac{\partial f}{\partial y}(x_0, y_0) = f'_y(x_0, y_0) = \displaystyle\lim_{y \to y_0} \frac{f(x_0, y) - f(x_0, y_0)}{y - y_0}$.
:::

:::remarque[En pratique]
Pour calculer $\dfrac{\partial f}{\partial x}$, on dérive **comme d'habitude par rapport à $x$**, en traitant $y$ **comme un nombre** (une constante).
Par exemple, $\dfrac{\partial}{\partial x}(5y) = 0$ et $\dfrac{\partial}{\partial x}(x^2 y) = 2x\,y$ (comme $\dfrac{d}{dx}(3x^2) = 6x$).
:::

:::definition[Fonction de classe C¹]
$f$ est **de classe $C^1$** en $(x_0, y_0)$ (ou sur un ouvert $U$) si ses deux dérivées partielles $\dfrac{\partial f}{\partial x}$ et $\dfrac{\partial f}{\partial y}$ existent et sont **continues** en ce point (ou sur $U$).
:::

:::definition[Dérivées partielles d'ordre 2]
Ce sont les dérivées partielles des dérivées partielles. Il y en a quatre :

$$
\frac{\partial^2 f}{\partial x^2} = \frac{\partial}{\partial x}\left(\frac{\partial f}{\partial x}\right) = f''_{x^2}
\qquad
\frac{\partial^2 f}{\partial y^2} = \frac{\partial}{\partial y}\left(\frac{\partial f}{\partial y}\right) = f''_{y^2}
$$

$$
\frac{\partial^2 f}{\partial x \partial y} = \frac{\partial}{\partial x}\left(\frac{\partial f}{\partial y}\right) = f''_{xy}
\qquad
\frac{\partial^2 f}{\partial y \partial x} = \frac{\partial}{\partial y}\left(\frac{\partial f}{\partial x}\right) = f''_{yx}
$$

Les deux dernières s'appellent les **dérivées croisées**.
:::

:::definition[Notation de Monge]
En un point $(x_0, y_0)$, on note souvent :

$$
p = \frac{\partial f}{\partial x}, \quad q = \frac{\partial f}{\partial y}, \quad r = \frac{\partial^2 f}{\partial x^2}, \quad s = \frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x}, \quad t = \frac{\partial^2 f}{\partial y^2}
$$

(toutes calculées au point $(x_0, y_0)$).
:::

### Extremums

:::definition[Maximum, minimum local]
- $f$ a un **maximum local** en $(x_0, y_0)$ si, tout près de ce point, $f(x, y) \leq f(x_0, y_0)$ : c'est un **sommet** de la carte.
- $f$ a un **minimum local** en $(x_0, y_0)$ si, tout près de ce point, $f(x, y) \geq f(x_0, y_0)$ : c'est un **creux**.
- Si l'inégalité est vraie **partout** (pas seulement tout près), on parle de maximum ou minimum **global** (ou absolu).
:::

:::definition[Point critique]
Un **point critique** de $f$ est un point où **les deux** dérivées partielles d'ordre 1 sont nulles : $p = q = 0$.
C'est un endroit où la carte est « plate » : un sommet, un creux… ou un **col** (point selle).
:::

## Propriétés et théorèmes

:::propriete[Propriétés de la distance]
Pour tous points $A$, $B$, $C$ :
- $d(A, B) = d(B, A)$ (la distance est symétrique) ;
- $d(A, B) \geq 0$, et $d(A, B) = 0 \Rightarrow A = B$ ;
- $d(A, B) \leq d(A, C) + d(C, B)$ (**inégalité triangulaire** : le chemin direct est le plus court).
:::

:::propriete[Opérations sur les limites et la continuité]
Les limites et la continuité se comportent comme pour les fonctions d'une variable : somme, produit, quotient (dénominateur non nul), composée.
Conséquence pratique : les polynômes en $x$ et $y$, $\cos$, $\sin$, $\exp$… sont continus, donc pour eux **on remplace simplement** $x$ par $x_0$ et $y$ par $y_0$.
:::

:::theoreme[Théorème de Schwarz]
Si $f$ admet des dérivées partielles d'ordre 2 **continues** (fonction de classe $C^2$), alors les dérivées croisées sont égales :

$$
\frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x} \qquad \left(f''_{xy} = f''_{yx}\right)
$$

L'ordre dans lequel on dérive n'a pas d'importance. (Le workshop, exercice 3, montre un cas où la fonction n'est pas $C^2$ et où l'égalité est fausse.)
:::

:::propriete[Approximation affine (fonction C¹)]
Près de $(x_0, y_0)$, une fonction de classe $C^1$ ressemble à un **plan** :

$$
f(x, y) \approx f(x_0, y_0) + (x - x_0)\,\frac{\partial f}{\partial x}(x_0, y_0) + (y - y_0)\,\frac{\partial f}{\partial y}(x_0, y_0)
$$
:::

:::correction
La diapo écrit le membre de gauche $f(x_0 + h, y_0 + h)$ mais utilise ensuite $x - x_0$ et $y - y_0$ à droite.
L'écriture cohérente est celle ci-dessus, avec $f(x, y)$ à gauche (ou bien $f(x_0 + h, y_0 + k)$ avec $h$ et $k$ à droite).
:::

:::propriete[Développement limité d'ordre 2]
Si $f$ est de classe $C^2$, près de $M_0 = (x_0, y_0)$, avec les notations de Monge :

$$
f(x, y) \approx f(x_0, y_0) + p(x - x_0) + q(y - y_0) + \frac{r(x - x_0)^2}{2} + s(x - x_0)(y - y_0) + \frac{t(y - y_0)^2}{2}
$$
:::

:::theoreme[Nature d'un point critique (critère rt − s²)]
Soit $f$ de classe $C^2$ et $(x_0, y_0)$ un point critique ($p = q = 0$). On calcule $r$, $s$, $t$ en ce point :
- si $rt - s^2 > 0$ : **extremum** ; c'est un **minimum** si $r > 0$, un **maximum** si $r < 0$ ;
- si $rt - s^2 < 0$ : **pas d'extremum** (c'est un col, ou point selle) ;
- si $rt - s^2 = 0$ : **on ne peut pas conclure** avec cette méthode ; il faut étudier le signe de $f(x, y) - f(x_0, y_0)$.
:::

## Méthodes

:::methode[Trouver l'ensemble de définition]
On cherche ce qui peut « bloquer » le calcul, et on écrit une condition pour chaque problème :
- une **racine carrée** : ce qui est dessous doit être $\geq 0$ ;
- un **logarithme** $\ln(\dots)$ : ce qui est dedans doit être $> 0$ (strictement) ;
- une **fraction** : le dénominateur doit être $\neq 0$.

On résout ces conditions (souvent en isolant $y$), puis on décrit l'ensemble (demi-plan, zone entre deux droites…).
Si rien ne bloque (polynôme, $\cos$, $\exp$…), $D_f = \mathbb{R}^2$.
:::

:::methode[Calculer une limite]
1. Si la fonction est continue au point (pas de division par 0…), **on remplace** $x$ et $y$ par les valeurs.
2. Si on obtient $\dfrac{\text{nombre non nul}}{0}$ : la limite est infinie **si le dénominateur garde un signe constant** (par exemple une somme de carrés) ; sinon la limite n'existe pas (voir l'exemple 2).
3. Si on obtient une forme indéterminée ($\frac{0}{0}$…), on cherche à **montrer que la limite n'existe pas** (méthode suivante) ou on simplifie.
:::

:::methode[Montrer qu'une limite n'existe pas]
On trouve **deux façons** de s'approcher du point qui donnent **deux limites différentes**. Méthode du cours : les **limites successives**
(d'abord $y \to 0$, puis $x \to 0$ ; puis dans l'autre ordre). Si on obtient deux résultats différents, la limite n'existe pas.
:::

:::complement[Une autre façon de faire]
On peut aussi s'approcher de $(0, 0)$ le long des droites $y = mx$ : on remplace $y$ par $mx$. Si le résultat dépend de $m$, la limite n'existe pas.
:::

:::methode[Calculer les dérivées partielles]
1. Pour $\dfrac{\partial f}{\partial x}$ : **$y$ est une constante**. On dérive chaque terme par rapport à $x$ ; un terme sans $x$ donne $0$.
2. Pour $\dfrac{\partial f}{\partial y}$ : **$x$ est une constante**.
3. Pour les dérivées d'ordre 2 : on recommence sur le résultat. Pour une fonction « gentille » (polynôme, exp, sin…), $s = f''_{xy} = f''_{yx}$ (Schwarz) : bonne vérification !
:::

:::methode[Trouver les extremums]
1. Calculer $\dfrac{\partial f}{\partial x}$ et $\dfrac{\partial f}{\partial y}$.
2. Résoudre le système $\begin{cases} \dfrac{\partial f}{\partial x} = 0 \\[2mm] \dfrac{\partial f}{\partial y} = 0 \end{cases}$ : ses solutions sont les **points critiques**.
3. Calculer $r = \dfrac{\partial^2 f}{\partial x^2}$, $s = \dfrac{\partial^2 f}{\partial x \partial y}$, $t = \dfrac{\partial^2 f}{\partial y^2}$ en **chaque** point critique.
4. Conclure avec le signe de $rt - s^2$ (puis de $r$). Calculer la valeur $f(x_0, y_0)$ si on la demande.
:::

## Exemples résolus

::::exemple[1. Ensembles de définition (diapos 9 à 12)]
Déterminer les ensembles de définition de $f(x, y) = x^3 - 3xy^2 + \cos(xy)$, $g(x, y) = \sqrt{4 - 2x + y}$ et $h(x, y) = x\ln(xy - x^2)$.

:::solution
- $f$ : que des polynômes et un cosinus, rien ne bloque : $D_f = \mathbb{R} \times \mathbb{R} = \mathbb{R}^2$.
- $g$ : une racine carrée, donc $4 - 2x + y \geq 0 \iff y \geq 2x - 4$.
  $D_g = \{(x, y) \in \mathbb{R}^2 \,;\, y \geq 2x - 4\}$ : c'est le demi-plan **au-dessus** de la droite $y = 2x - 4$ (droite comprise).
- $h$ : un logarithme, donc $xy - x^2 > 0 \iff x(y - x) > 0$. Un produit est positif quand les deux facteurs ont le même signe :

$$
x(y - x) > 0 \iff \begin{cases} x > 0 \text{ et } y - x > 0 \\ \text{ou} \\ x < 0 \text{ et } y - x < 0 \end{cases} \iff \begin{cases} y > x > 0 \\ \text{ou} \\ y < x < 0 \end{cases}
$$

$D_h = \{(x, y) \in \mathbb{R}^2 \,;\, y > x > 0 \text{ ou } y < x < 0\}$.
:::
::::

:::attention[Énoncé ambigu dans le support]
Sur la diapo 9, $h$ est écrite $x\ln(y^2 - x)$, puis sur les diapos 10 à 12 elle devient $x\ln(xy - x^2)$. La correction ne correspond qu'à **$x\ln(xy - x^2)$** : c'est cette version qui est utilisée ici.
:::

::::exemple[2. Calculs de limites (diapos 16 à 19)]
Calculer : a) $\displaystyle\lim_{(x,y)\to(3,4)} \frac{x^2 - y^2}{\sqrt{x^2 + y^2}}$ ; b) $\displaystyle\lim_{(x,y)\to(2,4)} \frac{x^2 - 5}{y - 4}$ ; c) $\displaystyle\lim_{(x,y)\to(1,0)} \frac{x^4 - x^3 + x^2 + x^2y^2}{(x - 1)^2 + y^2}$.

:::solution
**a)** La fonction est continue en $(3, 4)$ (le dénominateur vaut $5 \neq 0$) : on remplace.

$$
\frac{3^2 - 4^2}{\sqrt{3^2 + 4^2}} = \frac{9 - 16}{\sqrt{25}} = -\frac{7}{5}
$$

**b)** On remplace : $\dfrac{4 - 5}{4 - 4} = \dfrac{-1}{0}$. Le numérateur tend vers $-1$, le dénominateur $y - 4$ tend vers 0 **mais change de signe** :
- si $y \to 4$ par valeurs plus grandes ($y - 4 > 0$), le quotient tend vers $-\infty$ ;
- si $y \to 4$ par valeurs plus petites ($y - 4 < 0$), il tend vers $+\infty$.

La limite **n'existe pas**.

**c)** Le numérateur tend vers $1 - 1 + 1 + 0 = 1$ et le dénominateur $(x-1)^2 + y^2$ tend vers 0 **en restant positif** (somme de carrés) : la limite est $+\infty$.
:::
::::

:::correction
La diapo 18 conclut b) par « $-\frac{1}{0} = -\infty$ ». C'est faux : comme $y - 4$ peut être positif ou négatif près de 4, on obtient $-\infty$ d'un côté et $+\infty$ de l'autre, donc **la limite n'existe pas**.
En c) au contraire, le dénominateur est une somme de carrés (toujours $\geq 0$), donc $+\infty$ est juste.
:::

::::exemple[3. Une limite qui n'existe pas (diapos 20-21)]
Montrer que $\displaystyle\lim_{(x,y)\to(0,0)} \frac{2x^2 - y^2}{x^2 + 2y^2}$ n'existe pas.

:::solution
On calcule les limites successives dans les deux ordres :

$$
\lim_{x \to 0}\left(\lim_{y \to 0} \frac{2x^2 - y^2}{x^2 + 2y^2}\right) = \lim_{x \to 0} \frac{2x^2}{x^2} = 2
\qquad
\lim_{y \to 0}\left(\lim_{x \to 0} \frac{2x^2 - y^2}{x^2 + 2y^2}\right) = \lim_{y \to 0} \frac{-y^2}{2y^2} = -\frac{1}{2}
$$

En arrivant « le long de l'axe des $x$ » on trouve 2, « le long de l'axe des $y$ » on trouve $-\frac{1}{2}$ : deux résultats différents, donc **la limite n'existe pas**.
:::
::::

::::exemple[4. Dérivées partielles (diapos 24-25)]
Soit $f(x, y) = x^2y + y^2 + 3x$. Calculer $\dfrac{\partial f}{\partial x}$ et $\dfrac{\partial f}{\partial y}$.

:::solution
- Par rapport à $x$ ($y$ constant) : $x^2y \to 2xy$ ; $y^2 \to 0$ (pas de $x$) ; $3x \to 3$. Donc $\dfrac{\partial f}{\partial x} = 2xy + 3$.
- Par rapport à $y$ ($x$ constant) : $x^2y \to x^2$ ; $y^2 \to 2y$ ; $3x \to 0$. Donc $\dfrac{\partial f}{\partial y} = x^2 + 2y$.
:::
::::

::::exemple[5. Vérifier le théorème de Schwarz (diapos 30-31)]
Vérifier que $f(x, y) = x^3 + x^2y^3 - 2y^2$ vérifie le théorème de Schwarz.

:::solution
Dérivées d'ordre 1 : $\dfrac{\partial f}{\partial x} = 3x^2 + 2xy^3$ et $\dfrac{\partial f}{\partial y} = 3x^2y^2 - 4y$.

Dérivées croisées :

$$
\frac{\partial^2 f}{\partial y \partial x} = \frac{\partial}{\partial y}\left(3x^2 + 2xy^3\right) = 6xy^2
\qquad
\frac{\partial^2 f}{\partial x \partial y} = \frac{\partial}{\partial x}\left(3x^2y^2 - 4y\right) = 6xy^2
$$

Elles sont égales : le théorème de Schwarz est bien vérifié.
:::
::::

::::exemple[6. Un minimum évident (diapo 35)]
Montrer que $f(x, y) = x^2 + y^2$ a un minimum en $(0, 0)$.

:::solution
Un carré est toujours positif : $f(x, y) \geq 0$ pour tout $(x, y)$, et $f(x, y) = 0 \iff x = 0$ et $y = 0$.
Donc $f$ a un minimum en $(0, 0)$, qui vaut 0. C'est même un minimum **global** (valable sur tout le plan).
:::
::::

::::exemple[7. Recherche des extremums (diapos 38 à 40)]
Trouver les extremums de $f(x, y) = 3xy - x^3 - y^3$.

:::solution
**1. Points critiques.**

$$
\begin{cases} \dfrac{\partial f}{\partial x} = 3y - 3x^2 = 0 \\[2mm] \dfrac{\partial f}{\partial y} = 3x - 3y^2 = 0 \end{cases}
\iff
\begin{cases} y = x^2 \\ x = y^2 \end{cases}
\iff
\begin{cases} y = x^2 \\ x = x^4 \end{cases}
\iff
\begin{cases} y = x^2 \\ x(1 - x^3) = 0 \end{cases}
$$

Donc $x = 0$ ou $x = 1$ : deux points critiques, $O(0 ; 0)$ et $A(1 ; 1)$.

**2. Dérivées d'ordre 2.** $\dfrac{\partial^2 f}{\partial x^2} = -6x$, $\dfrac{\partial^2 f}{\partial y^2} = -6y$, $\dfrac{\partial^2 f}{\partial x \partial y} = 3$.

**3. En $O(0 ; 0)$** : $r = 0$, $t = 0$, $s = 3$, donc $rt - s^2 = -9 < 0$ : **pas d'extremum** (col).

**4. En $A(1 ; 1)$** : $r = -6$, $t = -6$, $s = 3$, donc $rt - s^2 = 36 - 9 = 27 > 0$, et $r < 0$ : **maximum local**.
Sa valeur : $f(1, 1) = 3 - 1 - 1 = 1$.
:::
::::

:::correction
Diapo 40 : pour le point $A$, il est écrit $s = \frac{\partial^2 f}{\partial x \partial y}(0 ; 0) = 3$ au lieu de $(1 ; 1)$. Comme $s = 3$ partout, la valeur est juste ; seule la notation du point est une coquille.
:::
