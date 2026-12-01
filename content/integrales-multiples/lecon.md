---
titre: Intégrales doubles et triples
ordre: 3
resume: Calculer un volume, une aire ou une masse en intégrant sur un domaine du plan ou de l'espace - Fubini, bornes, coordonnées polaires et sphériques.
sources:
  - "Fonctions à plusieurs variables - SAM.pptx (diapos 41 à 54 : intégrale double)"
  - "Intégrales doubles - Théorème de Fubini.pdf (extrait de cours, p. 38-42)"
  - "Intégrales multiples - Examen corrigé.pdf (F. De Marçay, Orsay)"
  - "Outils mathématiques - Contrôle n°1 + corrigé (Rennes 1)"
  - "Fonctions à plusieurs variables - Workshop.pptx (exercices 5 à 9)"
---

:::idee
L'intégrale simple $\int_a^b f(x)\,dx$ calcule une **aire** sous une courbe, en découpant $[a, b]$ en petits morceaux.
L'**intégrale double** $\iint_D f(x, y)\,dx\,dy$ fait pareil en 2D : on découpe le domaine $D$ en petits rectangles et on additionne $f \times$ (aire du petit rectangle).
Si $f \geq 0$, on obtient le **volume** sous la surface $z = f(x, y)$. Avec $f = 1$, on obtient l'**aire** de $D$.
Et le secret pour la calculer : **on intègre une variable après l'autre** (théorème de Fubini).
:::

## Définitions

### Intégrale double sur un rectangle

:::definition[Intégrale double]
Soit $f$ continue sur le rectangle $\mathcal{R} = [a, b] \times [c, d]$. On découpe $[a, b]$ en $n$ morceaux de largeur $\Delta x = \frac{b - a}{n}$
et $[c, d]$ en $m$ morceaux de hauteur $\Delta y = \frac{d - c}{m}$. Dans chaque petit rectangle $\mathcal{R}_{kj}$, on choisit un point $\omega_{kj}$ et on forme la somme :

$$
S_{n,m} = \sum_{k} \sum_{j} f(\omega_{kj})\,\Delta x\,\Delta y
$$

Quand $n$ et $m$ deviennent très grands, $S_{n,m}$ tend vers une limite : c'est l'**intégrale double**

$$
\iint_{\mathcal{R}} f(x, y)\,dx\,dy = \iint_{\mathcal{R}} f(x, y)\,dA
$$
:::

:::remarque[Ce que ça représente]
- Avec $f = 1$ : $\iint_{\mathcal{R}} dx\,dy = (b - a)(d - c)$, c'est l'**aire** du rectangle.
- Si $f \geq 0$ : c'est le **volume** du « bloc » compris entre le plan $z = 0$ et la surface $z = f(x, y)$, au-dessus de $\mathcal{R}$.
:::

### Domaines plus généraux

:::definition[Domaine régulier]
- $\mathcal{D}$ est **régulier selon l'axe des $y$** s'il est compris entre deux droites **verticales** $x = a$, $x = b$ et deux courbes $y = \psi_1(x)$ (en bas) et $y = \psi_2(x)$ (en haut) :

$$
\mathcal{D} = \{(x, y) \,;\, a \leq x \leq b,\ \psi_1(x) \leq y \leq \psi_2(x)\}
$$

- $\mathcal{D}$ est **régulier selon l'axe des $x$** s'il est compris entre deux droites **horizontales** $y = c$, $y = d$ et deux courbes $x = \varphi_1(y)$ (à gauche) et $x = \varphi_2(y)$ (à droite) :

$$
\mathcal{D} = \{(x, y) \,;\, c \leq y \leq d,\ \varphi_1(y) \leq x \leq \varphi_2(y)\}
$$

- $\mathcal{D}$ est **régulier** s'il est régulier selon $x$ **ou** selon $y$ ; **élémentaire** s'il l'est selon les deux.
:::

:::correction
Diapo 46 : pour « régulier selon l'axe des $y$ », le support écrit $y = \psi_1(y)$ et $x \in [c, d]$. Il faut lire $y = \psi_1(x)$, $y = \psi_2(x)$ et $x \in [a, b]$ (les courbes dépendent de $x$, entre les droites $x = a$ et $x = b$).
:::

