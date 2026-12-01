## Intégrales : $I = \int_a^b f(x)\,dx \approx J$

Pas $h = \dfrac{b - a}{n}$, points $x_i = a + i\,h$ ($x_0 = a$, $x_n = b$).

| Méthode | Formule | Erreur $\leq$ |
|---|---|---|
| Rectangles (point milieu) | $h \displaystyle\sum_{i=1}^{n} f\!\left(\tfrac{x_{i-1} + x_i}{2}\right)$ | $\dfrac{(b-a)^3}{24\,n^2}\,M_2$ |
| Trapèzes | $\dfrac{h}{2}\Big(f(a) + f(b) + 2\displaystyle\sum_{i=1}^{n-1} f(x_i)\Big)$ | $\dfrac{(b-a)^3}{12\,n^2}\,M_2$ |
| Simpson ($n$ **pair**) | $\dfrac{h}{3}\Big(f(a) + f(b) + 4\displaystyle\sum_{\text{impairs}} f(x_i) + 2\displaystyle\sum_{\text{pairs int.}} f(x_i)\Big)$ | $\dfrac{(b-a)^5}{180\,n^4}\,M_4$ |

- $M_2 = \sup_{[a,b]} |f''|$, $M_4 = \sup_{[a,b]} |f^{(4)}|$ (souvent atteints à un bord, ou quand $\sin$/$\cos$ vaut $\pm 1$).
- Coefficients : trapèzes $1, 2, \dots, 2, 1$ ($\times \frac{h}{2}$) ; Simpson $1, 4, 2, 4, \dots, 2, 4, 1$ ($\times \frac{h}{3}$).
- $n$ pour une précision $\varepsilon$ : majoration $\leq \varepsilon$, on isole $n$, on prend le premier entier (pair pour Simpson).
- Doubler $n$ : erreur $\div 4$ (rectangles, trapèzes), $\div 16$ (Simpson).
- Exact : rectangles et trapèzes pour $f$ affine ; Simpson pour un polynôme de degré $\leq 3$.

## Équations différentielles : $y' = f(x, y)$, $y(x_0) = y_0$

$x_{k+1} = x_k + h$ ; pour aller jusqu'à $X$ : $n = \frac{X - x_0}{h}$ pas.

| Méthode | Un pas | Ordre |
|---|---|---|
| Euler | $y_{k+1} = y_k + h\,f(x_k, y_k)$ | 1 |
| Point milieu | $y_{k+1} = y_k + h\,f\!\left(x_k + \frac{h}{2},\ y_k + \frac{h}{2}f(x_k, y_k)\right)$ | 2 |
| RK4 | $y_{k+1} = y_k + h\,\dfrac{p_1 + 2p_2 + 2p_3 + p_4}{6}$ | 4 |

RK4 : $p_1 = f(x_k, y_k)$, $p_2 = f\!\left(x_k + \frac{h}{2}, y_k + \frac{h}{2}p_1\right)$, $p_3 = f\!\left(x_k + \frac{h}{2}, y_k + \frac{h}{2}p_2\right)$, $p_4 = f(x_k + h, y_k + h\,p_3)$.

Complément (workshop) : **Euler modifiée** (Heun), ordre 2 : $\hat{y} = y_k + h f(x_k, y_k)$, $y_{k+1} = y_k + \frac{h}{2}\big(f(x_k, y_k) + f(x_{k+1}, \hat{y})\big)$.

## Ordre et erreur

- Ordre $p$ : erreur par pas $\sim h^{p+1}$, erreur totale $\sim h^p$.
- Pas divisé par 2 → erreur totale divisée par $2^p$ (2 pour Euler, 4 pour l'ordre 2, 16 pour RK4).

## Pièges classiques

- Simpson avec un nombre **impair** de morceaux : impossible.
- Oublier le facteur $\frac{h}{2}$ ou $\frac{h}{3}$ à la fin.
- Rectangles : prendre $f$ aux **milieux**, pas aux points $x_i$.
- Itérations : $f(x_k, y_k)$ utilise le **dernier** $y$ calculé ; ne pas arrondir trop tôt.
