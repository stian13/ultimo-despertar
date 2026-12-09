# El Último Despertar — Banco de preguntas y respuestas

Total: **41 preguntas** sobre 8 temas de cálculo integral.

> En el juego las opciones se **barajan**; aquí la respuesta correcta está marcada con ✅.

## Índice

1. [Sumas de Riemann](#tema-1)  (5 preguntas)
2. [Antiderivadas e integral indefinida](#tema-2)  (5 preguntas)
3. [Integración por sustitución](#tema-3)  (5 preguntas)
4. [Integrales trigonométricas](#tema-4)  (5 preguntas)
5. [Sustitución trigonométrica](#tema-5)  (5 preguntas)
6. [Fracciones parciales](#tema-6)  (5 preguntas)
7. [Teorema fundamental e integral definida](#tema-7)  (6 preguntas)
8. [Área bajo la curva](#tema-8)  (5 preguntas)

---

<a id="tema-1"></a>
## Tema 1: Sumas de Riemann

📚 **Se estudia en:** Libro 1 del juego: «Sumas de Riemann» (7 páginas). *Tema general:* Sumas de Riemann y definición de integral definida.

### Pregunta 1 — ★☆☆ Fácil

Calcula la suma de Riemann <b>izquierda</b> de $f(x)=x$ en $[0,4]$ con $n=4$ rectángulos.

- A) $6$  ✅
- B) $10$
- C) $8$
- D) $4$

**Respuesta correcta:** A) $6$

**Explicación:** $\Delta x=\frac{4-0}{4}=1$. Extremos izquierdos: $0,1,2,3$. $L_4=1\cdot(0+1+2+3)=6$. (La suma derecha daría $10$.)

---

### Pregunta 2 — ★☆☆ Fácil

Con $f(x)=x^2$ en $[0,2]$ y $n=2$, la suma de Riemann <b>derecha</b> es:

- A) $5$  ✅
- B) $1$
- C) $4$
- D) $6$

**Respuesta correcta:** A) $5$

**Explicación:** $\Delta x=1$. Extremos derechos: $1$ y $2$. $R_2=1\cdot(1^2+2^2)=5$.

---

### Pregunta 3 — ★☆☆ Fácil

Si $[a,b]=[2,10]$ y se usan $n=4$ rectángulos, ¿cuánto vale $\Delta x$?

- A) $2$  ✅
- B) $4$
- C) $8$
- D) $\tfrac12$

**Respuesta correcta:** A) $2$

**Explicación:** $\Delta x=\dfrac{b-a}{n}=\dfrac{10-2}{4}=2$.

---

### Pregunta 4 — ★★☆ Intermedia

Suma de Riemann con <b>punto medio</b> de $f(x)=x^2$ en $[0,4]$ con $n=2$:

- A) $20$  ✅
- B) $8$
- C) $40$
- D) $28$

**Respuesta correcta:** A) $20$

**Explicación:** $\Delta x=2$. Subintervalos $[0,2]$ y $[2,4]$, puntos medios $1$ y $3$. $M_2=2\,(1^2+3^2)=20$.

---

### Pregunta 5 — ★★☆ Intermedia

¿Qué representa $\displaystyle\lim_{n\to\infty}\sum_{i=1}^n f(x_i^*)\,\Delta x$?

- A) La integral definida $\int_a^b f(x)\,dx$  ✅
- B) La derivada $f'(x)$
- C) El valor $f(b)-f(a)$
- D) La pendiente de la recta secante

**Respuesta correcta:** A) La integral definida $\int_a^b f(x)\,dx$

**Explicación:** Ese límite es la definición de integral definida: el área (con signo) bajo la curva entre $a$ y $b$.

---

<a id="tema-2"></a>
## Tema 2: Antiderivadas e integral indefinida

📚 **Se estudia en:** Libro 2 del juego: «Antiderivadas e integrales indefinidas» (6 páginas). *Tema general:* Antiderivadas, integral indefinida y reglas básicas de integración.

### Pregunta 6 — ★☆☆ Fácil

$\displaystyle\int x^3\,dx=$

- A) $\dfrac{x^4}{4}+C$  ✅
- B) $x^4+C$
- C) $3x^2+C$
- D) $\dfrac{x^4}{3}+C$

**Respuesta correcta:** A) $\dfrac{x^4}{4}+C$

