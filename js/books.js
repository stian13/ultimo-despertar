// Contenido de los 8 libros (HTML + LaTeX renderizado con KaTeX).
const r = String.raw;

export const BOOKS = [
{
  id: 1, title: 'Sumas de Riemann', color: 0xc0392b,
  pages: [
r`<h3>La idea: aproximar un área con rectángulos</h3>
<p>Para hallar el área bajo una curva $y=f(x)$ entre $x=a$ y $x=b$, dividimos el intervalo en $n$ subintervalos del mismo ancho y levantamos un rectángulo sobre cada uno.</p>
<div class="formula">$$\Delta x=\frac{b-a}{n},\qquad x_i=a+i\,\Delta x$$</div>
<p>Según el punto donde medimos la altura del rectángulo, tenemos distintas sumas:</p>
<ul>
<li><b>Suma izquierda:</b> $L_n=\sum_{i=0}^{n-1} f(x_i)\,\Delta x$</li>
<li><b>Suma derecha:</b> $R_n=\sum_{i=1}^{n} f(x_i)\,\Delta x$</li>
<li><b>Punto medio:</b> $M_n=\sum_{i=1}^{n} f\!\left(\tfrac{x_{i-1}+x_i}{2}\right)\Delta x$</li>
</ul>
<div class="tip"><b>Clave:</b> si $f$ es creciente, la suma izquierda subestima y la derecha sobreestima el área. Si $f$ es decreciente ocurre al revés.</div>`,
r`<h3>De la suma a la integral</h3>
<p>Cuantos más rectángulos usamos, mejor es la aproximación. El límite cuando $n\to\infty$ es, por definición, la <b>integral definida</b>:</p>
<div class="formula">$$\int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^{n} f(x_i^*)\,\Delta x$$</div>
<p>Sumas útiles:</p>
<div class="formula">$$\sum_{i=1}^n i=\frac{n(n+1)}{2},\qquad \sum_{i=1}^n i^2=\frac{n(n+1)(2n+1)}{6}$$</div>
<div class="ex"><b>Ejemplo resuelto.</b> $f(x)=x^2$ en $[0,2]$ con $n=4$.<br>
1) $\Delta x=\frac{2-0}{4}=0.5$. Los puntos son $0,\,0.5,\,1,\,1.5,\,2$.<br>
2) Izquierda: $L_4=0.5\,(0+0.25+1+2.25)=1.75$.<br>
3) Derecha: $R_4=0.5\,(0.25+1+2.25+4)=3.75$.<br>
4) El valor exacto es $\int_0^2 x^2dx=\tfrac83\approx 2.67$, entre ambas.</div>
<div class="ex2"><b>Ejercicio.</b> Suma izquierda de $f(x)=x+1$ en $[0,3]$ con $n=3$. <br><i>Solución:</i> $\Delta x=1$; $L_3=1\,(1+2+3)=6$.</div>`
  ]
},
{
  id: 2, title: 'Antiderivadas e integrales indefinidas', color: 0x2980b9,
  pages: [
r`<h3>¿Qué es una antiderivada?</h3>
<p>$F$ es una <b>antiderivada</b> de $f$ si $F'(x)=f(x)$. Como la derivada de una constante es cero, hay infinitas antiderivadas que difieren en una constante $C$:</p>
<div class="formula">$$\int f(x)\,dx=F(x)+C$$</div>
<h3>Reglas básicas</h3>
<div class="formula">$$\int x^n dx=\frac{x^{n+1}}{n+1}+C\ (n\neq-1),\qquad \int \frac1x dx=\ln|x|+C$$
$$\int e^x dx=e^x+C,\qquad \int a^x dx=\frac{a^x}{\ln a}+C$$
$$\int \sin x\,dx=-\cos x+C,\qquad \int\cos x\,dx=\sin x+C$$
$$\int\sec^2x\,dx=\tan x+C,\qquad \int\csc^2x\,dx=-\cot x+C$$
$$\int\sec x\tan x\,dx=\sec x+C,\qquad \int\frac{dx}{1+x^2}=\arctan x+C,\qquad \int\frac{dx}{\sqrt{1-x^2}}=\arcsin x+C$$</div>
<p><b>Linealidad:</b> $\int [a f(x)+b g(x)]dx=a\int f\,dx+b\int g\,dx$.</p>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\displaystyle\int (6x^2-4x+5)\,dx=6\frac{x^3}{3}-4\frac{x^2}{2}+5x+C=2x^3-2x^2+5x+C$</div>
<div class="ex"><b>2)</b> Reescribe raíces como potencias: $\displaystyle\int\sqrt{x}\,dx=\int x^{1/2}dx=\frac{x^{3/2}}{3/2}+C=\frac23x^{3/2}+C$</div>
<div class="ex"><b>3) Problema de valor inicial.</b> Halla $F$ si $F'(x)=2x$ y $F(1)=3$.<br>
$F(x)=x^2+C$. Con $F(1)=1+C=3\Rightarrow C=2$. Entonces $F(x)=x^2+2$.</div>
<div class="tip"><b>Truco:</b> siempre puedes comprobar derivando el resultado.</div>
<div class="ex2"><b>Ejercicio.</b> $\int\left(e^x+\frac1x\right)dx$. <br><i>Solución:</i> $e^x+\ln|x|+C$.</div>`
  ]
},
{
  id: 3, title: 'Integración por sustitución', color: 0x27ae60,
  pages: [
r`<h3>El método del cambio de variable</h3>
<p>Se usa cuando el integrando contiene una función y, multiplicando, su derivada (salvo constantes).</p>
<ol style="margin-left:18px">
<li>Elige $u=g(x)$ (lo de adentro: paréntesis, exponentes, radicales).</li>
<li>Calcula $du=g'(x)\,dx$ y despeja $dx$ si hace falta.</li>
<li>Reescribe toda la integral en términos de $u$.</li>
<li>Integra respecto a $u$.</li>
<li>Regresa a $x$ sustituyendo $u=g(x)$.</li>
</ol>
<div class="formula">$$\int f(g(x))\,g'(x)\,dx=\int f(u)\,du$$</div>
<div class="tip"><b>Caso muy común:</b> $\displaystyle\int\frac{g'(x)}{g(x)}dx=\ln|g(x)|+C$.</div>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\int 2x(x^2+1)^5dx$. Sea $u=x^2+1$, $du=2x\,dx$.<br>
$\int u^5du=\frac{u^6}{6}+C=\frac{(x^2+1)^6}{6}+C$</div>
<div class="ex"><b>2)</b> $\int\cos(3x)\,dx$. Sea $u=3x$, $du=3dx\Rightarrow dx=\frac{du}{3}$.<br>
$\frac13\int\cos u\,du=\frac13\sin(3x)+C$</div>
<div class="ex"><b>3)</b> $\int x\,e^{x^2}dx$. Sea $u=x^2$, $du=2x\,dx\Rightarrow x\,dx=\frac{du}{2}$.<br>
$\frac12\int e^udu=\frac12e^{x^2}+C$</div>
<div class="ex"><b>4) Integral definida.</b> $\int_0^1 2x\,e^{x^2}dx$. Con $u=x^2$ cambian los límites: $x=0\to u=0$, $x=1\to u=1$.<br>
$\int_0^1 e^udu=e-1$.</div>
<div class="ex2"><b>Ejercicio.</b> $\int\frac{2x}{x^2+1}dx$ <br><i>Solución:</i> $u=x^2+1$ → $\ln(x^2+1)+C$.</div>`
  ]
},
{
  id: 4, title: 'Integrales trigonométricas', color: 0xf39c12,
  pages: [
r`<h3>Identidades fundamentales</h3>
<div class="formula">$$\sin^2x+\cos^2x=1,\quad 1+\tan^2x=\sec^2x,\quad 1+\cot^2x=\csc^2x$$
$$\sin^2x=\frac{1-\cos2x}{2},\quad \cos^2x=\frac{1+\cos2x}{2},\quad \sin2x=2\sin x\cos x$$</div>
<h3>Estrategias</h3>
<p><b>Para $\int\sin^m x\cos^n x\,dx$:</b></p>
<ul>
<li>Si la potencia de $\sin$ es <b>impar</b>: separa un $\sin x$, convierte el resto con $\sin^2=1-\cos^2$ y usa $u=\cos x$.</li>
<li>Si la potencia de $\cos$ es <b>impar</b>: separa un $\cos x$, convierte con $\cos^2=1-\sin^2$ y usa $u=\sin x$.</li>
<li>Si ambas son <b>pares</b>: usa las fórmulas del ángulo medio.</li>
</ul>
<p><b>Para $\int\tan^m x\sec^n x\,dx$:</b> si $n$ es par, separa $\sec^2x$ y usa $u=\tan x$; si $m$ es impar, separa $\sec x\tan x$ y usa $u=\sec x$.</p>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\int\sin^2x\,dx=\int\frac{1-\cos2x}{2}dx=\frac x2-\frac{\sin2x}{4}+C$</div>
<div class="ex"><b>2)</b> $\int\sin^3x\,dx=\int(1-\cos^2x)\sin x\,dx$. Con $u=\cos x$, $du=-\sin x\,dx$:<br>
$-\int(1-u^2)du=-u+\frac{u^3}{3}+C=-\cos x+\frac{\cos^3x}{3}+C$</div>
<div class="ex"><b>3)</b> $\int\tan x\,dx=\int\frac{\sin x}{\cos x}dx=-\ln|\cos x|+C$</div>
<div class="formula">$$\int\sec x\,dx=\ln|\sec x+\tan x|+C,\qquad \int\sec^2x\,dx=\tan x+C$$</div>
<div class="ex2"><b>Ejercicio.</b> $\int\cos^2x\,dx$ <br><i>Solución:</i> $\frac x2+\frac{\sin2x}{4}+C$.</div>`
  ]
},
{
  id: 5, title: 'Sustitución trigonométrica', color: 0x8e44ad,
  pages: [
r`<h3>¿Cuándo se usa?</h3>
<p>Cuando aparecen radicales de la forma $\sqrt{a^2-x^2}$, $\sqrt{a^2+x^2}$ o $\sqrt{x^2-a^2}$.</p>
<div class="formula">
$\sqrt{a^2-x^2}$: &nbsp; $x=a\sin\theta$, &nbsp; $dx=a\cos\theta\,d\theta$, &nbsp; $\sqrt{\cdot}=a\cos\theta$<br><br>
$\sqrt{a^2+x^2}$: &nbsp; $x=a\tan\theta$, &nbsp; $dx=a\sec^2\theta\,d\theta$, &nbsp; $\sqrt{\cdot}=a\sec\theta$<br><br>
$\sqrt{x^2-a^2}$: &nbsp; $x=a\sec\theta$, &nbsp; $dx=a\sec\theta\tan\theta\,d\theta$, &nbsp; $\sqrt{\cdot}=a\tan\theta$
</div>
<p><b>Procedimiento:</b> sustituye, simplifica con una identidad, integra en $\theta$ y regresa a $x$ usando un triángulo rectángulo.</p>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\int\frac{dx}{\sqrt{9-x^2}}$: $x=3\sin\theta$, $dx=3\cos\theta\,d\theta$, $\sqrt{9-x^2}=3\cos\theta$.<br>
$\int d\theta=\theta+C=\arcsin\frac x3+C$</div>
<div class="ex"><b>2)</b> $\int\frac{dx}{x^2+4}$: $x=2\tan\theta$, $dx=2\sec^2\theta\,d\theta$.<br>
$\int\frac{2\sec^2\theta}{4\sec^2\theta}d\theta=\frac\theta2+C=\frac12\arctan\frac x2+C$</div>
<div class="ex"><b>3)</b> $\int\sqrt{4-x^2}\,dx$: $x=2\sin\theta$ → $\int4\cos^2\theta\,d\theta=2\theta+\sin2\theta+C$<br>
$=2\arcsin\frac x2+\frac x2\sqrt{4-x^2}+C$</div>
<div class="ex2"><b>Ejercicio.</b> ¿Qué sustitución usarías para $\sqrt{x^2-25}$? <br><i>Solución:</i> $x=5\sec\theta$.</div>`
  ]
},
{
  id: 6, title: 'Integración por fracciones parciales', color: 0xd35400,
  pages: [
r`<h3>Descomponer para integrar</h3>
<p>Sirve para integrales de funciones racionales $\frac{P(x)}{Q(x)}$. Si el grado de $P$ es mayor o igual que el de $Q$, primero se hace la <b>división larga</b>.</p>
<p>Se factoriza $Q(x)$ y se plantea según el tipo de factor:</p>
<ul>
<li><b>Lineal distinto</b> $(x-a)$: $\frac{A}{x-a}$</li>
<li><b>Lineal repetido</b> $(x-a)^2$: $\frac{A}{x-a}+\frac{B}{(x-a)^2}$</li>
<li><b>Cuadrático irreducible</b> $(x^2+bx+c)$: $\frac{Ax+B}{x^2+bx+c}$</li>
</ul>
<p>Los coeficientes se hallan igualando numeradores y evaluando en las raíces (o comparando coeficientes).</p>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\int\frac{3x+5}{(x+1)(x+2)}dx$. Planteo: $\frac{A}{x+1}+\frac{B}{x+2}$, así $3x+5=A(x+2)+B(x+1)$.<br>
$x=-1$: $2=A$. &nbsp; $x=-2$: $-1=-B\Rightarrow B=1$.<br>
$\int\left(\frac{2}{x+1}+\frac{1}{x+2}\right)dx=2\ln|x+1|+\ln|x+2|+C$</div>
<div class="ex"><b>2)</b> $\int\frac{dx}{x^2-1}$: $\frac{1}{(x-1)(x+1)}=\frac{1/2}{x-1}-\frac{1/2}{x+1}$.<br>
Resultado: $\frac12\ln\left|\frac{x-1}{x+1}\right|+C$</div>
<div class="ex"><b>3) Factor repetido.</b> $\frac{1}{x^2(x+1)}=\frac Ax+\frac B{x^2}+\frac C{x+1}$</div>
<div class="ex2"><b>Ejercicio.</b> $\int\frac{3}{x(x+3)}dx$. <br><i>Solución:</i> $\frac{3}{x(x+3)}=\frac1x-\frac1{x+3}$ → $\ln\left|\frac{x}{x+3}\right|+C$.</div>`
  ]
},
{
  id: 7, title: 'Teorema fundamental del cálculo e integral definida', color: 0x16a085,
  pages: [
r`<h3>Los dos teoremas</h3>
<p><b>Parte 1.</b> Si $f$ es continua y $G(x)=\int_a^x f(t)\,dt$, entonces $G'(x)=f(x)$. Con regla de la cadena:</p>
<div class="formula">$$\frac{d}{dx}\int_a^{g(x)}f(t)\,dt=f(g(x))\cdot g'(x)$$</div>
<p><b>Parte 2 (regla de Barrow).</b> Si $F$ es una antiderivada de $f$:</p>
<div class="formula">$$\int_a^b f(x)\,dx=F(b)-F(a)$$</div>
<h3>Propiedades</h3>
<ul>
<li>$\int_a^b f=-\int_b^a f$ y $\int_a^a f=0$</li>
<li>$\int_a^c f=\int_a^b f+\int_b^c f$</li>
<li>Si $f$ es <b>impar</b>: $\int_{-a}^a f=0$. Si es <b>par</b>: $\int_{-a}^a f=2\int_0^a f$.</li>
</ul>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> $\int_1^3 2x\,dx=[x^2]_1^3=9-1=8$</div>
<div class="ex"><b>2)</b> $\int_0^\pi\sin x\,dx=[-\cos x]_0^\pi=(-\cos\pi)-(-\cos0)=1+1=2$</div>
<div class="ex"><b>3)</b> $\int_0^2(3x^2+1)dx=[x^3+x]_0^2=8+2=10$</div>
<div class="ex"><b>4) Parte 1.</b> $\frac{d}{dx}\int_0^x\sin(t^2)dt=\sin(x^2)$. &nbsp; Con límite superior $x^2$: $\;\sin(x^4)\cdot2x$.</div>
<div class="ex"><b>5) Límite inferior variable.</b> $\frac{d}{dx}\int_x^4t^3dt=-x^3$ (se invierten los límites y cambia el signo).</div>
<div class="ex2"><b>Ejercicio.</b> $\int_{-1}^1x^3dx$ <br><i>Solución:</i> función impar → $0$.</div>`
  ]
},
{
  id: 8, title: 'Área bajo la curva', color: 0xc2185b,
  pages: [
r`<h3>Áreas con integrales definidas</h3>
<p><b>Área bajo una curva</b> ($f\ge0$ en $[a,b]$):</p>
<div class="formula">$$A=\int_a^b f(x)\,dx$$</div>
<p>Si $f$ cambia de signo, el área total es $\int_a^b|f(x)|\,dx$: se divide en tramos donde $f$ no cambia de signo.</p>
<p><b>Área entre dos curvas</b> ($f(x)\ge g(x)$ en $[a,b]$):</p>
<div class="formula">$$A=\int_a^b\big[f(x)-g(x)\big]\,dx$$</div>
<h3>Procedimiento</h3>
<ol style="margin-left:18px">
<li>Dibuja las curvas y decide cuál está arriba.</li>
<li>Halla los puntos de corte igualando las funciones.</li>
<li>Plantea $\int(\text{arriba}-\text{abajo})\,dx$ y evalúa con el TFC.</li>
</ol>`,
r`<h3>Ejemplos resueltos</h3>
<div class="ex"><b>1)</b> Área bajo $y=x^2$ de $0$ a $3$: $\int_0^3x^2dx=\frac{x^3}{3}\Big|_0^3=9$</div>
<div class="ex"><b>2)</b> Entre $y=x$ y $y=x^2$: cortes en $x=0,1$; arriba está $x$.<br>
$\int_0^1(x-x^2)dx=\frac12-\frac13=\frac16$</div>
<div class="ex"><b>3)</b> Entre $y=x+2$ y $y=x^2$: $x^2=x+2\Rightarrow x=-1,\,2$.<br>
$\int_{-1}^2(x+2-x^2)dx=\left[\frac{x^2}2+2x-\frac{x^3}3\right]_{-1}^2=\frac{10}{3}+\frac{7}{6}=\frac92$</div>
<div class="ex"><b>4)</b> Área bajo $y=\frac1x$ de $1$ a $e$: $\ln x\big|_1^e=1$</div>
<div class="ex2"><b>Ejercicio.</b> Área entre $y=4-x^2$ y el eje $x$. <br><i>Solución:</i> cortes $\pm2$ → $\int_{-2}^2(4-x^2)dx=\frac{32}{3}$.</div>`
  ]
}
];
