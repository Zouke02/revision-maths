---
titre: Opérateurs vectoriels
ordre: 4
resume: Gradient, divergence, rotationnel et laplacien - des outils pour décrire comment une grandeur varie dans l'espace, plus les changements de coordonnées et la dérivation en chaîne.
sources:
  - "Opérateurs vectoriels - SAM.pptx (ETS 16, CESI)"
  - "Opérateurs vectoriels - Workshop.pptx (9 exercices)"
---

:::idee
Dans l'espace, certaines grandeurs sont **un nombre en chaque point** (température, pression) : c'est un **champ scalaire**.
D'autres sont **un vecteur en chaque point** (vitesse d'un fluide, champ électrique, flux de chaleur) : c'est un **champ vectoriel**.
Les opérateurs vectoriels répondent à des questions simples :
- **gradient** : dans quelle direction ça monte le plus vite ?
- **divergence** : est-ce que ça « sort » ou ça « rentre » autour d'un point ?
- **rotationnel** : est-ce que ça « tourne » ?
- **laplacien** : le point est-il plus chaud ou plus froid que ses voisins ?

Ils utilisent tous les **dérivées partielles** du chapitre précédent.
:::

## Définitions

### Champs

:::definition[Champ scalaire, champ vectoriel]
- Un **champ scalaire** dans $\mathbb{R}^3$ est une fonction $f : \mathbb{R}^3 \to \mathbb{R}$, $(x, y, z) \mapsto f(x, y, z)$. Exemple : la température dans une pièce.
- Un **champ vectoriel** est une fonction $\vec V : \mathbb{R}^3 \to \mathbb{R}^3$ :

$$
\vec V(x, y, z) = \big(\mathbf{P}(x, y, z),\ \mathbf{Q}(x, y, z),\ \mathbf{R}(x, y, z)\big)
$$

Exemple : les champs électrique et magnétique.
:::