**Explicación:** Regla de la potencia: $\int x^n dx=\frac{x^{n+1}}{n+1}+C$. Con $n=3$: $\frac{x^4}{4}+C$.

---

### Pregunta 7 — ★☆☆ Fácil

$\displaystyle\int (6x^2-4x+5)\,dx=$

- A) $2x^3-2x^2+5x+C$  ✅
- B) $2x^3-4x^2+5x+C$
- C) $6x^3-4x^2+5x+C$
- D) $12x-4+C$

**Respuesta correcta:** A) $2x^3-2x^2+5x+C$

**Explicación:** Término a término: $6\frac{x^3}{3}=2x^3$, $4\frac{x^2}{2}=2x^2$, $\int5\,dx=5x$.

---

### Pregunta 8 — ★☆☆ Fácil

$\displaystyle\int\left(e^x+\frac1x\right)dx=$

- A) $e^x+\ln|x|+C$  ✅
- B) $e^x-\dfrac1{x^2}+C$
- C) $xe^x+\ln x+C$
- D) $e^x+\dfrac{1}{x^2}+C$

**Respuesta correcta:** A) $e^x+\ln|x|+C$

**Explicación:** $\int e^xdx=e^x$ y $\int\frac1xdx=\ln|x|$.

---

### Pregunta 9 — ★★☆ Intermedia

$\displaystyle\int\sqrt{x}\,dx=$

- A) $\dfrac23x^{3/2}+C$  ✅
- B) $\dfrac32x^{3/2}+C$
- C) $\dfrac12x^{-1/2}+C$
- D) $\dfrac23x^{1/2}+C$

**Respuesta correcta:** A) $\dfrac23x^{3/2}+C$

**Explicación:** $\sqrt x=x^{1/2}$. $\int x^{1/2}dx=\frac{x^{3/2}}{3/2}=\frac23x^{3/2}$.

---

### Pregunta 10 — ★★☆ Intermedia

Si $F'(x)=2x$ y $F(1)=3$, entonces $F(x)=$

- A) $x^2+2$  ✅
- B) $x^2+3$
- C) $x^2$
- D) $2x+1$

**Respuesta correcta:** A) $x^2+2$

**Explicación:** $F(x)=x^2+C$. $F(1)=1+C=3\Rightarrow C=2$.

---

<a id="tema-3"></a>
## Tema 3: Integración por sustitución

📚 **Se estudia en:** Libro 3 del juego: «Integración por sustitución» (7 páginas). *Tema general:* Método de sustitución (cambio de variable).

### Pregunta 11 — ★☆☆ Fácil

$\displaystyle\int 2x\,(x^2+1)^5\,dx=$

- A) $\dfrac{(x^2+1)^6}{6}+C$  ✅
- B) $(x^2+1)^6+C$
- C) $\dfrac{(x^2+1)^6}{12}+C$
- D) $\dfrac{2x(x^2+1)^6}{6}+C$

**Respuesta correcta:** A) $\dfrac{(x^2+1)^6}{6}+C$

**Explicación:** $u=x^2+1$, $du=2x\,dx$. $\int u^5du=\frac{u^6}{6}$.

---

### Pregunta 12 — ★☆☆ Fácil

$\displaystyle\int\cos(3x)\,dx=$

- A) $\dfrac{\sin(3x)}{3}+C$  ✅
- B) $3\sin(3x)+C$
- C) $\sin(3x)+C$
- D) $-\dfrac{\sin(3x)}{3}+C$

**Respuesta correcta:** A) $\dfrac{\sin(3x)}{3}+C$

**Explicación:** $u=3x$, $dx=\frac{du}{3}$. $\frac13\int\cos u\,du=\frac13\sin(3x)$.

---

### Pregunta 13 — ★★☆ Intermedia

$\displaystyle\int x\,e^{x^2}\,dx=$

- A) $\dfrac{e^{x^2}}{2}+C$  ✅
- B) $e^{x^2}+C$
- C) $2e^{x^2}+C$
- D) $\dfrac{x^2e^{x^2}}{2}+C$

**Respuesta correcta:** A) $\dfrac{e^{x^2}}{2}+C$

**Explicación:** $u=x^2$, $x\,dx=\frac{du}{2}$. $\frac12\int e^udu=\frac12e^{x^2}$.

---

### Pregunta 14 — ★★☆ Intermedia

$\displaystyle\int\frac{2x}{x^2+1}\,dx=$

