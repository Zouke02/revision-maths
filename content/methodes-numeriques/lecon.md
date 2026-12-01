---
titre: Méthodes numériques
ordre: 6
resume: Calculer une valeur approchée quand le calcul exact est impossible - intégrales (rectangles, trapèzes, Simpson) et équations différentielles (Euler, point milieu, Runge-Kutta), avec le contrôle de l'erreur.
sources:
  - "Méthodes numériques - SAM.pptx (CESI)"
  - "Méthodes numériques - Workshop.pptx (9 exercices)"
---

:::idee
Parfois, on ne **sait pas** calculer exactement :
- une intégrale comme $\int_0^5 e^{\sin x}\,dx$ : $e^{\sin x}$ n'a pas de primitive qui s'écrit avec les fonctions usuelles ;
- ou bien on ne connaît $f$ qu'en **quelques points** (un tableau de mesures).

Une **méthode numérique** donne une **valeur approchée** avec seulement des additions et des multiplications, et une **majoration de l'erreur** (« je me trompe d'au plus tant »).

Deux familles dans ce chapitre :
1. **Intégrales** : on remplace $f$ par des morceaux simples dont on sait calculer l'aire (rectangles, trapèzes, paraboles).
2. **Équations différentielles** $y' = f(x, y)$ : on avance **pas à pas** en suivant la pente (Euler, point milieu, Runge-Kutta).
:::

## Définitions

:::definition[Subdivision et pas]
On coupe $[a, b]$ en $n$ morceaux de même largeur. Cette largeur est le **pas** :

$$
h = \frac{b - a}{n}
$$

On obtient $n + 1$ points régulièrement espacés : $x_i = a + i\,h$, pour $i = 0, 1, \dots, n$ (donc $x_0 = a$ et $x_n = b$).
:::

:::definition[Valeur exacte, valeur approchée]
$I(f) = \displaystyle\int_a^b f(x)\,dx$ est la valeur **exacte** ; $J(f)$ est la valeur **approchée** donnée par la méthode.
L'**erreur** est l'écart $|I(f) - J(f)|$.
:::

:::definition[Les nombres $M_2$ et $M_4$]
- $M_2 = \sup\limits_{x \in [a,b]} |f''(x)|$ : la plus grande valeur de $|f''|$ sur $[a, b]$ ;
- $M_4 = \sup\limits_{x \in [a,b]} |f^{(4)}(x)|$ : pareil avec la dérivée **4e**.

Ils mesurent « à quel point $f$ se courbe ». Plus $f$ se courbe, plus il est difficile de l'approcher par des morceaux simples.
:::

:::definition[Méthode numérique pour une équation différentielle]
On cherche la solution $u$ de $y' = f(x, y)$ qui vérifie $u(x_0) = y_0$.
On fixe un **pas** $h$ petit et on calcule **de proche en proche** des valeurs approchées

$$
y_1 \approx u(x_0 + h), \quad y_2 \approx u(x_0 + 2h), \quad y_3 \approx u(x_0 + 3h), \ \dots
$$

avec $x_k = x_0 + k\,h$. Chaque calcul s'appelle une **itération** (ou un pas).
:::

:::definition[Ordre d'une méthode]
Une méthode est **d'ordre $p$** si l'erreur faite **à chaque pas** est de l'ordre de $h^{p+1}$.
L'erreur **totale** (pour aller de $x_0$ jusqu'à un point fixé) est alors de l'ordre de $h^{p}$.

Plus $p$ est grand, plus la méthode est précise : Euler est d'ordre 1, le point milieu d'ordre 2, Runge-Kutta 4 d'ordre 4.
:::

:::remarque[Ce que ça veut dire en pratique]
Si on **divise le pas par 2**, l'erreur totale est divisée environ par $2$ (ordre 1), par $2^2 = 4$ (ordre 2), par $2^4 = 16$ (ordre 4).
:::

## Propriétés et théorèmes