:::definition[Aire d'un domaine]
L'aire d'un domaine $\mathcal{D}$ du plan est $\mathcal{A}(\mathcal{D}) = \displaystyle\iint_{\mathcal{D}} dx\,dy$ (on intègre la fonction $1$).
:::

### Coordonnées polaires

:::definition[Coordonnées polaires]
Un point $M$ du plan est repéré par sa distance à l'origine $r = OM \geq 0$ et par l'angle $\theta$ entre l'axe des $x$ et $(OM)$ :

$$
x = r\cos\theta, \qquad y = r\sin\theta, \qquad r^2 = x^2 + y^2
$$

Un **disque** de centre $O$ et de rayon $R$ devient tout simplement : $0 \leq r \leq R$, $0 \leq \theta \leq 2\pi$.
:::

:::definition[Changement de variables, jacobien]
Si on pose $x = x(u, v)$ et $y = y(u, v)$, le **jacobien** est le déterminant

$$
J(u, v) = \begin{vmatrix} \dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v} \\[2mm] \dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v} \end{vmatrix} = \frac{\partial x}{\partial u}\frac{\partial y}{\partial v} - \frac{\partial x}{\partial v}\frac{\partial y}{\partial u}
$$

Il mesure comment les petites aires sont déformées : $dx\,dy = |J|\,du\,dv$.
:::

### Intégrales triples