- A) $\ln(x^2+1)+C$  ✅
- B) $\arctan x+C$
- C) $\dfrac{1}{x^2+1}+C$
- D) $2\ln|x|+C$

**Respuesta correcta:** A) $\ln(x^2+1)+C$

**Explicación:** Es de la forma $\int\frac{u'}{u}$: con $u=x^2+1$, resulta $\ln(x^2+1)$.

---

### Pregunta 15 — ★★☆ Intermedia

$\displaystyle\int_0^1 2x\,e^{x^2}\,dx=$

- A) $e-1$  ✅
- B) $e$
- C) $1-e$
- D) $2e$

**Respuesta correcta:** A) $e-1$

**Explicación:** $u=x^2$, límites $0\to0$ y $1\to1$. $\int_0^1e^udu=e-1$.

---

<a id="tema-4"></a>
## Tema 4: Integrales trigonométricas

📚 **Se estudia en:** Libro 4 del juego: «Integrales trigonométricas» (7 páginas). *Tema general:* Integrales de potencias de funciones trigonométricas.

### Pregunta 16 — ★☆☆ Fácil

$\displaystyle\int\sec^2x\,dx=$

- A) $\tan x+C$  ✅
- B) $\sec x\tan x+C$
- C) $-\cot x+C$
- D) $\sec x+C$

**Respuesta correcta:** A) $\tan x+C$

**Explicación:** Porque $\frac{d}{dx}\tan x=\sec^2x$.

---

### Pregunta 17 — ★★☆ Intermedia

$\displaystyle\int\sin^2x\,dx=$

- A) $\dfrac x2-\dfrac{\sin2x}{4}+C$  ✅
- B) $\dfrac x2+\dfrac{\sin2x}{4}+C$
- C) $\dfrac{\sin^3x}{3}+C$
- D) $-\dfrac{\cos^2x}{2}+C$

**Respuesta correcta:** A) $\dfrac x2-\dfrac{\sin2x}{4}+C$

**Explicación:** $\sin^2x=\frac{1-\cos2x}{2}$. $\int=\frac x2-\frac{\sin2x}{4}$.

---

### Pregunta 18 — ★★☆ Intermedia

$\displaystyle\int\cos^2x\,dx=$

- A) $\dfrac x2+\dfrac{\sin2x}{4}+C$  ✅
- B) $\dfrac x2-\dfrac{\sin2x}{4}+C$
- C) $\dfrac{\cos^3x}{3}+C$
- D) $\dfrac{\sin^2x}{2}+C$

**Respuesta correcta:** A) $\dfrac x2+\dfrac{\sin2x}{4}+C$

**Explicación:** $\cos^2x=\frac{1+\cos2x}{2}$. $\int=\frac x2+\frac{\sin2x}{4}$.

---

### Pregunta 19 — ★★☆ Intermedia

$\displaystyle\int\tan x\,dx=$

- A) $-\ln|\cos x|+C$  ✅
- B) $\ln|\cos x|+C$
- C) $\sec^2x+C$
- D) $\ln|\sin x|+C$

**Respuesta correcta:** A) $-\ln|\cos x|+C$

**Explicación:** $\tan x=\frac{\sin x}{\cos x}$. Con $u=\cos x$, $du=-\sin x\,dx$: $-\ln|\cos x|$.

---

### Pregunta 20 — ★★★ Difícil

$\displaystyle\int\sin^3x\,dx=$

- A) $-\cos x+\dfrac{\cos^3x}{3}+C$  ✅
- B) $-\cos x-\dfrac{\cos^3x}{3}+C$
- C) $\cos x-\dfrac{\cos^3x}{3}+C$
- D) $\dfrac{\sin^4x}{4}+C$

**Respuesta correcta:** A) $-\cos x+\dfrac{\cos^3x}{3}+C$

**Explicación:** $\sin^3x=(1-\cos^2x)\sin x$. Con $u=\cos x$: $-\int(1-u^2)du=-u+\frac{u^3}{3}$.

---

<a id="tema-5"></a>
## Tema 5: Sustitución trigonométrica

📚 **Se estudia en:** Libro 5 del juego: «Sustitución trigonométrica» (7 páginas). *Tema general:* Sustitución trigonométrica.

### Pregunta 21 — ★☆☆ Fácil

Para integrales con $\sqrt{9-x^2}$ la sustitución adecuada es:

