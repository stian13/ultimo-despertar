// Libros 1-4 (explicados paso a paso, pensados para alguien de ~12 años).
const r = String.raw;

export const BOOKS_A = [
/* =====================================================================
   LIBRO 1 · SUMAS DE RIEMANN
   ===================================================================== */
{
  id: 1, title: 'Sumas de Riemann', color: 0xc0392b,
  pages: [
r`<h3>1. ¿Qué queremos averiguar?</h3>
<p>Queremos medir un <b>área</b>: cuánto espacio hay entre una línea curva y el suelo (el eje $x$).</p>
<p>Si la figura es un <b>rectángulo</b>, es fácil:</p>
<div class="formula">$$\text{área}=\text{base}\times\text{altura}$$</div>
<p>Pero si la parte de arriba es una <b>curva</b> (como una colina), no existe una fórmula tan sencilla.</p>
<div class="idea"><b>🧠 Imagínalo así:</b> tienes un jardín con el borde de arriba curvo y quieres cubrir el suelo con baldosas rectangulares. Las baldosas no encajan perfecto en la curva, pero si usas <b>muchas baldosas muy delgadas</b>, casi no sobra ni falta espacio.</div>
<p>Eso es una <b>suma de Riemann</b>: cubrir el área con rectángulos, calcular el área de cada rectángulo y <b>sumarlas todas</b>. Es una aproximación... y cuantos más rectángulos, mejor.</p>
<div class="tip"><b>La gran idea:</b> si no sabes medir una figura rara, la cortas en pedacitos que sí sabes medir (rectángulos) y los sumas.</div>`,

r`<h3>2. Paso 1: cortar en partes iguales</h3>
<p>Queremos el área entre $x=a$ (donde empieza) y $x=b$ (donde termina). Cortamos esa distancia en $n$ partes iguales.</p>
<div class="formula">$$\Delta x=\frac{b-a}{n}$$</div>
<p>$\Delta x$ se lee "delta equis" y es simplemente <b>el ancho de cada rectángulo</b>.</p>
<div class="idea"><b>🧠 Ejemplo de la vida real:</b> una pista mide $10$ m y la cortas en $5$ partes iguales. Cada parte mide $\frac{10}{5}=2$ m. Es el mismo cálculo: $\Delta x=\frac{b-a}{n}$.</div>
<div class="ex"><b>Ejemplo.</b> Área entre $x=0$ y $x=2$ con $n=4$ rectángulos.<br>
$\Delta x=\dfrac{2-0}{4}=0.5$. Cada rectángulo mide $0.5$ de ancho.<br>
<b>Los puntos de corte</b> se van sumando de $0.5$ en $0.5$:<br>
$x_0=0,\; x_1=0.5,\; x_2=1,\; x_3=1.5,\; x_4=2$</div>
<div class="why"><b>❓ ¿Por qué hay $n+1$ puntos y solo $n$ rectángulos?</b> Porque para cortar un pan en 4 pedazos necesitas 3 cortes, y con los dos bordes (inicio y fin) tienes 5 marcas. Los rectángulos van <i>entre</i> las marcas.</div>
<p>La fórmula general de los puntos es: $\;x_i=a+i\cdot\Delta x$.</p>`,

r`<h3>3. Paso 2: ¿qué altura le damos a cada rectángulo?</h3>
<p>El ancho ya lo tenemos. Falta la <b>altura</b>. Pero la curva sube y baja dentro de cada rectángulo, así que hay que <b>elegir un punto</b> para medir la altura con $f(x)$:</p>
<table>
<tr><th>Tipo</th><th>¿Dónde medimos la altura?</th><th>Fórmula</th></tr>
<tr><td><b>Izquierda</b> ($L_n$)</td><td>En el borde izquierdo de cada rectángulo</td><td>$\sum f(x_{i-1})\,\Delta x$</td></tr>
<tr><td><b>Derecha</b> ($R_n$)</td><td>En el borde derecho</td><td>$\sum f(x_i)\,\Delta x$</td></tr>
<tr><td><b>Punto medio</b> ($M_n$)</td><td>En el centro del rectángulo</td><td>$\sum f\!\left(\tfrac{x_{i-1}+x_i}{2}\right)\Delta x$</td></tr>
</table>
<p>El área de cada rectángulo es siempre <b>altura × ancho</b> $=f(\text{punto})\cdot\Delta x$. Luego se suman todos.</p>
<div class="why"><b>❓ ¿Por qué da distinto según el borde?</b><br>
Si la curva <b>sube</b> (creciente), la parte izquierda es la más baja de cada rectángulo → la suma izquierda se queda <b>corta</b> (subestima). La derecha es la más alta → se <b>pasa</b> (sobreestima).<br>
Si la curva <b>baja</b> (decreciente) es al revés.</div>
<div class="tip"><b>Truco para el desafío:</b> el punto medio suele acercarse más al valor real porque los errores de un lado y del otro se compensan.</div>`,

r`<h3>4. Ejemplo resuelto paso a paso</h3>
<p><b>Problema:</b> aproxima el área bajo $f(x)=x^2$ entre $0$ y $2$ con $n=4$ rectángulos (izquierda y derecha).</p>
<div class="ex"><b>Paso 1 – Ancho:</b> $\Delta x=\frac{2-0}{4}=0.5$<br><br>
<b>Paso 2 – Puntos:</b> $0,\;0.5,\;1,\;1.5,\;2$<br><br>
<b>Paso 3 – Alturas</b> (elevamos al cuadrado cada punto):<br>
$f(0)=0$<br>$f(0.5)=0.25$<br>$f(1)=1$<br>$f(1.5)=2.25$<br>$f(2)=4$<br><br>
<b>Paso 4 – Suma izquierda</b> (usamos los primeros 4 puntos: $0,\,0.5,\,1,\,1.5$):<br>
$L_4=0.5\,(0+0.25+1+2.25)=0.5\cdot3.5=\mathbf{1.75}$<br><br>
<b>Paso 5 – Suma derecha</b> (usamos los últimos 4: $0.5,\,1,\,1.5,\,2$):<br>
$R_4=0.5\,(0.25+1+2.25+4)=0.5\cdot7.5=\mathbf{3.75}$</div>
<p><b>¿Cuál es el área real?</b> Más adelante verás que es $\frac83\approx2.67$. Fíjate que:</p>
<div class="formula">$$1.75\;<\;2.67\;<\;3.75$$</div>
<p>Como $x^2$ es <b>creciente</b> en $[0,2]$, la izquierda se quedó corta y la derecha se pasó, justo como dijimos.</p>
<div class="ex"><b>Promedio de ambas:</b> $\frac{1.75+3.75}{2}=2.75$, ¡mucho más cerca de $2.67$!</div>
<details class="try"><summary>✏️ Pruébalo tú: suma izquierda de $f(x)=x$ en $[0,4]$ con $n=4$</summary>
$\Delta x=1$. Puntos izquierdos: $0,1,2,3$. Alturas: $0,1,2,3$.<br>
$L_4=1\cdot(0+1+2+3)=6$. (La derecha da $10$; el valor real es $8$.)</details>`,

r`<h3>5. El símbolo $\Sigma$ (sigma) explicado fácil</h3>
<p>$\Sigma$ es la letra griega "S" de <b>S</b>uma. Es una manera corta de decir "suma todos estos".</p>
<div class="formula">$$\sum_{i=1}^{4} i^2 = 1^2+2^2+3^2+4^2 = 30$$</div>
<ul>
<li>Abajo: <b>dónde empieza</b> el contador $i$ ($i=1$).</li>
<li>Arriba: <b>dónde termina</b> ($4$).</li>
<li>Al lado: <b>qué sumar</b> en cada vuelta ($i^2$).</li>
</ul>
<p>Con esto, las sumas de Riemann se escriben en una línea:</p>
<div class="formula">$$L_n=\sum_{i=0}^{n-1} f(x_i)\,\Delta x\qquad R_n=\sum_{i=1}^{n} f(x_i)\,\Delta x$$</div>
<div class="ex"><b>Otro ejemplo completo:</b> $f(x)=x+1$ en $[0,3]$ con $n=3$.<br>
$\Delta x=\frac{3-0}{3}=1$; puntos: $0,1,2,3$.<br>
• Izquierda: $1\cdot(f(0)+f(1)+f(2))=1\cdot(1+2+3)=6$<br>
• Derecha: $1\cdot(f(1)+f(2)+f(3))=1\cdot(2+3+4)=9$<br>
• Punto medio: puntos $0.5,\,1.5,\,2.5$ → $1\cdot(1.5+2.5+3.5)=7.5$<br>
El área real es $7.5$ (es un trapecio). ¡El punto medio acertó exacto porque la recta es "pareja"!</div>
<details class="try"><summary>✏️ Pruébalo tú: $\Delta x$ si el intervalo es $[2,10]$ y $n=4$</summary>
$\Delta x=\frac{10-2}{4}=2$.</details>
<details class="try"><summary>✏️ Pruébalo tú: suma <b>derecha</b> de $x^2$ en $[0,2]$ con $n=2$</summary>
$\Delta x=1$, puntos derechos $1$ y $2$. $R_2=1\cdot(1^2+2^2)=5$.</details>
<details class="try"><summary>✏️ Pruébalo tú: punto medio de $x^2$ en $[0,4]$ con $n=2$</summary>
$\Delta x=2$; los rectángulos son $[0,2]$ y $[2,4]$; los centros son $1$ y $3$.<br>
$M_2=2\,(1^2+3^2)=2\cdot10=20$.</details>`,

r`<h3>6. De la suma a la integral: ¡infinitos rectángulos!</h3>
<p>¿Qué pasa si usamos $10$ rectángulos? ¿$100$? ¿$1\,000\,000$? Cada vez son más delgados y la aproximación es mejor. Cuando $n$ crece <b>sin parar</b> (tiende a infinito, $n\to\infty$), la suma deja de ser aproximada y se vuelve <b>exacta</b>.</p>
<div class="formula">$$\int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^{n} f(x_i)\,\Delta x$$</div>
<p>Ese resultado se llama <b>integral definida</b>. Lo puedes leer como "la suma de infinitos rectángulos infinitamente delgados".</p>
<div class="idea"><b>🧠 Cómo leer el símbolo:</b><br>
• $\int$ es una "S" alargada: <b>S</b>uma.<br>
• $a$ y $b$: dónde empieza y dónde termina.<br>
• $f(x)$: la altura.<br>
• $dx$: el ancho "infinitamente pequeño".</div>
<h4>Dos fórmulas útiles para calcular el límite</h4>
<div class="formula">$$\sum_{i=1}^n i=\frac{n(n+1)}{2}\qquad\qquad \sum_{i=1}^n i^2=\frac{n(n+1)(2n+1)}{6}$$</div>
<div class="ex"><b>Ejemplo con límite:</b> $\int_0^1 x^2\,dx$ usando suma derecha.<br>
1) $\Delta x=\frac1n$ y $x_i=\frac in$.<br>
2) $R_n=\sum_{i=1}^n\left(\frac in\right)^2\frac1n=\frac1{n^3}\sum i^2=\frac1{n^3}\cdot\frac{n(n+1)(2n+1)}6=\frac{(n+1)(2n+1)}{6n^2}$<br>
3) Cuando $n$ es enorme, $(n+1)(2n+1)\approx2n^2$, así que $R_n\to\frac{2n^2}{6n^2}=\frac13$.<br>
<b>Resultado:</b> el área es exactamente $\frac13$.</div>
<div class="tip">No tendrás que hacer siempre este límite tan largo: en el libro 7 aprenderás un atajo. Pero así se entiende <b>de dónde sale</b> la integral.</div>`,

r`<h3>7. Resumen y errores comunes</h3>
<div class="steps"><b>📋 Receta de una suma de Riemann</b>
<ol>
<li>Calcula el ancho: $\Delta x=\frac{b-a}{n}$.</li>
<li>Escribe los puntos de corte sumando $\Delta x$ cada vez, desde $a$ hasta $b$.</li>
<li>Elige qué borde usar (izquierdo, derecho o medio).</li>
<li>Calcula $f(\text{punto})$ para cada rectángulo.</li>
<li>Suma las alturas y <b>multiplica por $\Delta x$</b> (¡al final!).</li>
</ol></div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• <b>Olvidar multiplicar por $\Delta x$.</b> Sin el ancho solo tienes una suma de alturas, no un área.<br>
• <b>Usar los puntos equivocados:</b> en la suma izquierda <i>no</i> se usa el último punto $b$; en la derecha <i>no</i> se usa el primero $a$.<br>
• <b>Confundir $n$ con el número de puntos:</b> $n$ es el número de <i>rectángulos</i>.</div>
<div class="idea"><b>🎯 Para recordar:</b> si la función crece → izquierda se queda corta, derecha se pasa. Si decrece → al revés. Punto medio → suele ser lo más preciso.</div>
<details class="try"><summary>✏️ Pregunta de repaso: ¿qué representa $\lim_{n\to\infty}\sum f(x_i)\Delta x$?</summary>
La <b>integral definida</b>: el área (con signo) bajo la curva entre $a$ y $b$.</details>`
  ]
},

/* =====================================================================
   LIBRO 2 · ANTIDERIVADAS
   ===================================================================== */
{
  id: 2, title: 'Antiderivadas e integrales indefinidas', color: 0x2980b9,
  pages: [
r`<h3>1. Deshacer una derivada</h3>
<p>Seguramente has visto que <b>derivar</b> una función es transformarla en otra. Por ejemplo:</p>
<div class="formula">$$x^2\;\xrightarrow{\text{derivar}}\;2x$$</div>
<p>Una <b>antiderivada</b> es hacer el viaje de regreso: si me das $2x$, ¿qué función tuve que derivar para llegar a ella? Respuesta: $x^2$.</p>
<div class="idea"><b>🧠 Imagínalo así:</b> ponerse los calcetines y quitárselos son operaciones contrarias. Derivar y antiderivar también. O con un coche: si derivas la <i>distancia recorrida</i> obtienes la <i>velocidad</i>; si "antiderivas" la velocidad, recuperas la distancia.</div>
<p>Formalmente: $F$ es una antiderivada de $f$ si $\;F'(x)=f(x)$.</p>
<p>Y el símbolo para decir "busca la antiderivada" es:</p>
<div class="formula">$$\int f(x)\,dx$$</div>
<p>Se llama <b>integral indefinida</b>. El $dx$ solo indica "respecto a qué letra estamos trabajando".</p>`,

r`<h3>2. ¿Por qué siempre se escribe "+ C"?</h3>
<p>Mira estas derivadas:</p>
<div class="formula">$$\frac{d}{dx}(x^2)=2x\qquad \frac{d}{dx}(x^2+5)=2x\qquad \frac{d}{dx}(x^2-3)=2x$$</div>
<p>¡Las tres dan lo mismo! Porque la derivada de un número solo (como $5$ o $-3$) es $0$: las constantes <b>desaparecen</b> al derivar.</p>
<div class="why"><b>❓ Entonces, al regresar...</b><br>Si alguien te dice "la derivada es $2x$", ¿cuál era la función original: $x^2$, $x^2+5$, $x^2-3$...? No se puede saber. Cualquier número pudo haber estado ahí y desaparecer.</div>
<p>Por eso añadimos una constante cualquiera, llamada $C$, para representar <b>todas las respuestas posibles</b>:</p>
<div class="formula">$$\int 2x\,dx=x^2+C$$</div>
<div class="warn2"><b>⚠️ ¡Nunca olvides el $+C$!</b> En las integrales <b>indefinidas</b> siempre va. (En las definidas, que verás en el libro 7, no se necesita.)</div>`,

r`<h3>3. La regla de la potencia (la más importante)</h3>
<p>Recuerda cómo derivamos $x^3$: <b>bajamos el exponente</b> y le <b>restamos 1</b>:</p>
<div class="formula">$$x^3\to 3x^2$$</div>
<p>Para integrar hacemos todo al revés y en orden inverso: primero <b>sumamos 1</b> al exponente, y luego <b>dividimos entre el nuevo exponente</b>.</p>
<div class="formula">$$\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\qquad(n\neq-1)$$</div>
<div class="why"><b>❓ ¿Por qué dividimos?</b> Porque al derivar $x^4$ el exponente baja y sale un $4$: $\;(x^4)'=4x^3$. Para anular ese $4$ extra, al integrar dividimos entre $4$. Comprobación: $\left(\frac{x^4}{4}\right)'=\frac{4x^3}{4}=x^3$ ✔.</div>
<div class="ex"><b>Ejemplo 1:</b> $\int x^3\,dx$<br>
Paso 1: exponente $3+1=4$.<br>Paso 2: dividir entre $4$.<br>
Resultado: $\dfrac{x^4}{4}+C$</div>
<div class="ex"><b>Ejemplo 2:</b> $\int x\,dx$. Aquí $x=x^1$, así que $\frac{x^{2}}{2}+C$.</div>
<div class="ex"><b>Ejemplo 3:</b> $\int 5\,dx$. Una constante es $5x^0$, así que sube a $5x^1$: resultado $5x+C$.</div>
<div class="warn2"><b>⚠️ La excepción $n=-1$:</b> $\int x^{-1}dx=\int\frac1x\,dx$ no se puede hacer con esta regla (saldría dividir entre $0$). Tiene su propia respuesta: $\ln|x|+C$.</div>`,

r`<h3>4. Tabla de integrales básicas (y por qué son así)</h3>
<p>Estas se obtienen mirando la tabla de derivadas al revés. No hace falta memorizar sin entender: <b>comprueba derivando</b>.</p>
<table>
<tr><th>Integral</th><th>Resultado</th><th>¿Por qué?</th></tr>
<tr><td>$\int e^x dx$</td><td>$e^x+C$</td><td>$e^x$ es especial: su derivada es ella misma</td></tr>
<tr><td>$\int \frac1x dx$</td><td>$\ln|x|+C$</td><td>la derivada de $\ln x$ es $\frac1x$</td></tr>
<tr><td>$\int \cos x\,dx$</td><td>$\sin x+C$</td><td>$(\sin x)'=\cos x$</td></tr>
<tr><td>$\int \sin x\,dx$</td><td>$-\cos x+C$</td><td>$(-\cos x)'=\sin x$ (¡con signo menos!)</td></tr>
<tr><td>$\int \sec^2x\,dx$</td><td>$\tan x+C$</td><td>$(\tan x)'=\sec^2x$</td></tr>
<tr><td>$\int \frac{dx}{1+x^2}$</td><td>$\arctan x+C$</td><td>$(\arctan x)'=\frac1{1+x^2}$</td></tr>
<tr><td>$\int \frac{dx}{\sqrt{1-x^2}}$</td><td>$\arcsin x+C$</td><td>$(\arcsin x)'=\frac1{\sqrt{1-x^2}}$</td></tr>
</table>
<h4>Dos propiedades que facilitan todo</h4>
<p><b>1) Las constantes "salen":</b> $\int 7f(x)\,dx=7\int f(x)\,dx$.</p>
<p><b>2) La suma se separa:</b> $\int [f(x)+g(x)]\,dx=\int f\,dx+\int g\,dx$. (Y lo mismo con la resta.)</p>
<div class="idea"><b>🧠 En palabras:</b> si tienes una integral larga con muchos términos, <b>intégralos uno por uno</b> y junta los resultados. Solo pones <b>un</b> $+C$ al final.</div>`,

r`<h3>5. Ejemplos resueltos paso a paso</h3>
<div class="ex"><b>Ejemplo A – Polinomio:</b> $\int (6x^2-4x+5)\,dx$<br>
Separamos los tres términos:<br>
• $\int 6x^2dx=6\cdot\frac{x^3}{3}=2x^3$<br>
• $\int 4x\,dx=4\cdot\frac{x^2}{2}=2x^2$ (con el signo menos delante)<br>
• $\int 5\,dx=5x$<br>
<b>Resultado:</b> $2x^3-2x^2+5x+C$<br>
<i>Comprobación:</i> derivando: $6x^2-4x+5$ ✔</div>
<div class="ex"><b>Ejemplo B – Raíces:</b> $\int\sqrt x\,dx$<br>
Primero la reescribimos como potencia: $\sqrt x=x^{1/2}$.<br>
Sumamos $1$ al exponente: $\frac12+1=\frac32$. Dividimos entre $\frac32$ (es lo mismo que multiplicar por $\frac23$).<br>
<b>Resultado:</b> $\frac23x^{3/2}+C$</div>
<div class="ex"><b>Ejemplo C – Fracciones con $x$ abajo:</b> $\int\frac1{x^2}\,dx$<br>
Truco: pasamos la $x$ de abajo hacia arriba cambiando el signo del exponente: $\frac1{x^2}=x^{-2}$.<br>
Exponente: $-2+1=-1$. Dividimos entre $-1$.<br>
<b>Resultado:</b> $\dfrac{x^{-1}}{-1}=-\dfrac1x+C$</div>
<div class="ex"><b>Ejemplo D – Mezclado:</b> $\int\left(e^x+\frac1x\right)dx=e^x+\ln|x|+C$</div>
<details class="try"><summary>✏️ Pruébalo tú: $\int (3x^2+2)\,dx$</summary>
$3\cdot\frac{x^3}{3}=x^3$ y $\int2\,dx=2x$. Resultado: $x^3+2x+C$.</details>
<details class="try"><summary>✏️ Pruébalo tú: $\int x^3\,dx$</summary>
$\frac{x^4}{4}+C$.</details>`,

r`<h3>6. Cuando nos dan un dato extra (valor inicial)</h3>
<p>A veces nos dan una pista para descubrir cuánto vale $C$.</p>
<div class="ex"><b>Problema:</b> halla $F(x)$ sabiendo que $F'(x)=2x$ y que $F(1)=3$.<br><br>
<b>Paso 1 – Integrar:</b> $F(x)=x^2+C$<br>
<b>Paso 2 – Usar la pista:</b> cuando $x=1$, $F$ vale $3$:<br>
$1^2+C=3$<br>
<b>Paso 3 – Despejar:</b> $C=3-1=2$<br>
<b>Resultado:</b> $F(x)=x^2+2$</div>
<div class="idea"><b>🧠 Pensado como un coche:</b> si sabes cuánto cambia la posición (la velocidad) pero no sabes <i>dónde empezó</i> el coche, cualquier punto de partida da una respuesta posible. Con un dato ("a la hora 1 estaba en el km 3") eliges la correcta.</div>
<div class="steps"><b>📋 Receta resumida</b>
<ol>
<li>Reescribe la expresión como suma de potencias de $x$ (raíces y fracciones incluidas).</li>
<li>Integra término a término con la regla de la potencia.</li>
<li>Añade $+C$.</li>
<li>¡Comprueba derivando!</li>
</ol></div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Olvidar $+C$.<br>
• Multiplicar por el exponente en vez de <i>dividir</i> (eso es derivar, ¡al revés!).<br>
• Integrar $\frac1x$ con la regla de la potencia (es $\ln|x|$).<br>
• Dar $\int \sin x\,dx=\cos x$: ¡falta el signo menos!</div>`
  ]
},

/* =====================================================================
   LIBRO 3 · SUSTITUCIÓN
   ===================================================================== */
{
  id: 3, title: 'Integración por sustitución', color: 0x27ae60,
  pages: [
r`<h3>1. ¿Para qué sirve la sustitución?</h3>
<p>Mira esta integral: $\displaystyle\int 2x\,(x^2+1)^5\,dx$. Si intentaras desarrollar $(x^2+1)^5$ te saldrían muchísimos términos. ¡Qué pereza!</p>
<p>La <b>sustitución</b> es un truco para cambiar un problema complicado por uno <b>simple</b>, usando una letra nueva.</p>
<div class="idea"><b>🧠 Imagínalo así:</b> tienes un paquete envuelto muy raro dentro de otra expresión. En vez de pelear con el paquete, le pones un <b>nombre corto</b> ($u$), resuelves lo fácil, y al final le quitas el nombre y vuelves a poner lo que tenía dentro.</div>
<div class="why"><b>❓ ¿De dónde sale este truco?</b><br>
Viene de la <b>regla de la cadena</b> de las derivadas, al revés. Por ejemplo:<br>
$\dfrac{d}{dx}(x^2+1)^6=6(x^2+1)^5\cdot\underbrace{2x}_{\text{la derivada de lo de adentro}}$<br>
Aparece la derivada de "lo de adentro" multiplicando. Si ves esa pareja en una integral (algo + su derivada), ¡sustitución!</div>`,

r`<h3>2. La receta en 5 pasos (con el porqué)</h3>
<div class="steps"><ol>
<li><b>Elige $u$:</b> lo "de adentro" (lo que está dentro de un paréntesis, de una raíz, en un exponente o en el denominador).</li>
<li><b>Calcula $du$:</b> deriva $u$ y multiplica por $dx$: $\;du=u'\,dx$.</li>
<li><b>Reescribe la integral</b> usando solo $u$ y $du$. No debe quedar ninguna $x$.</li>
<li><b>Integra</b> respecto a $u$ (ahora es fácil).</li>
<li><b>Regresa a $x$:</b> sustituye $u$ por lo que valía.</li>
</ol></div>
<div class="why"><b>❓ ¿Qué es $du$?</b><br>
Si $u=x^2+1$, entonces la derivada de $u$ es $2x$. Escribimos eso como $\frac{du}{dx}=2x$, y al "pasar $dx$ al otro lado" queda $du=2x\,dx$.<br>
Es la <b>pieza que "pagamos"</b> para poder cambiar de $x$ a $u$: la parte $2x\,dx$ de la integral original se convierte en $du$.</div>
<div class="formula">$$\int f(g(x))\,g'(x)\,dx=\int f(u)\,du$$</div>`,

r`<h3>3. Primer ejemplo, súper detallado</h3>
<p><b>Resolver:</b> $\displaystyle\int 2x\,(x^2+1)^5\,dx$</p>
<div class="ex"><b>Paso 1 – Elegir $u$:</b> lo de adentro del paréntesis: $u=x^2+1$.<br><br>
<b>Paso 2 – Calcular $du$:</b> la derivada de $x^2+1$ es $2x$, así que $du=2x\,dx$.<br><br>
<b>Paso 3 – Reescribir:</b> en la integral aparece justo "$2x\,dx$", que ahora es $du$. Y $(x^2+1)^5$ pasa a ser $u^5$:<br>
$$\int u^5\,du$$
<b>Paso 4 – Integrar</b> (regla de la potencia):<br>
$\dfrac{u^6}{6}+C$<br><br>
<b>Paso 5 – Regresar a $x$</b> (poner de vuelta $u=x^2+1$):<br>
$$\frac{(x^2+1)^6}{6}+C$$</div>
<div class="tip"><b>✔ Comprobación:</b> derivando el resultado: $\frac{6(x^2+1)^5\cdot2x}{6}=2x(x^2+1)^5$. ¡Es la función original!</div>
<details class="try"><summary>✏️ Pruébalo tú: $\int\frac{2x}{x^2+1}\,dx$</summary>
$u=x^2+1$, $du=2x\,dx$. La integral queda $\int\frac1u\,du=\ln|u|+C$.<br>
Resultado: $\ln(x^2+1)+C$ (sin valor absoluto porque $x^2+1$ siempre es positivo).</details>`,

r`<h3>4. ¿Y si falta un número? Arreglar constantes</h3>
<p>A veces la derivada de $u$ no aparece completa: falta un número. ¡No hay problema! Los números se pueden arreglar <b>multiplicando y dividiendo</b>.</p>
<div class="ex"><b>Ejemplo 1:</b> $\displaystyle\int\cos(3x)\,dx$<br>
$u=3x$. Entonces $du=3\,dx$. Pero en la integral solo hay $dx$, sin el $3$.<br>
Despejamos: $dx=\dfrac{du}{3}$.<br>
$\displaystyle\int\cos u\cdot\frac{du}{3}=\frac13\int\cos u\,du=\frac13\sin u+C$<br>
<b>Resultado:</b> $\dfrac{\sin(3x)}{3}+C$</div>
<div class="ex"><b>Ejemplo 2:</b> $\displaystyle\int x\,e^{x^2}\,dx$<br>
$u=x^2$, $du=2x\,dx$. En la integral hay $x\,dx$ (le falta el $2$).<br>
Despejamos: $x\,dx=\dfrac{du}{2}$.<br>
$\displaystyle\frac12\int e^u\,du=\frac12e^u+C$<br>
<b>Resultado:</b> $\dfrac{e^{x^2}}{2}+C$</div>
<div class="warn2"><b>⚠️ Regla de oro:</b> puedes arreglar <b>números</b> que falten (dividir entre ellos), pero <b>nunca</b> una letra $x$. Si después de sustituir queda alguna $x$ suelta, es que elegiste mal la $u$.</div>`,

r`<h3>5. ¿Cómo elegir la $u$? Pistas</h3>
<table>
<tr><th>Si ves...</th><th>Prueba con $u=$</th></tr>
<tr><td>una expresión <b>elevada a una potencia</b>: $(\ldots)^n$</td><td>lo de adentro del paréntesis</td></tr>
<tr><td>algo <b>dentro de una raíz</b>: $\sqrt{\ldots}$</td><td>lo de adentro de la raíz</td></tr>
<tr><td>$e^{\ldots}$</td><td>el exponente</td></tr>
<tr><td>una fracción donde el de arriba es (casi) la derivada del de abajo</td><td>el denominador</td></tr>
<tr><td>$\sin(\ldots)$, $\cos(\ldots)$</td><td>el ángulo de adentro</td></tr>
</table>
<div class="ex"><b>Ejemplo con raíz:</b> $\displaystyle\int x\sqrt{x^2+4}\,dx$<br>
• $u=x^2+4$ (lo de adentro de la raíz).<br>
• $du=2x\,dx\;\Rightarrow\;x\,dx=\frac{du}{2}$.<br>
• $\displaystyle\frac12\int u^{1/2}du=\frac12\cdot\frac{u^{3/2}}{3/2}=\frac12\cdot\frac23u^{3/2}=\frac13u^{3/2}$<br>
<b>Resultado:</b> $\dfrac13(x^2+4)^{3/2}+C$</div>
<div class="idea"><b>🎯 Truco mental:</b> elige como $u$ la parte cuya <b>derivada ya está escondida</b> en alguna otra parte de la integral.</div>`,

r`<h3>6. Sustitución en integrales definidas</h3>
<p>Cuando la integral tiene números arriba y abajo (límites), hay una trampa: esos números son valores de $x$. Si cambias a $u$, <b>también tienes que cambiarlos</b> a valores de $u$.</p>
<div class="why"><b>❓ ¿Por qué?</b> Porque los límites dicen "desde $x=0$ hasta $x=1$". Pero ya no estamos en $x$, sino en $u$, así que debemos decir "desde dónde empieza $u$ hasta dónde termina $u$".</div>
<div class="ex"><b>Ejemplo:</b> $\displaystyle\int_0^1 2x\,e^{x^2}\,dx$<br>
• $u=x^2$, $du=2x\,dx$.<br>
• <b>Cambiar los límites</b> (usando $u=x^2$):<br>
&nbsp;&nbsp;Cuando $x=0$ → $u=0^2=0$<br>
&nbsp;&nbsp;Cuando $x=1$ → $u=1^2=1$<br>
• La integral se vuelve: $\displaystyle\int_0^1 e^u\,du=\big[e^u\big]_0^1=e^1-e^0=e-1$</div>
<div class="ex"><b>Otro ejemplo:</b> $\displaystyle\int_0^1 x(x^2+1)^3\,dx$<br>
$u=x^2+1$, $x\,dx=\frac{du}{2}$. Límites: $x=0\to u=1$; $x=1\to u=2$.<br>
$\displaystyle\frac12\int_1^2u^3\,du=\frac12\left[\frac{u^4}{4}\right]_1^2=\frac12\cdot\frac{16-1}{4}=\frac{15}{8}$</div>
<p>Con este método <b>no hace falta regresar a $x$</b> al final: ya terminaste en números.</p>`,

r`<h3>7. Resumen y errores comunes</h3>
<div class="steps"><b>📋 Los 5 pasos</b>
<ol>
<li>Escoge $u$ (lo de adentro).</li>
<li>Calcula $du=u'\,dx$.</li>
<li>Reescribe todo con $u$ (arreglando números si hace falta).</li>
<li>Integra.</li>
<li>Regresa a $x$ (o, si es definida, cambia los límites desde el principio).</li>
</ol></div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Dejar una $x$ mezclada con la $u$.<br>
• Olvidar dividir entre el número cuando $du$ trae un factor (por ejemplo $du=3dx$).<br>
• En la integral definida: olvidar cambiar los límites.<br>
• Olvidar regresar a $x$ en la indefinida, o el $+C$.</div>
<div class="idea"><b>🎯 Caso especial muy común:</b> $\displaystyle\int\frac{g'(x)}{g(x)}\,dx=\ln|g(x)|+C$. ¡Es sustitución con $u=g(x)$!</div>
<details class="try"><summary>✏️ Pruébalo tú: $\int\cos(3x)\,dx$</summary>
$u=3x$, $dx=\frac{du}{3}$. Resultado: $\frac{\sin(3x)}{3}+C$.</details>`
  ]
},

/* =====================================================================
   LIBRO 4 · INTEGRALES TRIGONOMÉTRICAS
   ===================================================================== */
{
  id: 4, title: 'Integrales trigonométricas', color: 0xf39c12,
  pages: [
r`<h3>1. Repaso rápido: las funciones trigonométricas</h3>
<p>Las funciones trigonométricas ($\sin$, $\cos$, $\tan$...) salen de los triángulos rectángulos. Para un ángulo $x$:</p>
<div class="formula">$$\tan x=\frac{\sin x}{\cos x}\qquad \sec x=\frac1{\cos x}\qquad \csc x=\frac1{\sin x}\qquad \cot x=\frac{\cos x}{\sin x}$$</div>
<h4>Lo que ya sabes de derivadas (lo usaremos al revés)</h4>
<table>
<tr><th>Derivada</th><th>Entonces la integral es...</th></tr>
<tr><td>$(\sin x)'=\cos x$</td><td>$\int\cos x\,dx=\sin x+C$</td></tr>
<tr><td>$(\cos x)'=-\sin x$</td><td>$\int\sin x\,dx=-\cos x+C$</td></tr>
<tr><td>$(\tan x)'=\sec^2x$</td><td>$\int\sec^2x\,dx=\tan x+C$</td></tr>
<tr><td>$(\sec x)'=\sec x\tan x$</td><td>$\int\sec x\tan x\,dx=\sec x+C$</td></tr>
</table>
<div class="idea"><b>🧠 La estrategia general:</b> cuando las integrales trigonométricas se complican, usamos <b>identidades</b> para "cambiarles el disfraz" hasta que se parezcan a alguna de la tabla de arriba o se puedan resolver con sustitución.</div>`,

r`<h3>2. Las identidades que necesitas (y de dónde salen)</h3>
<p><b>Identidad de Pitágoras:</b> en el círculo de radio $1$, un punto está en $(\cos x,\ \sin x)$, y por el teorema de Pitágoras:</p>
<div class="formula">$$\sin^2x+\cos^2x=1$$</div>
<p>De aquí se despejan dos versiones muy útiles:</p>
<div class="formula">$$\sin^2x=1-\cos^2x\qquad\qquad \cos^2x=1-\sin^2x$$</div>
<p>Si divides todo entre $\cos^2x$, aparece otra: $\;1+\tan^2x=\sec^2x$.</p>
<h4>Fórmulas del ángulo medio (para potencias pares)</h4>
<div class="formula">$$\sin^2x=\frac{1-\cos2x}{2}\qquad\qquad \cos^2x=\frac{1+\cos2x}{2}$$</div>
<div class="why"><b>❓ ¿De dónde salen?</b> Existe la fórmula $\cos2x=1-2\sin^2x$. Si despejas $\sin^2x$, te queda $\frac{1-\cos2x}{2}$. Lo bueno: ¡el cuadrado desapareció! $\cos2x$ es fácil de integrar.</div>
<div class="tip"><b>Cuál usar:</b><br>
• Potencia <b>impar</b> → Pitágoras + sustitución.<br>
• Potencia <b>par</b> → fórmulas del ángulo medio.</div>`,

r`<h3>3. Cuando hay una potencia impar</h3>
<div class="steps"><b>📋 Receta</b>
<ol>
<li>Si la potencia impar es del <b>seno</b>: separa <b>un</b> $\sin x$ y convierte el resto a coseno con $\sin^2x=1-\cos^2x$. Luego $u=\cos x$.</li>
<li>Si la potencia impar es del <b>coseno</b>: separa <b>un</b> $\cos x$, convierte el resto a seno con $\cos^2x=1-\sin^2x$. Luego $u=\sin x$.</li>
</ol></div>
<div class="why"><b>❓ ¿Por qué separamos uno?</b> Porque ese uno que sobra es <b>el $du$</b>. Como $d(\cos x)=-\sin x\,dx$, necesitamos un $\sin x\,dx$ suelto para hacer la sustitución.</div>
<div class="ex"><b>Ejemplo:</b> $\displaystyle\int\sin^3x\,dx$<br>
Paso 1: separa uno: $\sin^3x=\sin^2x\cdot\sin x$.<br>
Paso 2: cambia $\sin^2x=1-\cos^2x$:<br>
$\displaystyle\int(1-\cos^2x)\,\sin x\,dx$<br>
Paso 3: $u=\cos x$, $du=-\sin x\,dx$, o sea $\sin x\,dx=-du$:<br>
$\displaystyle-\int(1-u^2)\,du=-\left(u-\frac{u^3}{3}\right)=-u+\frac{u^3}{3}$<br>
Paso 4: regresa a $x$:<br>
<b>Resultado:</b> $-\cos x+\dfrac{\cos^3x}{3}+C$</div>`,

r`<h3>4. Otro ejemplo con potencia impar</h3>
<div class="ex"><b>Problema:</b> $\displaystyle\int\sin^2x\,\cos^3x\,dx$<br>
El coseno tiene la potencia impar ($3$), así que lo trabajamos a él.<br><br>
<b>Paso 1:</b> separa un coseno: $\cos^3x=\cos^2x\cdot\cos x$.<br>
<b>Paso 2:</b> cambia $\cos^2x=1-\sin^2x$:<br>
$\displaystyle\int\sin^2x\,(1-\sin^2x)\,\cos x\,dx$<br>
<b>Paso 3:</b> $u=\sin x$, $du=\cos x\,dx$:<br>
$\displaystyle\int u^2(1-u^2)\,du=\int(u^2-u^4)\,du=\frac{u^3}{3}-\frac{u^5}{5}$<br>
<b>Paso 4:</b> regresa a $x$:<br>
<b>Resultado:</b> $\dfrac{\sin^3x}{3}-\dfrac{\sin^5x}{5}+C$</div>
<div class="idea"><b>🎯 Patrón:</b> "separo uno, convierto el resto con Pitágoras, y la otra función es mi $u$".</div>
<details class="try"><summary>✏️ Pruébalo tú: $\int\cos^3x\,dx$</summary>
$\cos^3x=(1-\sin^2x)\cos x$; con $u=\sin x$: $\int(1-u^2)du=u-\frac{u^3}{3}$.<br>
Resultado: $\sin x-\frac{\sin^3x}{3}+C$.</details>`,

r`<h3>5. Cuando las potencias son pares</h3>
<p>Aquí <b>no</b> sirve separar uno (no queda uno de sobra). Usamos las fórmulas del ángulo medio para <b>bajar el cuadrado</b>.</p>
<div class="ex"><b>Ejemplo 1:</b> $\displaystyle\int\sin^2x\,dx$<br>
Paso 1: $\sin^2x=\dfrac{1-\cos2x}{2}$.<br>
Paso 2: separamos: $\displaystyle\int\frac12\,dx-\int\frac{\cos2x}{2}\,dx$.<br>
Paso 3: la primera da $\frac x2$. Para la segunda, $\int\cos2x\,dx=\frac{\sin2x}{2}$ (sustitución $u=2x$), y con el $\frac12$ de adelante queda $\frac{\sin2x}{4}$.<br>
<b>Resultado:</b> $\dfrac x2-\dfrac{\sin2x}{4}+C$</div>
<div class="ex"><b>Ejemplo 2:</b> $\displaystyle\int\cos^2x\,dx$<br>
Igual, pero con $\cos^2x=\frac{1+\cos2x}{2}$: ahora el signo es <b>más</b>.<br>
<b>Resultado:</b> $\dfrac x2+\dfrac{\sin2x}{4}+C$</div>
<div class="ex"><b>Ejemplo 3 (más difícil):</b> $\displaystyle\int\sin^2x\cos^2x\,dx$<br>
Usamos $\sin x\cos x=\frac{\sin2x}{2}$. Entonces $\sin^2x\cos^2x=\frac{\sin^22x}{4}$.<br>
Y $\sin^22x=\frac{1-\cos4x}{2}$, así que queda $\frac{1-\cos4x}{8}$.<br>
<b>Resultado:</b> $\dfrac x8-\dfrac{\sin4x}{32}+C$</div>
<div class="warn2"><b>⚠️ Cuidado:</b> $\sin^2x$ <i>no</i> es $\sin(x^2)$. Y no olvides el $\frac12$ de $\cos2x$ al integrar.</div>`,

r`<h3>6. Tangente y secante</h3>
<h4>Las que debes conocer</h4>
<div class="formula">$$\int\tan x\,dx=-\ln|\cos x|+C\qquad\qquad \int\sec x\,dx=\ln|\sec x+\tan x|+C$$</div>
<div class="why"><b>❓ ¿Por qué la de $\tan$?</b> Porque $\tan x=\frac{\sin x}{\cos x}$. Con $u=\cos x$ ($du=-\sin x\,dx$), queda $-\int\frac{du}{u}=-\ln|u|$.</div>
<div class="ex"><b>Útil:</b> $\displaystyle\int\tan^2x\,dx=\int(\sec^2x-1)\,dx=\tan x-x+C$<br>
(usamos $\tan^2x=\sec^2x-1$ y ambas partes son fáciles.)</div>
<div class="steps"><b>📋 Para $\int\tan^mx\,\sec^nx\,dx$:</b>
<ol>
<li>Si $n$ es <b>par</b>: separa $\sec^2x$ y usa $u=\tan x$.</li>
<li>Si $m$ es <b>impar</b>: separa $\sec x\tan x$ y usa $u=\sec x$.</li>
</ol></div>
<div class="ex"><b>Ejemplo 1:</b> $\displaystyle\int\tan x\,\sec^2x\,dx$: $u=\tan x$, $du=\sec^2x\,dx$ → $\int u\,du=\frac{u^2}{2}$.<br>
<b>Resultado:</b> $\dfrac{\tan^2x}{2}+C$</div>
<div class="ex"><b>Ejemplo 2:</b> $\displaystyle\int\tan^3x\,\sec x\,dx$<br>
Separa $\sec x\tan x$: $\tan^3x\sec x=\tan^2x\cdot(\sec x\tan x)$ y $\tan^2x=\sec^2x-1$.<br>
$u=\sec x$, $du=\sec x\tan x\,dx$: $\int(u^2-1)\,du=\frac{u^3}{3}-u$.<br>
<b>Resultado:</b> $\dfrac{\sec^3x}{3}-\sec x+C$</div>`,

r`<h3>7. Resumen y guía de decisión</h3>
<table>
<tr><th>Tipo de integral</th><th>¿Qué hacer?</th></tr>
<tr><td>$\sin^m x\cos^n x$ con alguna potencia <b>impar</b></td><td>Separar uno, Pitágoras, $u$ = la otra función</td></tr>
<tr><td>$\sin^m x\cos^n x$ con ambas <b>pares</b></td><td>Fórmulas del ángulo medio</td></tr>
<tr><td>$\tan^m x\sec^n x$, $n$ par</td><td>Separar $\sec^2x$, $u=\tan x$</td></tr>
<tr><td>$\tan^m x\sec^n x$, $m$ impar</td><td>Separar $\sec x\tan x$, $u=\sec x$</td></tr>
</table>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Olvidar el signo menos en $\int\sin x\,dx=-\cos x$.<br>
• Olvidar el $\frac12$ al integrar $\cos2x$ (o el $\frac14$ en $\cos4x$).<br>
• Confundir $\cos^2x=\frac{1+\cos2x}{2}$ con $\sin^2x=\frac{1-\cos2x}{2}$ (cambian de signo).</div>
<div class="idea"><b>🎯 Para recordar:</b> las identidades son "disfraces": cambian cómo se ve la función sin cambiar su valor. Tu trabajo es elegir el disfraz que haga la integral más fácil.</div>
<details class="try"><summary>✏️ Pruébalo tú: $\int\cos^2x\,dx$</summary>
$\cos^2x=\frac{1+\cos2x}{2}$ → $\frac x2+\frac{\sin2x}{4}+C$.</details>
<details class="try"><summary>✏️ Pruébalo tú: $\int\tan x\,dx$</summary>
$-\ln|\cos x|+C$.</details>`
  ]
}
];
