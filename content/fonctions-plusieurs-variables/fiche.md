## Domaine et limites

- $f : D_f \to \mathbb{R}$, $(x, y) \mapsto f(x, y)$. Distance : $d(M_1, M_2) = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.
- **Domaine** : $\sqrt{\;\cdot\;} \Rightarrow \geq 0$ · $\ln(\cdot) \Rightarrow > 0$ · dénominateur $\neq 0$. Sinon $D_f = \mathbb{R}^2$.
- **Limite** d'une fonction continue : on remplace. $\frac{a}{0}$ ($a \neq 0$) : $\pm\infty$ seulement si le dénominateur garde un signe, sinon pas de limite.
- **Pas de limite** : deux chemins → deux résultats (limites successives $x$ puis $y$ / $y$ puis $x$).
- **Continue** en $M_0$ : $\lim_{M \to M_0} f = f(M_0)$.

## Dérivées partielles

| Notation | Sens | En pratique |
|---|---|---|
| $p = \frac{\partial f}{\partial x}$ | dérivée par rapport à $x$ | $y$ = constante |
| $q = \frac{\partial f}{\partial y}$ | dérivée par rapport à $y$ | $x$ = constante |
| $r = \frac{\partial^2 f}{\partial x^2}$ | on redérive $p$ par rapport à $x$ | |
| $s = \frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x}$ | dérivées croisées | égales si $C^2$ (**Schwarz**) |
| $t = \frac{\partial^2 f}{\partial y^2}$ | on redérive $q$ par rapport à $y$ | |

- $C^1$ : $p$ et $q$ existent et sont continues.
- **Approximation affine** : $f(x, y) \approx f(x_0, y_0) + p\,(x - x_0) + q\,(y - y_0)$.
- **DL d'ordre 2** : $\dots + \frac{r}{2}(x - x_0)^2 + s(x - x_0)(y - y_0) + \frac{t}{2}(y - y_0)^2$.

## Extremums : la méthode

1. Résoudre $\begin{cases} p = 0 \\ q = 0 \end{cases}$ → **points critiques**.
2. En chaque point : calculer $r$, $s$, $t$ puis $rt - s^2$.

| $rt - s^2$ | Conclusion |
|---|---|
| $> 0$ et $r > 0$ | **minimum** local |
| $> 0$ et $r < 0$ | **maximum** local |
| $< 0$ | **pas d'extremum** (col / point selle) |
| $= 0$ | on ne peut pas conclure → signe de $f(x, y) - f(x_0, y_0)$ |

- Global : l'inégalité est vraie sur tout le domaine (ex. $x^2 + y^2 \geq 0$).

## Pièges classiques

- En dérivant par rapport à $x$, un terme **sans $x$** donne **0** (ex. $y^2$).
- $\frac{\partial}{\partial x}(x^2 y) = 2xy$ (le $y$ reste en facteur).
- Résoudre le système des points critiques **en entier** : ne pas oublier de solution ($x(1 - x^3) = 0$ donne $x = 0$ **ou** $x = 1$).
- $rt - s^2 < 0$ : ce n'est **pas** un maximum, c'est un col.