- A) $x=3\sin\theta$  ✅
- B) $x=3\tan\theta$
- C) $x=3\sec\theta$
- D) $x=9\sin\theta$

**Respuesta correcta:** A) $x=3\sin\theta$

**Explicación:** $\sqrt{a^2-x^2}$ → $x=a\sin\theta$. Así $\sqrt{9-x^2}=3\cos\theta$.

---

### Pregunta 22 — ★☆☆ Fácil

Para $\sqrt{x^2+16}$ conviene usar:

- A) $x=4\tan\theta$  ✅
- B) $x=4\sin\theta$
- C) $x=4\sec\theta$
- D) $x=16\tan\theta$

**Respuesta correcta:** A) $x=4\tan\theta$

**Explicación:** $\sqrt{x^2+a^2}$ → $x=a\tan\theta$, y $\sqrt{x^2+16}=4\sec\theta$.

---

### Pregunta 23 — ★☆☆ Fácil

Para $\sqrt{x^2-25}$ conviene usar:

- A) $x=5\sec\theta$  ✅
- B) $x=5\tan\theta$
- C) $x=5\sin\theta$
- D) $x=25\sec\theta$

**Respuesta correcta:** A) $x=5\sec\theta$

**Explicación:** $\sqrt{x^2-a^2}$ → $x=a\sec\theta$, y $\sqrt{x^2-25}=5\tan\theta$.

---

### Pregunta 24 — ★★☆ Intermedia

$\displaystyle\int\frac{dx}{\sqrt{1-x^2}}=$

- A) $\arcsin x+C$  ✅
- B) $\arctan x+C$
- C) $\arccos x+C$
- D) $\ln|1-x^2|+C$

**Respuesta correcta:** A) $\arcsin x+C$

**Explicación:** Con $x=\sin\theta$: $\int\frac{\cos\theta}{\cos\theta}d\theta=\theta=\arcsin x$.

---

### Pregunta 25 — ★★★ Difícil

$\displaystyle\int\frac{dx}{x^2+4}=$

- A) $\dfrac12\arctan\dfrac x2+C$  ✅
- B) $\arctan\dfrac x2+C$
- C) $2\arctan\dfrac x2+C$
- D) $\dfrac14\arctan\dfrac x2+C$

**Respuesta correcta:** A) $\dfrac12\arctan\dfrac x2+C$

**Explicación:** $x=2\tan\theta$, $dx=2\sec^2\theta\,d\theta$: $\int\frac{2\sec^2\theta}{4\sec^2\theta}d\theta=\frac\theta2=\frac12\arctan\frac x2$.

---

<a id="tema-6"></a>
## Tema 6: Fracciones parciales

📚 **Se estudia en:** Libro 6 del juego: «Integración por fracciones parciales» (7 páginas). *Tema general:* Descomposición en fracciones parciales.

### Pregunta 26 — ★☆☆ Fácil

La descomposición de $\dfrac{3x+5}{(x+1)(x+2)}$ tiene la forma:

- A) $\dfrac{A}{x+1}+\dfrac{B}{x+2}$  ✅
- B) $\dfrac{Ax+B}{x^2+3x+2}$
- C) $\dfrac{A}{(x+1)(x+2)}$
- D) $\dfrac{A}{x+1}+\dfrac{B}{(x+2)^2}$

**Respuesta correcta:** A) $\dfrac{A}{x+1}+\dfrac{B}{x+2}$

**Explicación:** Dos factores lineales distintos → una fracción simple por cada uno.

---

### Pregunta 27 — ★★☆ Intermedia

La descomposición de $\dfrac{1}{x^2(x+1)}$ es:

- A) $\dfrac Ax+\dfrac B{x^2}+\dfrac C{x+1}$  ✅
- B) $\dfrac A{x^2}+\dfrac B{x+1}$
- C) $\dfrac{Ax+B}{x^2}+\dfrac C{x+1}$
- D) $\dfrac A{x}+\dfrac B{x+1}$

**Respuesta correcta:** A) $\dfrac Ax+\dfrac B{x^2}+\dfrac C{x+1}$

**Explicación:** El factor repetido $x^2$ exige $\frac Ax+\frac B{x^2}$, y el factor $(x+1)$ aporta $\frac C{x+1}$.

---

### Pregunta 28 — ★★☆ Intermedia

$\displaystyle\int\frac{dx}{x^2-1}=$