:::definition[L'opérateur nabla]
On note $\vec\nabla$ (« nabla ») le « vecteur » des dérivées partielles :

$$
\vec\nabla = \begin{pmatrix} \dfrac{\partial}{\partial x} \\[2mm] \dfrac{\partial}{\partial y} \\[2mm] \dfrac{\partial}{\partial z} \end{pmatrix}
$$

Ce n'est pas un vrai vecteur mais un **outil d'écriture** : on l'applique à une fonction comme on multiplierait.
:::

### Les quatre opérateurs

:::definition[Gradient]
Le **gradient** d'un champ **scalaire** $f$ est le champ de **vecteurs** :

$$
\overrightarrow{\text{grad}}\,f = \vec\nabla f = \begin{pmatrix} \dfrac{\partial f}{\partial x} \\[2mm] \dfrac{\partial f}{\partial y} \\[2mm] \dfrac{\partial f}{\partial z} \end{pmatrix}
$$

Il pointe dans la direction où $f$ **augmente le plus vite**. (On le définit de la même façon dans $\mathbb{R}^2$ ou $\mathbb{R}^n$.)
:::

:::definition[Divergence]
La **divergence** d'un champ de **vecteurs** $\vec V = (\mathbf{P}, \mathbf{Q}, \mathbf{R})$ est le **nombre** (champ scalaire) :

$$
\text{div}\,\vec V = \vec\nabla \cdot \vec V = \frac{\partial \mathbf{P}}{\partial x} + \frac{\partial \mathbf{Q}}{\partial y} + \frac{\partial \mathbf{R}}{\partial z}
$$

C'est un « produit scalaire » avec nabla : la 1re composante dérivée par rapport à $x$, la 2e par rapport à $y$, la 3e par rapport à $z$, et on additionne.
:::

:::definition[Rotationnel]
Le **rotationnel** de $\vec V = (\mathbf{P}, \mathbf{Q}, \mathbf{R})$ est le champ de **vecteurs** $\overrightarrow{\text{rot}}\,\vec V = \vec\nabla \wedge \vec V$ :

$$
\overrightarrow{\text{rot}}\,\vec V = \begin{vmatrix} \vec i & \dfrac{\partial}{\partial x} & \mathbf{P} \\[2mm] \vec j & \dfrac{\partial}{\partial y} & \mathbf{Q} \\[2mm] \vec k & \dfrac{\partial}{\partial z} & \mathbf{R} \end{vmatrix}
= \begin{pmatrix} \dfrac{\partial \mathbf{R}}{\partial y} - \dfrac{\partial \mathbf{Q}}{\partial z} \\[3mm] \dfrac{\partial \mathbf{P}}{\partial z} - \dfrac{\partial \mathbf{R}}{\partial x} \\[3mm] \dfrac{\partial \mathbf{Q}}{\partial x} - \dfrac{\partial \mathbf{P}}{\partial y} \end{pmatrix}
$$

Il mesure à quel point le champ **tourne** : un champ qui ne tourne pas a un rotationnel nul.
:::

:::remarque[Astuce de mémorisation du rotationnel]
Chaque composante utilise **les deux autres** lettres, dans l'ordre « circulaire » $x \to y \to z \to x$ :
1re composante (en $x$) : $\partial_y \mathbf{R} - \partial_z \mathbf{Q}$ ; 2e (en $y$) : $\partial_z \mathbf{P} - \partial_x \mathbf{R}$ ; 3e (en $z$) : $\partial_x \mathbf{Q} - \partial_y \mathbf{P}$.
:::

:::definition[Laplacien]
Le **laplacien** d'un champ **scalaire** $f$ est le **nombre** :

$$
\Delta f = \frac{\partial^2 f}{\partial x^2} + \frac{\partial^2 f}{\partial y^2} + \frac{\partial^2 f}{\partial z^2} = \text{div}\left(\overrightarrow{\text{grad}}\,f\right)
$$

(somme des dérivées secondes « pures » ; aucune dérivée croisée).
:::

:::correction
La diapo « Laplacien » écrit $\dfrac{\partial^2 f}{\partial^2 x}$ : la notation habituelle est $\dfrac{\partial^2 f}{\partial x^2}$ (le carré est sur le $x$ du bas).
:::

### Potentiel scalaire

:::definition[Champ qui dérive d'un potentiel]
On dit que $\vec V$ **dérive du potentiel scalaire** $f$ si $\vec V = \overrightarrow{\text{grad}}\,f$. Le potentiel est défini **à une constante près** ($f + C$ marche aussi).
:::

### Coordonnées cylindriques et sphériques

:::definition[Coordonnées cylindriques]
$(\rho, \varphi, z)$ avec $x = \rho\cos\varphi$, $y = \rho\sin\varphi$, $z = z$ ; $0 \leq \rho < +\infty$, $0 \leq \varphi < 2\pi$, $z \in \mathbb{R}$.
(Les coordonnées polaires du plan, plus la hauteur $z$ : pratique pour un poteau, un tuyau…)
:::

:::definition[Coordonnées sphériques (convention du cours)]
$(\rho, \theta, \varphi)$ avec

$$
x = \rho\cos\theta\cos\varphi, \qquad y = \rho\sin\theta\cos\varphi, \qquad z = \rho\sin\varphi
$$

$0 \leq \rho < +\infty$, $0 \leq \theta < 2\pi$ (longitude) et $-\frac{\pi}{2} \leq \varphi \leq \frac{\pi}{2}$ (latitude, comme sur un globe).
:::

:::correction
Sur la diapo, la latitude est notée tantôt $\phi$, tantôt $\varphi$ (c'est la même lettre), et son intervalle est écrit $-\frac{\pi}{2} \leq \phi < \frac{\pi}{2}$ : le pôle Nord $\varphi = \frac{\pi}{2}$ est aussi permis.
:::

:::attention[Attention aux conventions]
Beaucoup de livres utilisent une autre convention ($\varphi$ mesuré depuis l'axe $z$, avec $z = \rho\cos\varphi$). Utilise celle du cours, et vérifie toujours avec un point simple (par exemple le pôle Nord).
:::

## Propriétés et théorèmes

:::propriete[Règles de calcul]
Pour $f$, $g$ des champs scalaires, $\vec V$, $\vec V_1$, $\vec V_2$ des champs vectoriels et $\alpha$ une constante :
- $\overrightarrow{\text{grad}}(f + g) = \overrightarrow{\text{grad}}\,f + \overrightarrow{\text{grad}}\,g$ ; $\overrightarrow{\text{grad}}(\alpha f) = \alpha\,\overrightarrow{\text{grad}}\,f$ ; $\overrightarrow{\text{grad}}(fg) = f\,\overrightarrow{\text{grad}}\,g + g\,\overrightarrow{\text{grad}}\,f$ ;
- $\text{div}(\vec V_1 + \vec V_2) = \text{div}\,\vec V_1 + \text{div}\,\vec V_2$ ; $\text{div}(\alpha\vec V) = \alpha\,\text{div}\,\vec V$ ; $\text{div}(f\vec V) = f\,\text{div}\,\vec V + \overrightarrow{\text{grad}}\,f \cdot \vec V$ ;
- $\text{div}(\vec V_1 \wedge \vec V_2) = \vec V_2 \cdot \overrightarrow{\text{rot}}\,\vec V_1 - \vec V_1 \cdot \overrightarrow{\text{rot}}\,\vec V_2$ ;
- $\overrightarrow{\text{rot}}(\vec V_1 + \vec V_2) = \overrightarrow{\text{rot}}\,\vec V_1 + \overrightarrow{\text{rot}}\,\vec V_2$ ; $\overrightarrow{\text{rot}}(\alpha\vec V) = \alpha\,\overrightarrow{\text{rot}}\,\vec V$ ; $\overrightarrow{\text{rot}}(f\vec V) = f\,\overrightarrow{\text{rot}}\,\vec V + \overrightarrow{\text{grad}}\,f \wedge \vec V$.

(Ce sont les règles des dérivées : somme, constante, produit.)
:::

:::theoreme[Le rotationnel d'un gradient est nul]
Si $f$ a des dérivées secondes continues : $\overrightarrow{\text{rot}}\left(\overrightarrow{\text{grad}}\,f\right) = \vec 0$.

(C'est le théorème de Schwarz : par exemple la 3e composante vaut $\frac{\partial^2 f}{\partial x \partial y} - \frac{\partial^2 f}{\partial y \partial x} = 0$.)
:::

:::theoreme[Réciproque : existence d'un potentiel]
Si $\vec V$ est défini sur $\mathbb{R}^3$, à dérivées premières continues, et si $\overrightarrow{\text{rot}}\,\vec V = \vec 0$, alors il existe une fonction $f$ (définie à une constante près) telle que $\overrightarrow{\text{grad}}\,f = \vec V$ : **$\vec V$ dérive d'un potentiel scalaire**.
:::

:::propriete[Interprétation de la divergence]
- $\text{div}\,\vec V > 0$ en un point : le flux est plutôt **sortant** (une « source ») ;
- $\text{div}\,\vec V < 0$ : flux plutôt **entrant** (un « puits ») ;
- $\text{div}\,\vec V = 0$ : ce qui entre et ce qui sort se compensent.
:::

:::theoreme[Dérivation en chaîne]
- **Une variable** : si $y = f(x)$ et $x = g(t)$, alors $\dfrac{dy}{dt} = \dfrac{dy}{dx}\,\dfrac{dx}{dt}$.
- **Cas 1** : si $f(x, y)$ avec $x = g(t)$ et $y = h(t)$, alors

$$
\frac{df}{dt} = \frac{\partial f}{\partial x}\frac{dx}{dt} + \frac{\partial f}{\partial y}\frac{dy}{dt}
$$

- **Cas 2** : si $f(x, y)$ avec $x = g(s, t)$ et $y = h(s, t)$, alors

$$
\frac{\partial f}{\partial s} = \frac{\partial f}{\partial x}\frac{\partial x}{\partial s} + \frac{\partial f}{\partial y}\frac{\partial y}{\partial s}
\qquad
\frac{\partial f}{\partial t} = \frac{\partial f}{\partial x}\frac{\partial x}{\partial t} + \frac{\partial f}{\partial y}\frac{\partial y}{\partial t}
$$

En clair : pour chaque « chemin » de $f$ vers la variable, on multiplie les dérivées le long du chemin, puis on additionne tous les chemins.
:::

## Méthodes

:::methode[Calculer un gradient, une divergence, un laplacien]
1. **Gradient** (part d'un nombre $f$, donne un vecteur) : les trois dérivées partielles $\left(\frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z}\right)$.
2. **Divergence** (part d'un vecteur, donne un nombre) : $\frac{\partial \mathbf{P}}{\partial x} + \frac{\partial \mathbf{Q}}{\partial y} + \frac{\partial \mathbf{R}}{\partial z}$ — chaque composante dérivée par rapport à **sa** variable.
3. **Laplacien** (part d'un nombre, donne un nombre) : dériver deux fois par rapport à $x$, deux fois par rapport à $y$, deux fois par rapport à $z$, et additionner.

Vérifie toujours la **nature du résultat** : vecteur ou nombre ?
:::

:::methode[Calculer un rotationnel]
1. Écrire $\mathbf{P}$, $\mathbf{Q}$, $\mathbf{R}$.
2. Calculer les 6 dérivées utiles : $\partial_y \mathbf{R}$, $\partial_z \mathbf{Q}$, $\partial_z \mathbf{P}$, $\partial_x \mathbf{R}$, $\partial_x \mathbf{Q}$, $\partial_y \mathbf{P}$.
3. Assembler : $\left(\partial_y \mathbf{R} - \partial_z \mathbf{Q} ;\ \partial_z \mathbf{P} - \partial_x \mathbf{R} ;\ \partial_x \mathbf{Q} - \partial_y \mathbf{P}\right)$.
:::

:::methode[Trouver un potentiel scalaire]
1. Vérifier que $\overrightarrow{\text{rot}}\,\vec V = \vec 0$ (sinon, il n'y a pas de potentiel).
2. Intégrer une équation, par exemple $\frac{\partial f}{\partial y} = \mathbf{Q}$ par rapport à $y$ : $f = (\dots) + h(x, z)$ — la « constante » d'intégration peut dépendre des **autres** variables.
3. Dériver ce résultat par rapport à $x$ et comparer avec $\mathbf{P}$ : on trouve $\frac{\partial h}{\partial x}$, donc $h$ à une fonction $k(z)$ près.
4. Dériver par rapport à $z$ et comparer avec $\mathbf{R}$ : on trouve $k$. Ajouter une constante $C$.
5. **Vérifier** : $\overrightarrow{\text{grad}}\,f$ doit redonner $\vec V$.
:::

## Exemples résolus

::::exemple[1. Un gradient (diapos 4-5)]
Trouver le gradient de $f(x, y, z) = x^2\sin(yz)$.

:::solution
On dérive par rapport à chaque variable, les deux autres étant constantes :

$$
\overrightarrow{\text{grad}}\,f = \begin{pmatrix} \frac{\partial f}{\partial x} \\[1mm] \frac{\partial f}{\partial y} \\[1mm] \frac{\partial f}{\partial z} \end{pmatrix} = \begin{pmatrix} 2x\sin(yz) \\ x^2 z\cos(yz) \\ x^2 y\cos(yz) \end{pmatrix}
$$

(Pour $\frac{\partial}{\partial y}\sin(yz)$ : dérivée de $\sin$, fois la dérivée de $yz$ par rapport à $y$, qui est $z$.)
:::
::::

::::exemple[2. Rotationnel nul et potentiel (diapos 10-11)]
Soit $\vec V = (2xy + z^3,\ x^2,\ 3xz^2)$. Vérifier que $\overrightarrow{\text{rot}}\,\vec V = \vec 0$ et trouver un potentiel scalaire $f$.

:::solution
$\mathbf{P} = 2xy + z^3$, $\mathbf{Q} = x^2$, $\mathbf{R} = 3xz^2$.

$$
\overrightarrow{\text{rot}}\,\vec V = \begin{pmatrix} \partial_y \mathbf{R} - \partial_z \mathbf{Q} \\ \partial_z \mathbf{P} - \partial_x \mathbf{R} \\ \partial_x \mathbf{Q} - \partial_y \mathbf{P} \end{pmatrix} = \begin{pmatrix} 0 - 0 \\ 3z^2 - 3z^2 \\ 2x - 2x \end{pmatrix} = \vec 0
$$

Donc il existe $f$ avec $\frac{\partial f}{\partial x} = 2xy + z^3$, $\frac{\partial f}{\partial y} = x^2$, $\frac{\partial f}{\partial z} = 3xz^2$.

- La 2e équation donne $f = x^2y + h(x, z)$.
- Alors $\frac{\partial f}{\partial x} = 2xy + \frac{\partial h}{\partial x}$ ; avec la 1re : $\frac{\partial h}{\partial x} = z^3$, donc $h = xz^3 + k(z)$.
- Donc $f = x^2y + xz^3 + k(z)$ et $\frac{\partial f}{\partial z} = 3xz^2 + k'(z)$ ; avec la 3e : $k'(z) = 0$, donc $k = C$.

$$
f(x, y, z) = x^2y + xz^3 + C
$$
:::
::::

::::exemple[3. Une divergence (diapos 14-15)]
Trouver la divergence de $\vec V(x, y, z) = \big(\sin(xy),\ 0,\ \cos(xz)\big)$.

:::solution
$$
\text{div}\,\vec V = \frac{\partial}{\partial x}\sin(xy) + \frac{\partial}{\partial y}0 + \frac{\partial}{\partial z}\cos(xz) = y\cos(xy) + 0 - x\sin(xz)
$$

donc $\text{div}\,\vec V = y\cos(xy) - x\sin(xz)$.
:::
::::

::::exemple[4. Un laplacien (diapos 16-17)]
Calculer le laplacien de $f(x, y, z) = 3x^2y + 7e^{3y} - 9\cos z$.

:::solution
$$
\frac{\partial^2 f}{\partial x^2} = 6y \qquad \frac{\partial^2 f}{\partial y^2} = 7 \times 9\,e^{3y} = 63\,e^{3y} \qquad \frac{\partial^2 f}{\partial z^2} = 9\cos z
$$

(par exemple $\frac{\partial f}{\partial z} = 9\sin z$ puis $\frac{\partial^2 f}{\partial z^2} = 9\cos z$). Donc

$$
\Delta f = 6y + 63\,e^{3y} + 9\cos z
$$
:::
::::

::::exemple[5. Dérivation en chaîne (diapos 19 à 24)]
a) $x(t) = t^2$ et $y(x) = \sin x$ : calculer $\frac{dy}{dt}$.
b) $f(x, y) = x^2y + \sin y$, $x(t) = t^2$, $y(t) = e^t$ : calculer $\frac{df}{dt}$.
c) $f(x, y) = x^2 + y^2$, $x = s\cos t$, $y = s\sin t$ : calculer $\frac{\partial f}{\partial s}$ et $\frac{\partial f}{\partial t}$.

:::solution
**a)** $\dfrac{dy}{dt} = \dfrac{dy}{dx}\dfrac{dx}{dt} = \cos x \times 2t = 2t\cos(t^2)$.

**b)** $\frac{\partial f}{\partial x} = 2xy$, $\frac{\partial f}{\partial y} = x^2 + \cos y$, $\frac{dx}{dt} = 2t$, $\frac{dy}{dt} = e^t$ :

$$
\frac{df}{dt} = 2xy \times 2t + (x^2 + \cos y)\,e^t = 2t^2e^t \times 2t + \left(t^4 + \cos(e^t)\right)e^t = 4t^3e^t + \left(t^4 + \cos(e^t)\right)e^t
$$

**c)** $\frac{\partial f}{\partial x} = 2x$, $\frac{\partial f}{\partial y} = 2y$, $\frac{\partial x}{\partial s} = \cos t$, $\frac{\partial y}{\partial s} = \sin t$, $\frac{\partial x}{\partial t} = -s\sin t$, $\frac{\partial y}{\partial t} = s\cos t$ :

$$
\frac{\partial f}{\partial s} = 2s\cos t \cos t + 2s\sin t \sin t = 2s \qquad \frac{\partial f}{\partial t} = 2s\cos t(-s\sin t) + 2s\sin t(s\cos t) = 0
$$

Logique : $f = x^2 + y^2 = s^2$ ne dépend que de $s$ (la distance à l'origine).
:::
::::

:::correction
Diapo 24 : la dérivée $\frac{\partial y}{\partial t} = s\cos t$ est notée par erreur $\frac{\partial x}{\partial t}$ (le résultat est juste).
:::
