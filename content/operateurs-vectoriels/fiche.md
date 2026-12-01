## Les quatre opérateurs

| Opérateur | Part de | Donne | Formule |
|---|---|---|---|
| $\overrightarrow{\text{grad}}\,f = \vec\nabla f$ | scalaire | **vecteur** | $\left(\frac{\partial f}{\partial x},\ \frac{\partial f}{\partial y},\ \frac{\partial f}{\partial z}\right)$ |
| $\text{div}\,\vec V = \vec\nabla \cdot \vec V$ | vecteur | **scalaire** | $\frac{\partial \mathbf{P}}{\partial x} + \frac{\partial \mathbf{Q}}{\partial y} + \frac{\partial \mathbf{R}}{\partial z}$ |
| $\overrightarrow{\text{rot}}\,\vec V = \vec\nabla \wedge \vec V$ | vecteur | **vecteur** | voir ci-dessous |
| $\Delta f = \text{div}(\overrightarrow{\text{grad}}\,f)$ | scalaire | **scalaire** | $\frac{\partial^2 f}{\partial x^2} + \frac{\partial^2 f}{\partial y^2} + \frac{\partial^2 f}{\partial z^2}$ |

$$
\overrightarrow{\text{rot}}\,\vec V = \begin{pmatrix} \partial_y \mathbf{R} - \partial_z \mathbf{Q} \\ \partial_z \mathbf{P} - \partial_x \mathbf{R} \\ \partial_x \mathbf{Q} - \partial_y \mathbf{P} \end{pmatrix}
\qquad \vec V = (\mathbf{P}, \mathbf{Q}, \mathbf{R})
$$

## Propriétés clés

- $\overrightarrow{\text{rot}}(\overrightarrow{\text{grad}}\,f) = \vec 0$ (toujours, si $f$ est $C^2$).
- $\overrightarrow{\text{rot}}\,\vec V = \vec 0$ sur $\mathbb{R}^3$ $\Rightarrow$ $\vec V = \overrightarrow{\text{grad}}\,f$ : **potentiel scalaire** $f$, à une constante près.
- $\overrightarrow{\text{grad}}(fg) = f\,\overrightarrow{\text{grad}}\,g + g\,\overrightarrow{\text{grad}}\,f$ · $\text{div}(f\vec V) = f\,\text{div}\,\vec V + \overrightarrow{\text{grad}}\,f \cdot \vec V$ · $\overrightarrow{\text{rot}}(f\vec V) = f\,\overrightarrow{\text{rot}}\,\vec V + \overrightarrow{\text{grad}}\,f \wedge \vec V$.
- $\text{div} > 0$ : source (flux sortant) · $\text{div} < 0$ : puits (flux entrant).

## Trouver un potentiel (rot = 0)

1. $\frac{\partial f}{\partial y} = \mathbf{Q}$ → intégrer en $y$ : $f = \dots + h(x, z)$.
2. Comparer $\frac{\partial f}{\partial x}$ avec $\mathbf{P}$ → $h$ à $k(z)$ près.
3. Comparer $\frac{\partial f}{\partial z}$ avec $\mathbf{R}$ → $k$. Ajouter $+ C$. **Vérifier.**

## Coordonnées

- Cylindriques : $x = \rho\cos\varphi$, $y = \rho\sin\varphi$, $z = z$.
- Sphériques (cours) : $x = \rho\cos\theta\cos\varphi$, $y = \rho\sin\theta\cos\varphi$, $z = \rho\sin\varphi$, $\varphi \in [-\frac{\pi}{2}, \frac{\pi}{2}]$.
- Laplacien en polaires (2D) : $\Delta f = \frac{\partial^2 \varphi}{\partial r^2} + \frac{1}{r}\frac{\partial \varphi}{\partial r} + \frac{1}{r^2}\frac{\partial^2 \varphi}{\partial \theta^2}$ (workshop, ex. 9).

## Dérivation en chaîne

- $\frac{dy}{dt} = \frac{dy}{dx}\frac{dx}{dt}$ · $\frac{df}{dt} = \frac{\partial f}{\partial x}\frac{dx}{dt} + \frac{\partial f}{\partial y}\frac{dy}{dt}$
- $\frac{\partial f}{\partial s} = \frac{\partial f}{\partial x}\frac{\partial x}{\partial s} + \frac{\partial f}{\partial y}\frac{\partial y}{\partial s}$ (idem pour $t$).

## Pièges classiques

- Confondre la nature : un **gradient** et un **rotationnel** sont des **vecteurs**, une **divergence** et un **laplacien** sont des **nombres**.
- Divergence : $\mathbf{P}$ se dérive par rapport à $x$ (pas $y$ !).
- Rotationnel : l'ordre des soustractions ($\partial_y \mathbf{R} - \partial_z \mathbf{Q}$, pas l'inverse).
- Potentiel : la « constante » d'intégration dépend des autres variables.