- A) $\dfrac12\ln\left|\dfrac{x-1}{x+1}\right|+C$  ✅
- B) $\dfrac12\ln\left|\dfrac{x+1}{x-1}\right|+C$
- C) $\ln|x^2-1|+C$
- D) $\dfrac12\ln|x^2-1|+C$

**Respuesta correcta:** A) $\dfrac12\ln\left|\dfrac{x-1}{x+1}\right|+C$

**Explicación:** $\frac{1}{(x-1)(x+1)}=\frac{1/2}{x-1}-\frac{1/2}{x+1}$. Integrando: $\frac12\ln|x-1|-\frac12\ln|x+1|$.

---

### Pregunta 29 — ★★☆ Intermedia

$\displaystyle\int\frac{3}{x(x+3)}\,dx=$

- A) $\ln\left|\dfrac{x}{x+3}\right|+C$  ✅
- B) $\ln|x(x+3)|+C$
- C) $\ln\left|\dfrac{x+3}{x}\right|+C$
- D) $3\ln|x(x+3)|+C$

**Respuesta correcta:** A) $\ln\left|\dfrac{x}{x+3}\right|+C$

**Explicación:** $\frac{3}{x(x+3)}=\frac1x-\frac1{x+3}$. Integrando: $\ln|x|-\ln|x+3|$.

---

### Pregunta 30 — ★★★ Difícil

En $\dfrac{5x-1}{(x-1)(x+2)}=\dfrac{A}{x-1}+\dfrac{B}{x+2}$, el valor de $A$ es:

- A) $\dfrac43$  ✅
- B) $\dfrac{11}{3}$
- C) $2$
- D) $\dfrac13$

**Respuesta correcta:** A) $\dfrac43$

**Explicación:** $5x-1=A(x+2)+B(x-1)$. En $x=1$: $4=3A\Rightarrow A=\frac43$. (En $x=-2$: $-11=-3B\Rightarrow B=\frac{11}3$.)

---

<a id="tema-7"></a>
## Tema 7: Teorema fundamental e integral definida

📚 **Se estudia en:** Libro 7 del juego: «Teorema fundamental del cálculo e integral definida» (7 páginas). *Tema general:* Teorema Fundamental del Cálculo e integral definida.

### Pregunta 31 — ★☆☆ Fácil

$\displaystyle\int_1^3 2x\,dx=$

- A) $8$  ✅
- B) $6$
- C) $9$
- D) $4$

**Respuesta correcta:** A) $8$

**Explicación:** $F(x)=x^2$. $F(3)-F(1)=9-1=8$.

---

### Pregunta 32 — ★☆☆ Fácil

$\displaystyle\int_0^\pi \sin x\,dx=$

- A) $2$  ✅
- B) $0$
- C) $1$
- D) $-2$

**Respuesta correcta:** A) $2$

**Explicación:** $[-\cos x]_0^\pi=-\cos\pi+\cos0=1+1=2$.

---

### Pregunta 33 — ★☆☆ Fácil

$\displaystyle\int_0^2(3x^2+1)\,dx=$

- A) $10$  ✅
- B) $14$
- C) $8$
- D) $12$

**Respuesta correcta:** A) $10$

**Explicación:** $F(x)=x^3+x$. $F(2)-F(0)=8+2=10$.

---

### Pregunta 34 — ★★☆ Intermedia

$\displaystyle\frac{d}{dx}\int_0^x\sin(t^2)\,dt=$

- A) $\sin(x^2)$  ✅
- B) $2x\sin(x^2)$
- C) $-\dfrac{\cos(x^2)}{2x}$
- D) $x\sin x$

**Respuesta correcta:** A) $\sin(x^2)$

**Explicación:** TFC parte 1: la derivada de $\int_0^xf(t)dt$ es $f(x)$.

---

### Pregunta 35 — ★★☆ Intermedia

$\displaystyle\int_{-1}^{1}x^3\,dx=$

- A) $0$  ✅
- B) $\dfrac12$
- C) $2$
- D) $\dfrac14$

**Respuesta correcta:** A) $0$

**Explicación:** $x^3$ es impar y el intervalo es simétrico, así que la integral es $0$. (También: $[\frac{x^4}{4}]_{-1}^1=0$.)

---

### Pregunta 36 — ★★★ Difícil

$\displaystyle\frac{d}{dx}\int_x^{4}t^3\,dt=$