### Intégrales

:::theoreme[Méthode des rectangles (point milieu)]
Sur chaque morceau $[x_{i-1}, x_i]$, on remplace $f$ par une **constante** : sa valeur au **milieu** $\alpha_i = \dfrac{x_{i-1} + x_i}{2}$. L'aire d'un rectangle vaut $h\,f(\alpha_i)$, donc

$$
J(f) = h \sum_{i=1}^{n} f(\alpha_i)
$$

Erreur :

$$
|I(f) - J(f)| \leq \frac{(b-a)^3}{24\,n^2}\,M_2
$$
:::

:::remarque
On pourrait prendre le point de gauche ($\alpha_i = x_{i-1}$) ou de droite ($\alpha_i = x_i$), mais c'est le **milieu** qui donne le meilleur résultat.
:::

:::theoreme[Méthode des trapèzes]
Sur chaque morceau, on remplace $f$ par une **droite** : on obtient un trapèze d'aire $h\,\dfrac{f(x_{i-1}) + f(x_i)}{2}$. En additionnant tous les trapèzes :

$$
J(f) = \frac{h}{2}\left(f(a) + f(b) + 2\sum_{i=1}^{n-1} f(x_i)\right)
$$

Erreur :

$$
|I(f) - J(f)| \leq \frac{(b-a)^3}{12\,n^2}\,M_2
$$
:::

:::theoreme[Méthode de Simpson]
Ici **$n$ doit être pair** : $n = 2m$. Sur chaque paire de morceaux $[x_{2i-2}, x_{2i}]$, on remplace $f$ par une **parabole** qui passe par les 3 points (polynôme de Lagrange de degré 2). Son aire vaut $\dfrac{h}{3}\big(f(x_{2i-2}) + 4f(x_{2i-1}) + f(x_{2i})\big)$. En additionnant :

$$
J(f) = \frac{h}{3}\left(f(a) + f(b) + 4\sum_{i=1}^{m} f(x_{2i-1}) + 2\sum_{i=1}^{m-1} f(x_{2i})\right)
$$

Erreur :

$$
|I(f) - J(f)| \leq \frac{(b-a)^5}{180\,n^4}\,M_4
$$
:::

:::remarque[Les coefficients à retenir]
- **Trapèzes** : $1, 2, 2, \dots, 2, 1$, le tout multiplié par $\dfrac{h}{2}$.
- **Simpson** : $1, 4, 2, 4, 2, \dots, 2, 4, 1$, le tout multiplié par $\dfrac{h}{3}$ : **4** aux indices **impairs**, **2** aux indices **pairs** de l'intérieur.
:::

:::correction
- Sur les diapos des trapèzes et de Simpson, la phrase « pour la formule des rectangles (point milieu), l'erreur est donnée par » a été recopiée : il s'agit bien de l'erreur des **trapèzes**, puis de **Simpson**.
- Pour Simpson, la diapo écrit « $M_2 = \sup|f^{(4)}(x)|$ » : cette constante s'appelle $M_4$ (dérivée **4e**), comme dans l'exemple qui suit.
- Diapos 29-30 : la formule recopiée « $2\sum f(x_{2i-1})$ » doit se lire $4\sum f(x_{2i-1})$.
:::

:::propriete[Comparer les méthodes]
- Si on **double $n$**, la majoration est divisée par $4$ pour les rectangles et les trapèzes (à cause du $n^2$), et par $16$ pour Simpson (à cause du $n^4$).
- Rectangles (point milieu) et trapèzes sont **exacts** pour une fonction affine ($f'' = 0$ donc $M_2 = 0$). Simpson est **exact** pour un polynôme de degré $\leq 3$ ($f^{(4)} = 0$ donc $M_4 = 0$).
- Pour une précision donnée, Simpson demande **beaucoup moins de points** : dans l'exemple du cours, $n = 12$ au lieu de $38$ (rectangles) ou $54$ (trapèzes).
:::

