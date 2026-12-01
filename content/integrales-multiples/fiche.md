## L'essentiel

- $\iint_{\mathcal{D}} f\,dx\,dy$ : somme de $f \times$ (petite aire). $f = 1$ → **aire** de $\mathcal{D}$ ; $f \geq 0$ → **volume** sous $z = f(x, y)$.
- **Fubini** : on intègre une variable après l'autre, **de l'intérieur vers l'extérieur**. Sur un rectangle, l'ordre est libre.
- **Variables séparées** : $\iint_{[a,b]\times[c,d]} g(x)h(y) = \left(\int_a^b g\right)\left(\int_c^d h\right)$.

## Bornes : la règle d'or

| Domaine | Intégrale |
|---|---|
| $a \leq x \leq b$, $\psi_1(x) \leq y \leq \psi_2(x)$ | $\displaystyle\int_a^b \left(\int_{\psi_1(x)}^{\psi_2(x)} f\,dy\right)dx$ |
| $c \leq y \leq d$, $\varphi_1(y) \leq x \leq \varphi_2(y)$ | $\displaystyle\int_c^d \left(\int_{\varphi_1(y)}^{\varphi_2(y)} f\,dx\right)dy$ |

- Extérieur : des **nombres**. Intérieur : peut dépendre de l'autre variable.
- **Toujours dessiner** le domaine. Domaine compliqué → le **découper** : $\iint_{\mathcal{D}_1 \cup \mathcal{D}_2} = \iint_{\mathcal{D}_1} + \iint_{\mathcal{D}_2}$.
- Primitive difficile → **changer l'ordre** (redessiner, réécrire les bornes).

## Coordonnées polaires

- $x = r\cos\theta$, $y = r\sin\theta$, $x^2 + y^2 = r^2$, et surtout $\boxed{dx\,dy = r\,dr\,d\theta}$ (jacobien $= r$).
- Disque de rayon $R$ : $0 \leq r \leq R$, $0 \leq \theta \leq 2\pi$ · couronne : $r_1 \leq r \leq r_2$ · quart de disque ($x, y \geq 0$) : $0 \leq \theta \leq \frac{\pi}{2}$.
- Changement de variables général : $dx\,dy = |J|\,du\,dv$, $J = \frac{\partial x}{\partial u}\frac{\partial y}{\partial v} - \frac{\partial x}{\partial v}\frac{\partial y}{\partial u}$.

## Propriétés

- Linéarité · $f \leq h \Rightarrow \iint f \leq \iint h$ · $\left|\iint f\right| \leq \iint |f|$.
- Aire : $\mathcal{A}(\mathcal{D}) = \iint_{\mathcal{D}} dx\,dy = \int_a^b (\psi_2 - \psi_1)\,dx$.

## Intégrales triples (complément)

- Volume $= \iiint dx\,dy\,dz$ ; **par tranches** : $\text{Vol} = \int \text{Aire}(\mathcal{D}_z)\,dz$.
- Masse $M = \iiint \mu$ ; centre de gravité $x_G = \frac{1}{M}\iiint x\mu$ (idem $y_G$, $z_G$). Symétrie + fonction impaire → coordonnée nulle.
- Sphériques (convention du cours) : $x = \rho\cos\theta\cos\varphi$, $y = \rho\sin\theta\cos\varphi$, $z = \rho\sin\varphi$ ; $dx\,dy\,dz = \rho^2\cos\varphi\,d\rho\,d\theta\,d\varphi$.

## Pièges classiques

- Oublier le $r$ en polaires (on trouve un périmètre au lieu d'une aire).
- Mettre une variable dans les bornes de l'intégrale **extérieure**.
- Mettre en bas la courbe du haut (aire négative !).