- A) $-x^3$  ✅
- B) $x^3$
- C) $\dfrac{x^4}{4}$
- D) $3x^2$

**Respuesta correcta:** A) $-x^3$

**Explicación:** $\int_x^4=-\int_4^x$, por lo que la derivada es $-f(x)=-x^3$.

---

<a id="tema-8"></a>
## Tema 8: Área bajo la curva

📚 **Se estudia en:** Libro 8 del juego: «Área bajo la curva» (7 páginas). *Tema general:* Aplicaciones de la integral: áreas.

### Pregunta 37 — ★☆☆ Fácil

El área bajo $y=x^2$ entre $x=0$ y $x=3$ es:

- A) $9$  ✅
- B) $27$
- C) $18$
- D) $6$

**Respuesta correcta:** A) $9$

**Explicación:** $\int_0^3x^2dx=\frac{x^3}{3}\big|_0^3=\frac{27}{3}=9$.

---

### Pregunta 38 — ★★☆ Intermedia

El área bajo $y=\dfrac1x$ entre $x=1$ y $x=e$ es:

- A) $1$  ✅
- B) $e$
- C) $e-1$
- D) $\dfrac1e$

**Respuesta correcta:** A) $1$

**Explicación:** $\int_1^e\frac1xdx=\ln e-\ln1=1$.

---

### Pregunta 39 — ★★☆ Intermedia

El área entre $y=x$ y $y=x^2$ (de $x=0$ a $x=1$) es:

- A) $\dfrac16$  ✅
- B) $\dfrac13$
- C) $\dfrac12$
- D) $\dfrac56$

**Respuesta correcta:** A) $\dfrac16$

**Explicación:** En $[0,1]$, $x\ge x^2$. $\int_0^1(x-x^2)dx=\frac12-\frac13=\frac16$.

---

### Pregunta 40 — ★★★ Difícil

El área encerrada entre $y=4-x^2$ y el eje $x$ es:

- A) $\dfrac{32}{3}$  ✅
- B) $\dfrac{16}{3}$
- C) $8$
- D) $16$

**Respuesta correcta:** A) $\dfrac{32}{3}$

**Explicación:** Cortes: $x=\pm2$. $\int_{-2}^2(4-x^2)dx=\left[4x-\frac{x^3}{3}\right]_{-2}^2=2\left(8-\frac83\right)=\frac{32}{3}$.

---

### Pregunta 41 — ★★★ Difícil

El área entre $y=x+2$ y $y=x^2$ es:

- A) $\dfrac92$  ✅
- B) $9$
- C) $\dfrac72$
- D) $\dfrac{11}{2}$

**Respuesta correcta:** A) $\dfrac92$

**Explicación:** Cortes: $x^2=x+2\Rightarrow x=-1,2$. $\int_{-1}^2(x+2-x^2)dx=\left[\frac{x^2}2+2x-\frac{x^3}3\right]_{-1}^2=\frac{10}3+\frac76=\frac92$.

---

## Hoja rápida de respuestas