:::complement[Intégrale triple (vue dans l'examen et le contrôle)]
Même idée en 3D : on découpe un solide $\mathcal{E}$ en petits cubes de volume $dx\,dy\,dz$ :
- $\iiint_{\mathcal{E}} dx\,dy\,dz$ = **volume** de $\mathcal{E}$ ;
- si $\mu(x, y, z)$ est une densité (kg/m³), $M = \iiint_{\mathcal{E}} \mu\,dx\,dy\,dz$ est la **masse** ;
- le **centre de gravité** a pour coordonnées $x_G = \frac{1}{M}\iiint x\,\mu$, $y_G = \frac{1}{M}\iiint y\,\mu$, $z_G = \frac{1}{M}\iiint z\,\mu$.

Les cours fournis ne traitent que l'intégrale double : ce paragraphe résume ce qu'utilisent l'examen et le contrôle.
:::

## Propriétés et théorèmes

:::theoreme[Théorème de Fubini (rectangle)]
Si $f$ est continue sur $\mathcal{R} = [a, b] \times [c, d]$ :

$$
\iint_{\mathcal{R}} f(x, y)\,dx\,dy = \int_a^b \left(\int_c^d f(x, y)\,dy\right) dx = \int_c^d \left(\int_a^b f(x, y)\,dx\right) dy
$$

On peut intégrer **d'abord par rapport à $y$** (avec $x$ fixé), puis par rapport à $x$ — ou l'inverse : **le résultat est le même**.
:::

:::propriete[Variables séparées]
Si $f(x, y) = g(x)\,h(y)$, l'intégrale double sur un rectangle est le **produit de deux intégrales simples** :

$$
\iint_{[a,b]\times[c,d]} g(x)h(y)\,dx\,dy = \left(\int_a^b g(x)\,dx\right)\left(\int_c^d h(y)\,dy\right)
$$
:::

:::theoreme[Fubini sur un domaine régulier]
- Domaine régulier selon $y$ (entre $x = a$, $x = b$, $y = \psi_1(x)$, $y = \psi_2(x)$) :

$$
\iint_{\mathcal{D}} f(x, y)\,dx\,dy = \int_a^b \left(\int_{\psi_1(x)}^{\psi_2(x)} f(x, y)\,dy\right) dx
$$

- Domaine régulier selon $x$ (entre $y = c$, $y = d$, $x = \varphi_1(y)$, $x = \varphi_2(y)$) :

$$
\iint_{\mathcal{D}} f(x, y)\,dx\,dy = \int_c^d \left(\int_{\varphi_1(y)}^{\varphi_2(y)} f(x, y)\,dx\right) dy
$$

**Règle d'or :** les bornes de l'intégrale **extérieure** sont des **nombres** ; celles de l'intégrale **intérieure** peuvent dépendre de l'autre variable.
:::

:::correction
Diapo 47 : les bornes de l'intégrale extérieure sont inversées dans le support ($\int_c^d$ pour le domaine régulier selon $y$, $\int_a^b$ pour celui selon $x$). Avec les définitions de la diapo 46, c'est $\int_a^b$ (variable $x$) dans le premier cas et $\int_c^d$ (variable $y$) dans le second, comme ci-dessus.
:::

:::propriete[Propriétés de l'intégrale double]
Pour $f$, $g$, $h$ continues sur $\mathcal{D}$ et $\lambda$ réel :
- **linéarité** : $\iint_{\mathcal{D}} (f + \lambda g) = \iint_{\mathcal{D}} f + \lambda \iint_{\mathcal{D}} g$ ;
- si $f \leq h$ sur $\mathcal{D}$, alors $\iint_{\mathcal{D}} f \leq \iint_{\mathcal{D}} h$ ;
- $\left|\iint_{\mathcal{D}} f\right| \leq \iint_{\mathcal{D}} |f|$ ;
- **découpage** : si $\mathcal{D} = \mathcal{D}_1 \cup \mathcal{D}_2$ sans partie commune (sauf leur bord), $\iint_{\mathcal{D}} f = \iint_{\mathcal{D}_1} f + \iint_{\mathcal{D}_2} f$.
:::

:::theoreme[Changement de variables, coordonnées polaires]
Avec un changement de variables $(u, v) \mapsto (x, y)$ qui envoie $\mathcal{D}'$ sur $\mathcal{D}$ :

$$
\iint_{\mathcal{D}} f(x, y)\,dx\,dy = \iint_{\mathcal{D}'} f\big(x(u, v), y(u, v)\big)\,|J(u, v)|\,du\,dv
$$

En **polaires**, le jacobien vaut $J = \begin{vmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{vmatrix} = r(\cos^2\theta + \sin^2\theta) = r$, donc :

$$
\iint_{\mathcal{D}} f(x, y)\,dx\,dy = \iint_{\mathcal{D}'} f(r\cos\theta, r\sin\theta)\,r\,dr\,d\theta
$$

⚠️ Ne jamais oublier le **$r$** : $dx\,dy = r\,dr\,d\theta$.
:::

:::complement[Intégrales triples : Fubini « par tranches » et coordonnées sphériques]
- **Par tranches** : si, à chaque hauteur $z$, la tranche horizontale du solide est un domaine plan $\mathcal{D}_z$ :
  $\iiint_{\mathcal{E}} f\,dx\,dy\,dz = \int_{z_1}^{z_2}\left(\iint_{\mathcal{D}_z} f\,dx\,dy\right) dz$. Pour le volume : $\text{Vol} = \int_{z_1}^{z_2} \text{Aire}(\mathcal{D}_z)\,dz$.
- **Sphériques** (convention du cours d'opérateurs vectoriels : $x = \rho\cos\theta\cos\varphi$, $y = \rho\sin\theta\cos\varphi$, $z = \rho\sin\varphi$, avec $\varphi \in [-\frac{\pi}{2}, \frac{\pi}{2}]$) : $dx\,dy\,dz = \rho^2\cos\varphi\,d\rho\,d\theta\,d\varphi$.
:::

## Méthodes

:::methode[Calculer une intégrale double]
1. **Dessiner** le domaine $\mathcal{D}$ (c'est l'étape qui évite 90 % des erreurs).
2. **Choisir l'ordre** : « on balaie » le domaine par des segments verticaux ($dy$ d'abord) ou horizontaux ($dx$ d'abord).
3. **Écrire les bornes** : pour $dy$ d'abord, $x$ va de $a$ à $b$ (nombres), et pour chaque $x$, $y$ va de la courbe du bas $\psi_1(x)$ à celle du haut $\psi_2(x)$.
4. **Intégrer de l'intérieur vers l'extérieur** : l'intégrale intérieure (en $y$) donne une fonction de $x$, qu'on intègre ensuite entre $a$ et $b$.
:::

:::methode[Bien choisir l'ordre d'intégration]
Les deux ordres donnent le même résultat, mais pas le même travail ! Si une primitive est difficile (intégration par parties, ou même impossible comme $e^{-y^2}$), essaie **l'autre ordre**.
Pour changer d'ordre : redessine le domaine et réécris les bornes dans l'autre sens.
:::

:::methode[Passer en coordonnées polaires]
Quand le domaine est un disque, une couronne, un quart de disque… ou quand $f$ contient $x^2 + y^2$ :
1. décrire le domaine avec $r$ et $\theta$ (ex. couronne : $r_1 \leq r \leq r_2$) ;
2. remplacer $x = r\cos\theta$, $y = r\sin\theta$ (et $x^2 + y^2 = r^2$) ;
3. remplacer $dx\,dy$ par $r\,dr\,d\theta$ ;
4. les bornes sont souvent des nombres : on sépare souvent les variables.
:::

:::methode[Volume ou intégrale triple par tranches]
1. Pour une hauteur $z$ fixée, dessiner la **tranche** $\mathcal{D}_z$ (disque, carré…).
2. Calculer son aire (ou l'intégrale double sur la tranche) en fonction de $z$.
3. Intégrer le résultat par rapport à $z$.
:::

## Exemples résolus

::::exemple[1. Fubini sur un rectangle, dans les deux ordres (exemple 3.8)]
Calculer $\iint_{\mathcal{R}} (xy + y^2 + 1)\,dx\,dy$ avec $\mathcal{R} = [1, 2] \times [0, 3]$.

:::solution
**D'abord par rapport à $y$** ($x$ fixé) :

$$
\int_0^3 (xy + y^2 + 1)\,dy = \left[\frac{1}{2}xy^2 + \frac{1}{3}y^3 + y\right]_{y=0}^{y=3} = \frac{9}{2}x + 12
$$

puis par rapport à $x$ : $\displaystyle\int_1^2 \left(\frac{9}{2}x + 12\right)dx = \left[\frac{9}{4}x^2 + 12x\right]_1^2 = 33 - 12 - \frac{9}{4} = \frac{75}{4}$.

**D'abord par rapport à $x$** : $\displaystyle\int_1^2 (xy + y^2 + 1)\,dx = \left[\frac{1}{2}x^2y + (y^2 + 1)x\right]_{x=1}^{x=2} = y^2 + \frac{3}{2}y + 1$,
puis $\displaystyle\int_0^3 \left(y^2 + \frac{3}{2}y + 1\right)dy = \left[\frac{1}{3}y^3 + \frac{3}{4}y^2 + y\right]_0^3 = 12 + \frac{27}{4} = \frac{75}{4}$.

Même résultat : c'est le **théorème de Fubini**.
:::
::::

::::exemple[2. Variables séparées (diapo 44)]
Soit $\mathcal{R} = [0, 1] \times [0, 2]$. Calculer $\iint_{\mathcal{R}} \left(1 + 4xy\,e^{x^2}e^{y^2}\right)dx\,dy$.

:::solution
On coupe en deux par linéarité. La première partie est l'aire du rectangle : $1 \times 2 = 2$. Dans la seconde, les variables sont séparées : $4xy\,e^{x^2}e^{y^2} = \left(2x\,e^{x^2}\right)\left(2y\,e^{y^2}\right)$.

$$
\iint_{\mathcal{R}} 4xy\,e^{x^2}e^{y^2}\,dx\,dy = \left(\int_0^1 2x\,e^{x^2}dx\right)\left(\int_0^2 2y\,e^{y^2}dy\right) = \left[e^{x^2}\right]_0^1\left[e^{y^2}\right]_0^2 = (e - 1)(e^4 - 1)
$$

Total : $2 + (e - 1)(e^4 - 1)$.
:::
::::

:::correction
Diapo 44 : la seconde intégrale est écrite $\int_c^d 2y\,e^{y^2}dy$ ; ici $c = 0$ et $d = 2$, c'est $\int_0^2$ (le résultat donné est juste).
:::

::::exemple[3. L'ordre d'intégration compte (exemple 3.10)]
Calculer $I = \iint_{[1,2]\times[0,2]} y\,e^{xy}\,dx\,dy$.

:::solution
**Bon choix : d'abord $x$.** Pour $y$ fixé, une primitive de $y\,e^{xy}$ par rapport à $x$ est $e^{xy}$ :

$$
\int_1^2 y\,e^{xy}\,dx = \left[e^{xy}\right]_{x=1}^{x=2} = e^{2y} - e^{y}
\qquad
I = \int_0^2 \left(e^{2y} - e^{y}\right)dy = \left[\frac{1}{2}e^{2y} - e^{y}\right]_0^2 = \frac{1}{2}e^4 - e^2 + \frac{1}{2}
$$

Dans l'autre ordre, il faudrait deux intégrations par parties : on retrouve le même résultat, mais avec beaucoup plus de calculs. **Choisir l'ordre judicieusement.**
:::
::::

::::exemple[4. Un triangle (diapo 50)]
Calculer $\iint_{\mathcal{D}} (x^2 + y^2)\,dx\,dy$ avec $\mathcal{D} = \{(x, y) \,;\, x \geq 0,\ y \geq 0,\ x + y \leq 1\}$.

:::solution
On dessine : c'est le triangle de sommets $(0, 0)$, $(1, 0)$, $(0, 1)$. Pour $x$ fixé entre 0 et 1, $y$ va de $0$ à $1 - x$ :

$$
\int_0^1 \left(\int_0^{1-x} (x^2 + y^2)\,dy\right)dx = \int_0^1 \left[x^2y + \frac{y^3}{3}\right]_0^{1-x} dx = \int_0^1 \left(x^2(1 - x) + \frac{(1 - x)^3}{3}\right)dx
$$

En développant : $x^2(1 - x) + \frac{(1-x)^3}{3} = -\frac{4}{3}x^3 + 2x^2 - x + \frac{1}{3}$, d'où

$$
\left[-\frac{x^4}{3} + \frac{2x^3}{3} - \frac{x^2}{2} + \frac{x}{3}\right]_0^1 = -\frac{1}{3} + \frac{2}{3} - \frac{1}{2} + \frac{1}{3} = \frac{1}{6}
$$
:::
::::

::::exemple[5. Entre deux paraboles (exemple 3.12)]
Calculer $I = \iint_{\mathcal{D}} (3x - 2y + 1)\,dx\,dy$, où $\mathcal{D}$ est compris entre les droites $x = 1$, $x = 4$ et les paraboles $y = (x - 2)^2 - 4$ et $y = -(x - 3)^2 + 4$.

:::solution
Posons $u(x) = (x - 2)^2 - 4 = x^2 - 4x$ (en bas) et $v(x) = -(x - 3)^2 + 4 = -x^2 + 6x - 5$ (en haut) : sur $[1, 4]$, $u(x) \leq v(x)$.
Le domaine est régulier selon $y$ :

$$
I = \int_1^4 \left(\int_{x^2 - 4x}^{-x^2 + 6x - 5} (3x - 2y + 1)\,dy\right)dx = \int_1^4 \Big[(3x + 1)y - y^2\Big]_{y=u(x)}^{y=v(x)}dx
$$

On remplace et on simplifie : $(3x + 1)(v - u) - v^2 + u^2 = -2x^3 - 2x^2 + 55x - 30$. Donc

$$
I = \int_1^4 \left(-2x^3 - 2x^2 + 55x - 30\right)dx = \left[-\frac{x^4}{2} - \frac{2x^3}{3} + \frac{55x^2}{2} - 30x\right]_1^4 = 153
$$
:::
::::

::::exemple[6. Un domaine délimité par une courbe (diapo 51)]
Calculer $\iint_{\mathcal{D}} xy\,dx\,dy$ avec $\mathcal{D} = \{(x, y) \,;\, x \geq 0,\ y \geq 0,\ xy + x + y \leq 1\}$.

:::solution
On isole $y$ : $y(1 + x) \leq 1 - x$, donc $0 \leq y \leq \dfrac{1 - x}{1 + x}$, ce qui impose $1 - x \geq 0$, soit $0 \leq x \leq 1$.

$$
\iint_{\mathcal{D}} xy\,dx\,dy = \int_0^1 \left(\int_0^{\frac{1-x}{1+x}} xy\,dy\right)dx = \frac{1}{2}\int_0^1 x\left(\frac{1 - x}{1 + x}\right)^2 dx
$$

Décomposition en éléments simples : $x\left(\frac{1 - x}{1 + x}\right)^2 = x - 4 + \frac{8}{1 + x} - \frac{4}{(1 + x)^2}$. Donc

$$
\frac{1}{2}\left[\frac{x^2}{2} - 4x + 8\ln(1 + x) + \frac{4}{1 + x}\right]_0^1 = \frac{1}{2}\left(\frac{1}{2} - 4 + 8\ln 2 + 2 - 4\right) = 4\ln 2 - \frac{11}{4}
$$
:::
::::

::::exemple[7. Aire d'un disque en coordonnées polaires]
Retrouver l'aire d'un disque de rayon $R$.

:::solution
En polaires, le disque est $0 \leq r \leq R$, $0 \leq \theta \leq 2\pi$, et $dx\,dy = r\,dr\,d\theta$ :

$$
\mathcal{A} = \int_0^{2\pi}\left(\int_0^R r\,dr\right)d\theta = 2\pi \times \frac{R^2}{2} = \pi R^2
$$

Sans le $r$ du jacobien, on aurait trouvé $2\pi R$ : c'est le **périmètre**, pas l'aire !
:::
::::

::::exemple[8. Une intégrale triple sur un cube (examen, ex. 3)]
Calculer $\iiint_A \dfrac{xy}{z^2}\,dx\,dy\,dz$ avec $A = [0, 1] \times [0, 1] \times [1, 2]$.

:::solution
Le domaine est un pavé et la fonction est à variables séparées :

$$
\iiint_A \frac{xy}{z^2} = \left(\int_0^1 x\,dx\right)\left(\int_0^1 y\,dy\right)\left(\int_1^2 \frac{dz}{z^2}\right) = \frac{1}{2} \times \frac{1}{2} \times \left[-\frac{1}{z}\right]_1^2 = \frac{1}{4} \times \frac{1}{2} = \frac{1}{8}
$$
:::
::::
