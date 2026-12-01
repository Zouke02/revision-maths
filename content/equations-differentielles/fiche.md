## La méthode (1er et 2e ordre)

1. **Homogène** $(E_0)$ (second membre remplacé par 0) → $y_0$ avec l'équation caractéristique.
2. **Particulière** $y_1$ : même famille que $h(x)$ ; remplacer, identifier.
3. **Générale** : $y = y_0 + y_1$.
4. **Conditions initiales** : 1 condition au 1er ordre ($K$), 2 au 2e ordre ($A$, $B$ avec $y(x_0)$ et $y'(x_0)$).

## 1er ordre : $a\,y' + b\,y = h(x)$

- $a\,r + b = 0$, $r_0 = -\frac{b}{a}$, $\boxed{y_0 = K\,e^{r_0 x}}$.

| $h(x)$ | forme de $y_1$ |
|---|---|
| $P_n(x)$ | $\Psi_n(x)$ si $b \neq 0$ ; $x\,\Psi_n(x)$ si $b = 0$ |
| $P_n(x)\,e^{\lambda x}$ | $\Psi_n(x)\,e^{\lambda x}$ si $\lambda \neq r_0$ ; $x\,\Psi_n(x)\,e^{\lambda x}$ si $\lambda = r_0$ |
| $A\cos(px) + B\sin(px)$ | $C\cos(px) + D\sin(px)$ |

- **Lagrange** : $y = K(x)\,e^{r_0 x}$ → équation en $K'(x)$ → intégrer.

## 2e ordre : $a\,y'' + b\,y' + c\,y = h(x)$

$a\,r^2 + b\,r + c = 0$, $\Delta = b^2 - 4ac$ :

| $\Delta$ | racines | $y_0$ |
|---|---|---|
| $> 0$ | $r_1 \neq r_2$ réelles | $A\,e^{r_1 x} + B\,e^{r_2 x}$ |
| $= 0$ | $r$ double | $(Ax + B)\,e^{rx}$ |
| $< 0$ | $\alpha \pm i\beta$ | $e^{\alpha x}\left(A\cos\beta x + B\sin\beta x\right)$ |

| $h(x)$ | forme de $y_1$ |
|---|---|
| $P_n(x)$ | $\Psi_n$ si $c \neq 0$ ; $x\Psi_n$ si $c = 0$, $b \neq 0$ ; $x^2\Psi_n$ si $b = c = 0$ |
| $P_n(x)\,e^{\lambda x}$ | $\Psi_n e^{\lambda x}$ ; $\times x$ si $\lambda$ racine simple ; $\times x^2$ si racine double |
| $P_n(x)\cos(px)$ ou $\sin(px)$ | $\Psi_n\cos(px) + \Phi_n\sin(px)$ ; $\times x$ si $ip$ est racine |

## Dérivées utiles

- $(e^{rx})' = r\,e^{rx}$ · $(x\,e^{rx})' = (1 + rx)\,e^{rx}$ · $(x^2e^{rx})' = (2x + rx^2)\,e^{rx}$
- $(\cos px)' = -p\sin px$ · $(\sin px)' = p\cos px$

## Pièges classiques

- Oublier de multiplier par $x$ quand la forme essayée est **déjà** solution de l'homogène.
- Appliquer les conditions initiales à $y_0$ seule : il faut les appliquer à $y = y_0 + y_1$.
- Au 2e ordre, ne pas oublier $y'(x_0)$ : il faut **dériver toute** la solution générale.
- $\Delta < 0$ : la partie réelle $\alpha$ va dans l'exponentielle, la partie imaginaire $\beta$ dans $\cos$ et $\sin$.