| # | Tema | Respuesta correcta |
|---|------|--------------------|
| 1 | Sumas de Riemann | $6$ |
| 2 | Sumas de Riemann | $5$ |
| 3 | Sumas de Riemann | $2$ |
| 4 | Sumas de Riemann | $20$ |
| 5 | Sumas de Riemann | La integral definida $\int_a^b f(x)\,dx$ |
| 6 | Antiderivadas e integral indefinida | $\dfrac{x^4}{4}+C$ |
| 7 | Antiderivadas e integral indefinida | $2x^3-2x^2+5x+C$ |
| 8 | Antiderivadas e integral indefinida | $e^x+\ln|x|+C$ |
| 9 | Antiderivadas e integral indefinida | $\dfrac23x^{3/2}+C$ |
| 10 | Antiderivadas e integral indefinida | $x^2+2$ |
| 11 | Integración por sustitución | $\dfrac{(x^2+1)^6}{6}+C$ |
| 12 | Integración por sustitución | $\dfrac{\sin(3x)}{3}+C$ |
| 13 | Integración por sustitución | $\dfrac{e^{x^2}}{2}+C$ |
| 14 | Integración por sustitución | $\ln(x^2+1)+C$ |
| 15 | Integración por sustitución | $e-1$ |
| 16 | Integrales trigonométricas | $\tan x+C$ |
| 17 | Integrales trigonométricas | $\dfrac x2-\dfrac{\sin2x}{4}+C$ |
| 18 | Integrales trigonométricas | $\dfrac x2+\dfrac{\sin2x}{4}+C$ |
| 19 | Integrales trigonométricas | $-\ln|\cos x|+C$ |
| 20 | Integrales trigonométricas | $-\cos x+\dfrac{\cos^3x}{3}+C$ |
| 21 | Sustitución trigonométrica | $x=3\sin\theta$ |
| 22 | Sustitución trigonométrica | $x=4\tan\theta$ |
| 23 | Sustitución trigonométrica | $x=5\sec\theta$ |
| 24 | Sustitución trigonométrica | $\arcsin x+C$ |
| 25 | Sustitución trigonométrica | $\dfrac12\arctan\dfrac x2+C$ |
| 26 | Fracciones parciales | $\dfrac{A}{x+1}+\dfrac{B}{x+2}$ |
| 27 | Fracciones parciales | $\dfrac Ax+\dfrac B{x^2}+\dfrac C{x+1}$ |
| 28 | Fracciones parciales | $\dfrac12\ln\left|\dfrac{x-1}{x+1}\right|+C$ |
| 29 | Fracciones parciales | $\ln\left|\dfrac{x}{x+3}\right|+C$ |
| 30 | Fracciones parciales | $\dfrac43$ |
| 31 | Teorema fundamental e integral definida | $8$ |
| 32 | Teorema fundamental e integral definida | $2$ |
| 33 | Teorema fundamental e integral definida | $10$ |
| 34 | Teorema fundamental e integral definida | $\sin(x^2)$ |
| 35 | Teorema fundamental e integral definida | $0$ |
| 36 | Teorema fundamental e integral definida | $-x^3$ |
| 37 | Área bajo la curva | $9$ |
| 38 | Área bajo la curva | $1$ |
| 39 | Área bajo la curva | $\dfrac16$ |
| 40 | Área bajo la curva | $\dfrac{32}{3}$ |
| 41 | Área bajo la curva | $\dfrac92$ |

## Fuentes de los ejercicios

### Origen

Los ejercicios de este banco **fueron redactados por el autor del juego (con ayuda de IA) específicamente para este proyecto**. Son ejercicios típicos de un curso de Cálculo Integral, con valores sencillos, y **no fueron copiados de una página, libro o examen concreto**. Por eso no se cita número de página ni de ejercicio de ningún texto. Cada solución fue verificada paso a paso con los procedimientos de los libros del juego.

### Dónde se estudia cada tema dentro del juego

- **Sumas de Riemann** → Libro 1 del juego: «Sumas de Riemann» (7 páginas)
- **Antiderivadas e integral indefinida** → Libro 2 del juego: «Antiderivadas e integrales indefinidas» (6 páginas)
- **Integración por sustitución** → Libro 3 del juego: «Integración por sustitución» (7 páginas)
- **Integrales trigonométricas** → Libro 4 del juego: «Integrales trigonométricas» (7 páginas)
- **Sustitución trigonométrica** → Libro 5 del juego: «Sustitución trigonométrica» (7 páginas)
- **Fracciones parciales** → Libro 6 del juego: «Integración por fracciones parciales» (7 páginas)
- **Teorema fundamental e integral definida** → Libro 7 del juego: «Teorema fundamental del cálculo e integral definida» (7 páginas)
- **Área bajo la curva** → Libro 8 del juego: «Área bajo la curva» (7 páginas)

### Bibliografía recomendada para profundizar

> Son textos estándar de Cálculo en los que se estudian estos mismos temas. **No son la fuente de donde se copiaron los ejercicios**; se listan como lectura complementaria.

- Stewart, J. — *Cálculo de una variable: Trascendentes tempranas* (Cengage). Capítulos de integrales definidas, Teorema Fundamental, y técnicas de integración. — Referencia general (los números de capítulo cambian según la edición).
- Larson, R. y Edwards, B. — *Cálculo* (Cengage). Capítulos de integración y técnicas de integración. — Referencia general.
- Thomas, G. B. — *Cálculo: una variable* (Pearson). Capítulos de integración y técnicas de integración. — Referencia general.
- Purcell, E., Varberg, D. y Rigdon, S. — *Cálculo* (Pearson). — Referencia general.
- Khan Academy (es.khanacademy.org) — curso «Cálculo integral». — Recurso gratuito en línea para repasar cada tema.