### Équations différentielles

:::theoreme[Méthode d'Euler]
Au point $(x_k, y_k)$, on connaît la pente de la solution : $f(x_k, y_k)$. On suit cette **tangente** sur une longueur $h$ :

$$
x_{k+1} = x_k + h, \qquad y_{k+1} = y_k + h\,f(x_k, y_k)
$$

On obtient une ligne brisée qui reste proche de la vraie courbe. C'est une méthode **d'ordre 1**.
:::

:::theoreme[Méthode du point milieu (ordre 2)]
On fait d'abord un **demi-pas d'Euler** pour arriver au point milieu $M$, on y lit la pente, puis on refait le pas **entier** avec cette pente-là :

$$
y_{k+1} = y_k + h\,f\!\left(x_k + \frac{h}{2},\ y_k + \frac{h}{2}\,f(x_k, y_k)\right)
$$

C'est une méthode **d'ordre 2** : en général bien meilleure qu'Euler pour le même pas.
:::

:::theoreme[Runge-Kutta d'ordre 4 (RK4)]
On calcule **4 pentes** :

$$
\begin{aligned}
p_1 &= f(x_k,\ y_k) \\
p_2 &= f\!\left(x_k + \tfrac{h}{2},\ y_k + \tfrac{h}{2}\,p_1\right) \\
p_3 &= f\!\left(x_k + \tfrac{h}{2},\ y_k + \tfrac{h}{2}\,p_2\right) \\
p_4 &= f\!\left(x_k + h,\ y_k + h\,p_3\right)
\end{aligned}
$$

puis leur **moyenne pondérée** et le pas :

$$
p = \frac{p_1 + 2p_2 + 2p_3 + p_4}{6}, \qquad x_{k+1} = x_k + h, \qquad y_{k+1} = y_k + h\,p
$$
:::

:::remarque
Le cours écrit ces formules pour le premier pas ($k = 0$) ; on les répète à chaque pas en partant du dernier point calculé.
Le point milieu et RK4 font partie des **méthodes de Runge-Kutta** : on avance avec une moyenne de pentes prises en des points voisins.
:::

:::complement[Euler modifiée (méthode de Heun), utilisée dans le workshop]
L'exercice 8 du workshop parle d'« Euler modifiée » : le cours ne la définit pas. La définition habituelle est

$$
\hat{y} = y_k + h\,f(x_k, y_k), \qquad y_{k+1} = y_k + \frac{h}{2}\Big(f(x_k, y_k) + f(x_{k+1}, \hat{y})\Big)
$$

On fait un pas d'Euler « pour voir » ($\hat{y}$), puis on refait le pas avec la **moyenne** des pentes au départ et à l'arrivée. C'est aussi une méthode de Runge-Kutta **d'ordre 2**.
:::

## Méthodes

:::methode[Calculer une intégrale approchée]
1. Calculer le pas $h = \dfrac{b - a}{n}$. Pour Simpson, vérifier que $n$ est **pair**.
2. Faire un **tableau** : les $x_i$ (et les milieux $\alpha_i$ pour les rectangles), puis les valeurs $f(x_i)$ avec 4 ou 5 décimales.
3. Appliquer la formule avec les bons coefficients ($\times\frac{h}{2}$ ou $\times\frac{h}{3}$ à la fin).
:::

:::methode[Majorer l'erreur]
1. Dériver $f$ deux fois (quatre fois pour Simpson).
2. Chercher $M_2$ (ou $M_4$) : la plus grande valeur de $|f''|$ (ou $|f^{(4)}|$) sur $[a, b]$. Souvent, elle est atteinte **à un bord** de l'intervalle, ou là où un $\sin$ ou un $\cos$ vaut $\pm 1$.
3. Remplacer dans la formule d'erreur de la méthode.
:::

:::methode[Trouver le nombre $n$ de morceaux pour une précision $\varepsilon$]
On veut « majoration $\leq \varepsilon$ », puis on isole $n$ :
- rectangles : $n \geq \sqrt{\dfrac{(b-a)^3\,M_2}{24\,\varepsilon}}$ ;
- trapèzes : $n \geq \sqrt{\dfrac{(b-a)^3\,M_2}{12\,\varepsilon}}$ ;
- Simpson : $n \geq \sqrt[4]{\dfrac{(b-a)^5\,M_4}{180\,\varepsilon}}$.

On prend le **premier entier** qui convient (le premier entier **pair** pour Simpson).
:::

:::methode[Faire des itérations (Euler, point milieu, RK4)]
1. Écrire $f(x, y)$ (tout ce qui est à droite de « $y' =$ »), puis $x_0$, $y_0$ et $h$.
2. Faire un **tableau** avec une ligne par pas : $k$, $x_k$, $y_k$, les pentes, $y_{k+1}$.
3. Garder 6 décimales pendant les calculs, n'arrondir qu'à la fin.
4. Pour aller de $x_0$ à $X$, il faut $n = \dfrac{X - x_0}{h}$ pas.
:::

## Exemples résolus

::::exemple[1. Rectangles (diapos 7 à 11)]
Calculer $\displaystyle\int_0^5 e^{\sin x}\,dx$ par la méthode des rectangles avec $n = 5$, majorer l'erreur, puis trouver $n$ pour une précision de $0{,}01$.

:::solution
$h = \dfrac{5 - 0}{5} = 1$, donc les milieux sont $0{,}5$ ; $1{,}5$ ; $2{,}5$ ; $3{,}5$ ; $4{,}5$.

| $\alpha_i$ | 0,5 | 1,5 | 2,5 | 3,5 | 4,5 |
|---|---|---|---|---|---|
| $f(\alpha_i) = e^{\sin \alpha_i}$ | 1,6151 | 2,7115 | 1,8193 | 0,7041 | 0,3762 |

$$
J = h \sum f(\alpha_i) = 1 \times (1{,}6151 + 2{,}7115 + 1{,}8193 + 0{,}7041 + 0{,}3762) \approx 7{,}2263
$$

**Erreur.** $f''(x) = -e^{\sin x}\left(\sin^2 x + \sin x - 1\right)$. Sa plus grande valeur absolue est atteinte quand $\sin x = 1$ : $M_2 = e$. Donc

$$
|I - J| \leq \frac{5^3}{24 \times 5^2}\,e = \frac{5e}{24} \approx 0{,}5663
$$

**Précision 0,01.** $n \geq \sqrt{\dfrac{125\,e}{24 \times 0{,}01}} \approx 37{,}6$, donc $n = 38$.

(Avec un très grand nombre de points, on trouve $I \approx 7{,}1891$ : l'erreur réelle, environ $0{,}037$, est bien sous la majoration.)
:::
::::

::::exemple[2. Trapèzes (diapos 15 à 19)]
Même intégrale par la méthode des trapèzes avec $n = 5$.

:::solution
$h = 1$, points $x_i = 0, 1, 2, 3, 4, 5$ :

| $x_i$ | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| $f(x_i)$ | 1 | 2,3198 | 2,4826 | 1,1516 | 0,4692 | 0,3833 |

$$
J = \frac{1}{2}\Big(1 + 0{,}3833 + 2\,(2{,}3198 + 2{,}4826 + 1{,}1516 + 0{,}4692)\Big) \approx 7{,}1147
$$

**Erreur** ($M_2 = e$) : $\dfrac{5^3}{12 \times 5^2}\,e = \dfrac{5e}{12} \approx 1{,}1326$.

**Précision 0,01** : $n \geq \sqrt{\dfrac{125\,e}{12 \times 0{,}01}} \approx 53{,}2$, donc $n = 54$.
:::
::::

::::exemple[3. Simpson (diapos 26 à 30)]
Même intégrale par la méthode de Simpson, en partageant $[0, 5]$ en 4 morceaux.

:::solution
Le nombre de morceaux doit être **pair** : $n = 4 = 2m$, $m = 2$, $h = \dfrac{5}{4} = 1{,}25$.

| $x_i$ | 0 | 1,25 | 2,5 | 3,75 | 5 |
|---|---|---|---|---|---|
| $f(x_i)$ | 1 | 2,5831 | 1,8193 | 0,5646 | 0,3833 |
| coefficient | 1 | 4 | 2 | 4 | 1 |

$$
J = \frac{1{,}25}{3}\Big(1 + 0{,}3833 + 4\,(2{,}5831 + 0{,}5646) + 2 \times 1{,}8193\Big) \approx 7{,}3387
$$

**Erreur.** $f^{(4)}(x) = e^{\sin x}\left(\sin^4 x + 6\sin^3 x + 5\sin^2 x - 5\sin x - 3\right)$, et $M_4 = 4e$ (atteint pour $\sin x = 1$) :

$$
|I - J| \leq \frac{5^5}{180 \times 4^4} \times 4e \approx 0{,}7374
$$

**Précision 0,01** : $n \geq \sqrt[4]{\dfrac{5^5 \times 4e}{180 \times 0{,}01}} \approx 11{,}7$ ; le premier entier **pair** est $n = 12$.
:::
::::

:::correction
Dans le tableau de la diapo 27, $f(3{,}75)$ est écrit $1{,}5646$ : la bonne valeur est $e^{\sin 3{,}75} \approx 0{,}5646$ (et c'est elle qui donne bien le résultat $7{,}3387$).
:::

:::attention
Avec **très peu de points**, Simpson n'est pas forcément meilleur : ici, avec $n = 4$, l'erreur réelle est environ $0{,}15$, contre $0{,}04$ et $0{,}07$ pour les rectangles et les trapèzes avec $n = 5$. Son avantage apparaît quand $n$ augmente : son erreur diminue en $\frac{1}{n^4}$, beaucoup plus vite.
:::

::::exemple[4. Euler, point milieu et RK4 sur $y' = y$ (exemple ajouté)]
La solution de $y' = y$, $y(0) = 1$ est $u(x) = e^x$, donc $u(1) = e \approx 2{,}718282$.
Approcher $u(1)$ avec un pas $h = 0{,}5$ (donc 2 pas) par chacune des trois méthodes.

:::solution
Ici $f(x, y) = y$.

**Euler** : $y_{k+1} = y_k + 0{,}5\,y_k = 1{,}5\,y_k$, donc $y_1 = 1{,}5$ puis $y_2 = 2{,}25$. Erreur : $0{,}47$.

**Point milieu** : demi-pas $y_k + 0{,}25\,y_k = 1{,}25\,y_k$, pente au milieu $1{,}25\,y_k$, donc $y_{k+1} = y_k + 0{,}5 \times 1{,}25\,y_k = 1{,}625\,y_k$.
$y_1 = 1{,}625$ puis $y_2 = 2{,}640625$. Erreur : $0{,}078$.

**RK4**, premier pas :

$$
p_1 = 1, \quad p_2 = 1 + 0{,}25 \times 1 = 1{,}25, \quad p_3 = 1 + 0{,}25 \times 1{,}25 = 1{,}3125, \quad p_4 = 1 + 0{,}5 \times 1{,}3125 = 1{,}65625
$$

$$
p = \frac{1 + 2{,}5 + 2{,}625 + 1{,}65625}{6} = 1{,}296875, \qquad y_1 = 1 + 0{,}5 \times 1{,}296875 = 1{,}6484375
$$

Le second pas se fait de la même façon en partant de $y_1$ : $y_2 \approx 2{,}717346$. Erreur : $0{,}0009$ seulement.

Plus l'ordre est grand, plus on est près de $e$ avec le même nombre de pas.
:::
::::
