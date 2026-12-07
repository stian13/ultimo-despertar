// Libros 5-8 (explicados paso a paso, pensados para alguien de ~12 años).
const r = String.raw;

export const BOOKS_B = [
/* =====================================================================
   LIBRO 5 · SUSTITUCIÓN TRIGONOMÉTRICA
   ===================================================================== */
{
  id: 5, title: 'Sustitución trigonométrica', color: 0x8e44ad,
  pages: [
r`<h3>1. El problema: las raíces que no se dejan integrar</h3>
<p>Prueba con $\displaystyle\int\sqrt{9-x^2}\,dx$. Si intentas sustitución normal con $u=9-x^2$, te falta un $x$ afuera y no funciona. La raíz estorba.</p>
<p>La idea de la <b>sustitución trigonométrica</b> es reemplazar $x$ por una expresión con seno, tangente o secante, para que <b>la raíz desaparezca</b>.</p>
<div class="idea"><b>🧠 Imagínalo así:</b> la raíz es una puerta cerrada. Las identidades trigonométricas son la llave: transforman "algo bajo una raíz" en "algo al cuadrado", y una raíz de algo al cuadrado se simplifica.</div>
<div class="why"><b>❓ Mira la magia con un ejemplo:</b> si $x=3\sin\theta$, entonces<br>
$9-x^2=9-9\sin^2\theta=9(1-\sin^2\theta)=9\cos^2\theta$<br>
Y por tanto $\sqrt{9-x^2}=\sqrt{9\cos^2\theta}=3\cos\theta$. ¡La raíz se fue!</div>
<p>(La letra $\theta$ se lee "zeta-ta" y es solo un ángulo.)</p>`,

r`<h3>2. Los tres casos (con el porqué)</h3>
<table>
<tr><th>Si ves...</th><th>Sustituye</th><th>Y entonces la raíz se vuelve...</th><th>Gracias a</th></tr>
<tr><td>$\sqrt{a^2-x^2}$</td><td>$x=a\sin\theta$</td><td>$a\cos\theta$</td><td>$1-\sin^2=\cos^2$</td></tr>
<tr><td>$\sqrt{a^2+x^2}$</td><td>$x=a\tan\theta$</td><td>$a\sec\theta$</td><td>$1+\tan^2=\sec^2$</td></tr>
<tr><td>$\sqrt{x^2-a^2}$</td><td>$x=a\sec\theta$</td><td>$a\tan\theta$</td><td>$\sec^2-1=\tan^2$</td></tr>
</table>
<p>Y no olvides el $dx$: se obtiene derivando la sustitución.</p>
<div class="formula">$$x=a\sin\theta\Rightarrow dx=a\cos\theta\,d\theta$$
$$x=a\tan\theta\Rightarrow dx=a\sec^2\theta\,d\theta$$
$$x=a\sec\theta\Rightarrow dx=a\sec\theta\tan\theta\,d\theta$$</div>
<div class="idea"><b>🎯 Cómo recordar:</b> mira el <b>signo</b> dentro de la raíz.<br>
• <b>Resta con $x^2$ al final</b> ($a^2-x^2$): <b>seno</b>.<br>
• <b>Suma</b> ($a^2+x^2$): <b>tangente</b>.<br>
• <b>Resta con $x^2$ al principio</b> ($x^2-a^2$): <b>secante</b>.<br>
Y $a$ es la raíz cuadrada del número: en $\sqrt{9-x^2}$, $a=3$; en $\sqrt{x^2+16}$, $a=4$.</div>`,

r`<h3>3. El método paso a paso y el truco del triángulo</h3>
<div class="steps"><ol>
<li>Identifica el caso y el valor de $a$.</li>
<li>Haz la sustitución de $x$ y calcula $dx$.</li>
<li>Simplifica la raíz con la identidad.</li>
<li>Integra respecto a $\theta$.</li>
<li>Regresa a $x$ usando un <b>triángulo rectángulo</b>.</li>
</ol></div>
<h4>El triángulo (para volver de $\theta$ a $x$)</h4>
<p>Tu sustitución te dice cuánto vale una función trigonométrica. Dibujas el triángulo con esa información y la <b>Pitágoras</b> te da el lado que falta.</p>
<div class="ex"><b>Si $x=3\sin\theta$:</b> entonces $\sin\theta=\dfrac x3=\dfrac{\text{opuesto}}{\text{hipotenusa}}$.<br>
Dibuja un triángulo con cateto opuesto $x$ e hipotenusa $3$.<br>
El otro cateto (adyacente) vale $\sqrt{9-x^2}$ por Pitágoras.<br>
Entonces: $\cos\theta=\dfrac{\sqrt{9-x^2}}{3}$, $\;\tan\theta=\dfrac{x}{\sqrt{9-x^2}}$, y $\theta=\arcsin\dfrac x3$.</div>
<div class="why"><b>❓ ¿Para qué todo esto?</b> Al integrar en $\theta$ el resultado tiene $\theta$, $\sin\theta$, $\cos\theta$..., pero tu problema original era en $x$. El triángulo traduce todo de vuelta.</div>`,

r`<h3>4. Primer ejemplo completo</h3>
<p><b>Resolver:</b> $\displaystyle\int\frac{dx}{\sqrt{9-x^2}}$</p>
<div class="ex"><b>Paso 1 – Caso:</b> $\sqrt{a^2-x^2}$ con $a=3$ → seno.<br><br>
<b>Paso 2 – Sustituir:</b> $x=3\sin\theta$, $dx=3\cos\theta\,d\theta$.<br><br>
<b>Paso 3 – Simplificar la raíz:</b> $\sqrt{9-x^2}=3\cos\theta$ (visto antes).<br><br>
<b>Paso 4 – Reescribir:</b><br>
$$\int\frac{3\cos\theta\,d\theta}{3\cos\theta}=\int d\theta=\theta+C$$
(¡El $3\cos\theta$ de arriba y abajo se cancelan!)<br><br>
<b>Paso 5 – Regresar a $x$:</b> como $\sin\theta=\frac x3$, entonces $\theta=\arcsin\frac x3$.<br>
<b>Resultado:</b> $\arcsin\dfrac x3+C$</div>
<div class="tip">Esa es la integral que ya conocías como $\int\frac{dx}{\sqrt{1-x^2}}=\arcsin x$ pero con $a=3$. ¡Coincide!</div>
<div class="ex"><b>Segundo ejemplo:</b> $\displaystyle\int\frac{dx}{x^2+4}$<br>
Caso suma ($a=2$) → tangente: $x=2\tan\theta$, $dx=2\sec^2\theta\,d\theta$.<br>
$x^2+4=4\tan^2\theta+4=4\sec^2\theta$.<br>
$\displaystyle\int\frac{2\sec^2\theta}{4\sec^2\theta}\,d\theta=\frac12\int d\theta=\frac\theta2$.<br>
Como $\tan\theta=\frac x2$, $\theta=\arctan\frac x2$.<br>
<b>Resultado:</b> $\dfrac12\arctan\dfrac x2+C$</div>`,

r`<h3>5. Un ejemplo completo con triángulo</h3>
<p><b>Resolver:</b> $\displaystyle\int\sqrt{4-x^2}\,dx$</p>
<div class="ex"><b>Paso 1:</b> caso $a^2-x^2$ con $a=2$ → $x=2\sin\theta$, $dx=2\cos\theta\,d\theta$.<br>
<b>Paso 2:</b> $\sqrt{4-x^2}=\sqrt{4\cos^2\theta}=2\cos\theta$.<br>
<b>Paso 3 – Reescribir:</b> $\displaystyle\int2\cos\theta\cdot2\cos\theta\,d\theta=4\int\cos^2\theta\,d\theta$.<br>
<b>Paso 4 – Integrar</b> (libro 4: $\cos^2\theta=\frac{1+\cos2\theta}{2}$):<br>
$4\left(\dfrac\theta2+\dfrac{\sin2\theta}{4}\right)=2\theta+\sin2\theta$<br>
Y como $\sin2\theta=2\sin\theta\cos\theta$: $\;2\theta+2\sin\theta\cos\theta$.<br><br>
<b>Paso 5 – Triángulo:</b> $\sin\theta=\frac x2$ → opuesto $x$, hipotenusa $2$, adyacente $\sqrt{4-x^2}$, así que $\cos\theta=\frac{\sqrt{4-x^2}}{2}$.<br>
$2\sin\theta\cos\theta=2\cdot\frac x2\cdot\frac{\sqrt{4-x^2}}{2}=\frac{x\sqrt{4-x^2}}{2}$.<br><br>
<b>Resultado:</b> $2\arcsin\dfrac x2+\dfrac{x}{2}\sqrt{4-x^2}+C$</div>
<div class="idea"><b>🔎 ¿Te suena?</b> Esta integral da el área de medio círculo de radio $2$ si la calculas de $-2$ a $2$: ¡$2\pi$! Compruébalo: $2\arcsin(1)\cdot2=2\pi$.</div>`,

r`<h3>6. El tercer caso: la secante</h3>
<div class="ex"><b>Resolver:</b> $\displaystyle\int\frac{dx}{\sqrt{x^2-1}}$<br>
<b>Caso:</b> $\sqrt{x^2-a^2}$ con $a=1$ → $x=\sec\theta$, $dx=\sec\theta\tan\theta\,d\theta$.<br>
<b>Raíz:</b> $\sqrt{\sec^2\theta-1}=\sqrt{\tan^2\theta}=\tan\theta$.<br>
<b>Reescribir:</b> $\displaystyle\int\frac{\sec\theta\tan\theta}{\tan\theta}\,d\theta=\int\sec\theta\,d\theta=\ln|\sec\theta+\tan\theta|$ (fórmula del libro 4).<br>
<b>Triángulo:</b> $\sec\theta=x=\frac{x}{1}$ → hipotenusa $x$, adyacente $1$, opuesto $\sqrt{x^2-1}$. Entonces $\tan\theta=\sqrt{x^2-1}$.<br>
<b>Resultado:</b> $\ln\left|x+\sqrt{x^2-1}\right|+C$</div>
<div class="tip"><b>Truco para elegir la sustitución en las preguntas del desafío:</b> algunas preguntas solo te piden <i>cuál</i> sustitución usar:<br>
• $\sqrt{9-x^2}$ → $x=3\sin\theta$<br>
• $\sqrt{x^2+16}$ → $x=4\tan\theta$<br>
• $\sqrt{x^2-25}$ → $x=5\sec\theta$</div>
<details class="try"><summary>✏️ Pruébalo tú: ¿qué sustitución usarías para $\sqrt{x^2-25}$?</summary>
Es de la forma $x^2-a^2$ con $a=5$: $x=5\sec\theta$.</details>`,

r`<h3>7. Resumen y errores comunes</h3>
<table>
<tr><th>Forma</th><th>$x=$</th><th>$dx=$</th><th>La raíz es</th></tr>
<tr><td>$\sqrt{a^2-x^2}$</td><td>$a\sin\theta$</td><td>$a\cos\theta\,d\theta$</td><td>$a\cos\theta$</td></tr>
<tr><td>$\sqrt{a^2+x^2}$</td><td>$a\tan\theta$</td><td>$a\sec^2\theta\,d\theta$</td><td>$a\sec\theta$</td></tr>
<tr><td>$\sqrt{x^2-a^2}$</td><td>$a\sec\theta$</td><td>$a\sec\theta\tan\theta\,d\theta$</td><td>$a\tan\theta$</td></tr>
</table>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Olvidar convertir también el $dx$.<br>
• Confundir $a$ con $a^2$ (en $\sqrt{9-x^2}$, $a=3$, no $9$).<br>
• No regresar a $x$ al final (el resultado debe estar en $x$, no en $\theta$).<br>
• Dibujar mal el triángulo: la hipotenusa siempre es el lado más largo.</div>
<div class="idea"><b>🎯 Antes de usar esta técnica:</b> revisa si una sustitución normal o una fórmula básica ya resuelve el problema. Por ejemplo, $\int\frac{x}{\sqrt{9-x^2}}dx$ se hace fácil con $u=9-x^2$.</div>`
  ]
},

/* =====================================================================
   LIBRO 6 · FRACCIONES PARCIALES
   ===================================================================== */
{
  id: 6, title: 'Integración por fracciones parciales', color: 0xd35400,
  pages: [
r`<h3>1. La idea: sumar fracciones... al revés</h3>
<p>Sabes sumar fracciones numéricas:</p>
<div class="formula">$$\frac12+\frac13=\frac36+\frac26=\frac56$$</div>
<p>Las <b>fracciones parciales</b> hacen el camino contrario: parten una fracción complicada en fracciones <b>sencillas</b>. Con letras pasa igual:</p>
<div class="formula">$$\frac1{x-1}-\frac1{x+1}=\frac{(x+1)-(x-1)}{(x-1)(x+1)}=\frac{2}{x^2-1}$$</div>
<p>Entonces $\frac{2}{x^2-1}$ se puede "des-sumar" como $\frac{1}{x-1}-\frac{1}{x+1}$.</p>
<div class="why"><b>❓ ¿Por qué nos conviene?</b> Porque <b>no sabemos integrar</b> $\frac{2}{x^2-1}$ directamente, pero <b>sí sabemos integrar</b> las partes sencillas:<br>
$$\int\frac{1}{x-a}\,dx=\ln|x-a|+C$$</div>
<div class="idea"><b>🧠 Imagínalo así:</b> un rompecabezas armado es difícil de mover; si lo separas en piezas, cada pieza es fácil. Luego pones las piezas de vuelta, ya resueltas.</div>`,

r`<h3>2. Paso 0: revisar el tamaño (grados)</h3>
<p>Esta técnica solo funciona si el <b>grado del numerador es menor</b> que el del denominador. (Grado = el exponente más grande de $x$.)</p>
<p>Si el de arriba es igual o mayor, primero hacemos una <b>división larga</b> de polinomios.</p>
<div class="ex"><b>Ejemplo:</b> $\displaystyle\int\frac{x^2}{x+1}\,dx$<br>
Arriba hay $x^2$ (grado 2) y abajo $x+1$ (grado 1): ¡arriba es mayor!<br>
Dividimos $x^2\div(x+1)$: sale $x-1$ y sobra $1$.<br>
Comprobación: $(x-1)(x+1)+1=x^2-1+1=x^2$ ✔<br>
Así: $\dfrac{x^2}{x+1}=x-1+\dfrac1{x+1}$.<br>
<b>Integrando:</b> $\dfrac{x^2}2-x+\ln|x+1|+C$</div>
<div class="tip">Es igual que convertir $\frac{7}{2}$ en "$3$ y sobra $\frac12$" ($3+\frac12$).</div>`,

r`<h3>3. Pasos 1 y 2: factorizar y plantear</h3>
<div class="steps"><b>📋 Paso 1:</b> factoriza el denominador (rómpelo en multiplicaciones).<br>
Por ejemplo, $x^2-1=(x-1)(x+1)$ y $x^2+3x+2=(x+1)(x+2)$.</div>
<p><b>Paso 2:</b> plantea una fracción simple <b>por cada factor</b>, con una letra desconocida arriba.</p>
<table>
<tr><th>Factor del denominador</th><th>Qué se plantea</th></tr>
<tr><td>Lineal distinto: $(x-a)$</td><td>$\dfrac{A}{x-a}$</td></tr>
<tr><td>Lineal repetido: $(x-a)^2$</td><td>$\dfrac{A}{x-a}+\dfrac{B}{(x-a)^2}$</td></tr>
<tr><td>Cuadrático sin raíces reales: $x^2+1$</td><td>$\dfrac{Ax+B}{x^2+1}$</td></tr>
</table>
<div class="why"><b>❓ ¿Por qué un factor repetido pide dos fracciones?</b> Porque al sumar $\frac{A}{x}+\frac{B}{x^2}$ el denominador común es $x^2$. Si solo pusieras $\frac{A}{x^2}$ te faltaría "flexibilidad" para igualar todos los casos. Hay que incluir <b>todas las potencias</b> hasta la repetida.</div>
<div class="ex"><b>Ejemplos de planteo:</b><br>
$\dfrac{3x+5}{(x+1)(x+2)}=\dfrac{A}{x+1}+\dfrac{B}{x+2}$<br><br>
$\dfrac{1}{x^2(x+1)}=\dfrac Ax+\dfrac B{x^2}+\dfrac C{x+1}$</div>`,

r`<h3>4. Paso 3: encontrar $A$, $B$, ...</h3>
<p>Hay que descubrir cuánto valen las letras. Se hace en 2 pasos:</p>
<div class="steps"><ol>
<li><b>Multiplica toda la igualdad</b> por el denominador común (así desaparecen las fracciones).</li>
<li>Da valores a $x$ <b>que anulen factores</b> (las raíces), y se van despejando solas.</li>
</ol></div>
<div class="ex"><b>Ejemplo completo:</b> $\displaystyle\int\frac{3x+5}{(x+1)(x+2)}\,dx$<br><br>
<b>Planteo:</b> $\dfrac{3x+5}{(x+1)(x+2)}=\dfrac{A}{x+1}+\dfrac{B}{x+2}$<br><br>
<b>Multiplicar por $(x+1)(x+2)$:</b><br>
$$3x+5=A(x+2)+B(x+1)$$
<b>Dar a $x$ la raíz $-1$</b> (así $x+1=0$ y desaparece $B$):<br>
$3(-1)+5=A(-1+2)\Rightarrow 2=A$<br><br>
<b>Dar a $x$ la raíz $-2$</b> (así desaparece $A$):<br>
$3(-2)+5=B(-2+1)\Rightarrow -1=-B\Rightarrow B=1$<br><br>
<b>Integrar:</b><br>
$$\int\left(\frac2{x+1}+\frac1{x+2}\right)dx=2\ln|x+1|+\ln|x+2|+C$$</div>
<div class="tip"><b>✔ Comprobación:</b> $\frac2{x+1}+\frac1{x+2}=\frac{2(x+2)+(x+1)}{(x+1)(x+2)}=\frac{3x+5}{(x+1)(x+2)}$ ✔</div>`,

r`<h3>5. Más ejemplos con factores distintos</h3>
<div class="ex"><b>Ejemplo 1:</b> $\displaystyle\int\frac{dx}{x^2-1}$<br>
Factorizar: $x^2-1=(x-1)(x+1)$. Planteo: $\frac{1}{(x-1)(x+1)}=\frac{A}{x-1}+\frac{B}{x+1}$.<br>
$1=A(x+1)+B(x-1)$<br>
$x=1$: $1=2A\Rightarrow A=\frac12$<br>
$x=-1$: $1=-2B\Rightarrow B=-\frac12$<br>
$\displaystyle\int\left(\frac{1/2}{x-1}-\frac{1/2}{x+1}\right)dx=\frac12\ln|x-1|-\frac12\ln|x+1|=\frac12\ln\left|\frac{x-1}{x+1}\right|+C$</div>
<div class="ex"><b>Ejemplo 2:</b> $\displaystyle\int\frac{3}{x(x+3)}\,dx$<br>
$3=A(x+3)+Bx$<br>
$x=0$: $3=3A\Rightarrow A=1$.<br>
$x=-3$: $3=-3B\Rightarrow B=-1$.<br>
$\displaystyle\int\left(\frac1x-\frac1{x+3}\right)dx=\ln|x|-\ln|x+3|=\ln\left|\dfrac{x}{x+3}\right|+C$</div>
<div class="idea"><b>🧠 Recuerda:</b> $\ln a-\ln b=\ln\frac ab$. Es solo una forma más corta de escribir el resultado.</div>
<details class="try"><summary>✏️ Pruébalo tú: en $\frac{5x-1}{(x-1)(x+2)}=\frac{A}{x-1}+\frac{B}{x+2}$, ¿cuánto vale $A$?</summary>
$5x-1=A(x+2)+B(x-1)$. Con $x=1$: $4=3A$, así que $A=\frac43$.</details>`,

r`<h3>6. Factor repetido y factor cuadrático</h3>
<div class="ex"><b>Factor repetido:</b> $\displaystyle\int\frac{dx}{x^2(x+1)}$<br>
Planteo: $\frac1{x^2(x+1)}=\frac Ax+\frac B{x^2}+\frac C{x+1}$.<br>
Multiplicamos: $1=A\,x(x+1)+B(x+1)+C\,x^2$.<br>
• $x=0$: $1=B$.<br>
• $x=-1$: $1=C$.<br>
• Para $A$ comparamos los términos con $x^2$: a la izquierda hay $0$, a la derecha $A+C$. Entonces $A+C=0\Rightarrow A=-1$.<br>
$$\int\left(-\frac1x+\frac1{x^2}+\frac1{x+1}\right)dx=-\ln|x|-\frac1x+\ln|x+1|+C$$</div>
<div class="ex"><b>Factor cuadrático:</b> $\displaystyle\int\frac{dx}{x(x^2+1)}$<br>
Planteo: $\frac1{x(x^2+1)}=\frac Ax+\frac{Bx+C}{x^2+1}$, es decir $1=A(x^2+1)+(Bx+C)x$.<br>
• $x=0$: $A=1$. • Término en $x^2$: $A+B=0\Rightarrow B=-1$. • Término en $x$: $C=0$.<br>
$\displaystyle\int\left(\frac1x-\frac{x}{x^2+1}\right)dx=\ln|x|-\frac12\ln(x^2+1)+C$<br>
(la segunda se hace con sustitución $u=x^2+1$.)</div>
<div class="why"><b>❓ ¿Cuándo da arctan?</b> Si el numerador de $\frac{Ax+B}{x^2+1}$ tiene un número $B$ sin $x$, esa parte da $B\arctan x$.</div>`,

r`<h3>7. Resumen y errores comunes</h3>
<div class="steps"><b>📋 Receta completa</b>
<ol>
<li>¿Grado de arriba $\ge$ grado de abajo? → divide primero.</li>
<li>Factoriza el denominador.</li>
<li>Plantea una fracción por cada factor ($A$, $B$, ...).</li>
<li>Multiplica por el denominador común y da valores a $x$ (o compara coeficientes).</li>
<li>Integra cada fracción simple.</li>
<li>(Opcional) Comprueba sumando de nuevo.</li>
</ol></div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Saltarse la división larga cuando hace falta.<br>
• No factorizar completamente el denominador.<br>
• Olvidar los términos $\frac B{x^2}$ cuando hay factor repetido.<br>
• Perder signos al despejar ($x=-2$ puede dar $-B$).<br>
• Olvidar el valor absoluto en $\ln|\cdot|$.</div>
<div class="idea"><b>🎯 Para el desafío:</b> las preguntas suelen pedir (a) la forma del planteo, (b) el valor de una letra, o (c) la integral completa. Si la pregunta pide la forma, solo mira los factores del denominador.</div>`
  ]
},

/* =====================================================================
   LIBRO 7 · TEOREMA FUNDAMENTAL
   ===================================================================== */
{
  id: 7, title: 'Teorema fundamental del cálculo e integral definida', color: 0x16a085,
  pages: [
r`<h3>1. La integral definida: área con signo</h3>
<p>La integral definida $\displaystyle\int_a^b f(x)\,dx$ es el resultado de la suma de infinitos rectángulos (libro 1). Da un <b>número</b>: el <b>área neta</b> entre la curva y el eje $x$, desde $x=a$ hasta $x=b$.</p>
<p>"Neta" significa que cuenta con signo:</p>
<ul>
<li>Si la curva está <b>arriba</b> del eje $x$ → el área cuenta <b>positivo</b>.</li>
<li>Si está <b>abajo</b> del eje → cuenta <b>negativo</b>.</li>
</ul>
<div class="idea"><b>🧠 Imagínalo así:</b> en una cuenta bancaria, los depósitos suman (+) y los retiros restan (−). La integral es el <b>saldo final</b>: puede dar $0$ si lo que entra es igual a lo que sale.</div>
<div class="idea"><b>🚗 Con un coche:</b> si $f(x)$ es la <b>velocidad</b>, la integral es <b>cuánto cambió la posición</b>. Si vas hacia adelante (+) y luego regresas (−), puedes terminar donde empezaste (integral $=0$) aunque hayas recorrido mucho.</div>`,

r`<h3>2. Propiedades útiles (y por qué son lógicas)</h3>
<table>
<tr><th>Propiedad</th><th>Explicación sencilla</th></tr>
<tr><td>$\int_a^a f\,dx=0$</td><td>Un intervalo sin ancho no tiene área.</td></tr>
<tr><td>$\int_a^b f\,dx=-\int_b^a f\,dx$</td><td>Si recorres al revés, cambia el signo (como ir de regreso).</td></tr>
<tr><td>$\int_a^c f=\int_a^b f+\int_b^c f$</td><td>Puedes partir el camino en dos tramos y sumar.</td></tr>
<tr><td>$\int_a^b k\,f\,dx=k\int_a^b f\,dx$</td><td>Un número se puede sacar de la integral.</td></tr>
<tr><td>$\int_a^b (f+g)=\int_a^b f+\int_a^b g$</td><td>La integral de una suma es la suma de integrales.</td></tr>
</table>
<h4>Funciones pares e impares</h4>
<p>Si el intervalo es simétrico (de $-a$ hasta $a$):</p>
<ul>
<li><b>Función impar</b> (como $x^3$ o $\sin x$; su gráfica es "simétrica al revés"): $\int_{-a}^af=0$. La parte de la izquierda cancela exactamente a la de la derecha.</li>
<li><b>Función par</b> (como $x^2$ o $\cos x$; simétrica como un espejo): $\int_{-a}^af=2\int_0^af$.</li>
</ul>
<details class="try"><summary>✏️ Pruébalo tú: $\int_{-1}^{1}x^3\,dx$</summary>
$x^3$ es impar y el intervalo es simétrico, así que la respuesta es $0$.</details>`,

r`<h3>3. El Teorema Fundamental (parte 2): el gran atajo</h3>
<p>Calcular una integral definida con el límite de infinitos rectángulos es agotador. ¡Pero existe un atajo! Se llama <b>Regla de Barrow</b>:</p>
<div class="formula">$$\int_a^b f(x)\,dx=F(b)-F(a)$$</div>
<p>donde $F$ es <b>cualquier antiderivada</b> de $f$ (libro 2).</p>
<div class="why"><b>❓ ¿Por qué funciona?</b> Piensa en el coche: la velocidad es $f$ y la posición es $F$ (porque derivar la posición da la velocidad). ¿Cuánto avanzó entre las horas $a$ y $b$? Mirando la posición: <b>posición final − posición inicial</b> $=F(b)-F(a)$. ¡No importa lo que pasó en medio! Y eso es justo el área bajo la gráfica de velocidad.</div>
<div class="steps"><b>📋 Receta en 3 pasos</b>
<ol>
<li>Encuentra una antiderivada $F(x)$ (sin $+C$).</li>
<li>Evalúa en el límite superior: $F(b)$. Y en el inferior: $F(a)$.</li>
<li>Resta: $F(b)-F(a)$.</li>
</ol></div>
<div class="why"><b>❓ ¿Por qué no hace falta $+C$?</b> Porque se cancela: $(F(b)+C)-(F(a)+C)=F(b)-F(a)$.</div>
<p>Notación cómoda: $\;\big[F(x)\big]_a^b=F(b)-F(a)$.</p>`,

r`<h3>4. Ejemplos resueltos paso a paso</h3>
<div class="ex"><b>Ejemplo 1:</b> $\displaystyle\int_1^3 2x\,dx$<br>
Antiderivada: $F(x)=x^2$.<br>
$F(3)=9$ y $F(1)=1$. Resta: $9-1=\mathbf{8}$.</div>
<div class="ex"><b>Ejemplo 2:</b> $\displaystyle\int_0^2(3x^2+1)\,dx$<br>
Antiderivada: $F(x)=x^3+x$.<br>
$F(2)=8+2=10$ y $F(0)=0$. Resultado: $\mathbf{10}$.</div>
<div class="ex"><b>Ejemplo 3:</b> $\displaystyle\int_0^\pi\sin x\,dx$<br>
Antiderivada: $F(x)=-\cos x$.<br>
$F(\pi)=-\cos\pi=-(-1)=1$ y $F(0)=-\cos0=-1$.<br>
Resta: $1-(-1)=\mathbf{2}$.</div>
<div class="ex"><b>Ejemplo 4 (con raíz):</b> $\displaystyle\int_1^4\sqrt x\,dx$<br>
$F(x)=\frac23x^{3/2}$. $F(4)=\frac23\cdot8=\frac{16}{3}$ y $F(1)=\frac23$.<br>
Resta: $\frac{16}{3}-\frac23=\frac{14}{3}$.</div>
<div class="ex"><b>Ejemplo 5 (el área "neta"):</b> $\displaystyle\int_0^{2\pi}\sin x\,dx=[-\cos x]_0^{2\pi}=-1-(-1)=0$<br>
La parte de arriba (área $2$) y la de abajo (área $-2$) se cancelan. El resultado $0$ no significa que no haya área, ¡sino que se compensa!</div>
<div class="warn2"><b>⚠️ Cuidado con los signos:</b> $F(a)$ puede ser negativo, y se resta. Usa paréntesis: $F(b)-(F(a))$.</div>`,

r`<h3>5. El Teorema Fundamental (parte 1): derivar una integral</h3>
<p>Imagina que llenas una piscina con una manguera. $f(t)$ es la rapidez con que sale el agua en el instante $t$, y</p>
<div class="formula">$$G(x)=\int_a^x f(t)\,dt$$</div>
<p>es <b>cuánta agua hay acumulada</b> hasta el instante $x$.</p>
<div class="why"><b>❓ ¿Con qué rapidez crece el agua acumulada?</b> ¡Justo con la rapidez con que sale de la manguera en ese momento! Es decir, la derivada de lo acumulado es la función que se acumula:</div>
<div class="formula">$$\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$$</div>
<p>Es decir, <b>derivar e integrar se cancelan</b>.</p>
<div class="ex"><b>Ejemplo:</b> $\dfrac{d}{dx}\displaystyle\int_0^x\sin(t^2)\,dt=\sin(x^2)$<br>
Basta con cambiar la $t$ por $x$ en lo que está dentro; no hace falta integrar.</div>
<div class="tip"><b>Nota:</b> no importa cuánto vale el límite inferior (mientras sea un número fijo). Se pierde al derivar.</div>`,

r`<h3>6. Derivar integrales con límites especiales</h3>
<h4>Caso A: el límite de arriba es una función de $x$</h4>
<p>Usamos la <b>regla de la cadena</b>: sustituimos el límite en $f$ y <b>multiplicamos por su derivada</b>.</p>
<div class="formula">$$\frac{d}{dx}\int_a^{g(x)}f(t)\,dt=f\big(g(x)\big)\cdot g'(x)$$</div>
<div class="ex"><b>Ejemplo:</b> $\dfrac{d}{dx}\displaystyle\int_0^{x^2}\sin(t^2)\,dt$<br>
Sustituimos $t=x^2$: $\sin\big((x^2)^2\big)=\sin(x^4)$.<br>
Multiplicamos por la derivada del límite: $(x^2)'=2x$.<br>
<b>Resultado:</b> $2x\sin(x^4)$</div>
<h4>Caso B: la variable está en el límite de abajo</h4>
<p>Primero <b>invertimos los límites</b> (cambia el signo) y volvemos al caso normal.</p>
<div class="ex"><b>Ejemplo:</b> $\dfrac{d}{dx}\displaystyle\int_x^4t^3\,dt=\dfrac{d}{dx}\left(-\int_4^xt^3\,dt\right)=-x^3$</div>
<div class="ex"><b>Otro ejemplo:</b> $\dfrac{d}{dx}\displaystyle\int_1^{x^3}e^t\,dt=e^{x^3}\cdot3x^2$</div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Olvidar multiplicar por la derivada del límite ($g'(x)$).<br>
• Olvidar el signo menos cuando $x$ está abajo.<br>
• Usar la parte 2 (restar) cuando solo se pide derivar: ¡no hace falta integrar!</div>`,

r`<h3>7. Resumen</h3>
<table>
<tr><th>Quiero...</th><th>Uso...</th></tr>
<tr><td>Calcular $\int_a^b f\,dx$</td><td>$F(b)-F(a)$ (parte 2)</td></tr>
<tr><td>Derivar $\int_a^x f(t)dt$</td><td>$f(x)$ (parte 1)</td></tr>
<tr><td>Derivar con límite $g(x)$ arriba</td><td>$f(g(x))\,g'(x)$</td></tr>
<tr><td>Integral simétrica de función impar</td><td>$0$</td></tr>
</table>
<div class="idea"><b>🎯 La conexión que une todo el curso:</b> la <b>derivada</b> y la <b>integral</b> son operaciones inversas. Por eso las antiderivadas del libro 2 sirven para calcular áreas.</div>
<div class="steps"><b>📋 Antes de entregar tu respuesta</b>
<ol>
<li>¿Evaluaste en el límite de arriba <b>y</b> en el de abajo?</li>
<li>¿Restaste en el orden correcto: arriba − abajo?</li>
<li>¿Revisaste los signos negativos?</li>
</ol></div>
<details class="try"><summary>✏️ Pruébalo tú: $\int_1^3 2x\,dx$</summary>$[x^2]_1^3=9-1=8$.</details>`
  ]
},

/* =====================================================================
   LIBRO 8 · ÁREA BAJO LA CURVA
   ===================================================================== */
{
  id: 8, title: 'Área bajo la curva', color: 0xc2185b,
  pages: [
r`<h3>1. Área bajo una curva</h3>
<p>Ahora aplicamos todo lo aprendido. Si $f(x)\ge0$ (la curva está arriba del eje $x$), el <b>área</b> entre la curva y el eje, de $x=a$ a $x=b$, es:</p>
<div class="formula">$$A=\int_a^b f(x)\,dx$$</div>
<div class="ex"><b>Ejemplo:</b> área bajo $y=x^2$ de $x=0$ a $x=3$.<br>
Antiderivada: $F(x)=\frac{x^3}{3}$.<br>
$F(3)=\frac{27}{3}=9$ y $F(0)=0$.<br>
<b>Área = 9</b> unidades cuadradas.</div>
<div class="idea"><b>🧠 ¿Cómo sé si está bien? Compruébalo con una figura que conozcas:</b><br>
$\int_0^4x\,dx$ debería ser el área de un triángulo de base $4$ y altura $4$: $\frac12\cdot4\cdot4=8$.<br>
Con la integral: $\left[\frac{x^2}{2}\right]_0^4=\frac{16}{2}=8$ ✔. ¡Coincide!</div>
<div class="ex"><b>Otro ejemplo:</b> área bajo $y=\dfrac1x$ de $1$ a $e$.<br>
$F(x)=\ln x$. $F(e)-F(1)=1-0=1$.</div>`,

r`<h3>2. ¿Y si la curva cruza el eje $x$?</h3>
<p>Aquí hay una trampa. La integral cuenta con signo, así que las partes de abajo <b>restan</b>. Pero un <b>área</b> real nunca es negativa.</p>
<div class="why"><b>❓ ¿Qué hacer?</b> Partimos la integral en tramos donde $f$ no cambie de signo, y a los tramos negativos les cambiamos el signo (valor absoluto).</div>
<div class="steps"><b>📋 Receta</b>
<ol>
<li>Encuentra dónde $f(x)=0$ (los puntos donde cruza el eje) dentro de $[a,b]$.</li>
<li>Parte el intervalo en esos puntos.</li>
<li>Integra cada tramo por separado.</li>
<li>Pon cada resultado en <b>positivo</b> y súmalos.</li>
</ol></div>
<div class="ex"><b>Ejemplo:</b> área entre $y=x^2-4$ y el eje $x$, de $x=0$ a $x=3$.<br>
• Cruza el eje cuando $x^2-4=0\Rightarrow x=2$.<br>
• Tramo $[0,2]$: $\int_0^2(x^2-4)\,dx=\left[\frac{x^3}{3}-4x\right]_0^2=\frac83-8=-\frac{16}{3}$ → área $\frac{16}{3}$.<br>
• Tramo $[2,3]$: $\left[\frac{x^3}{3}-4x\right]_2^3=(9-12)-\left(\frac83-8\right)=-3+\frac{16}{3}=\frac73$ → área $\frac73$.<br>
<b>Área total:</b> $\frac{16}{3}+\frac73=\frac{23}{3}$.<br>
(Si hubieras hecho todo de una vez: $\int_0^3=9-12=-3$. ¡Muy distinto, porque se cancelaron partes!)</div>`,

r`<h3>3. Área entre dos curvas</h3>
<p>Para el área <b>entre</b> dos curvas, restamos: <b>la de arriba menos la de abajo</b>.</p>
<div class="formula">$$A=\int_a^b\big[f(x)-g(x)\big]\,dx\qquad(f\ge g)$$</div>
<div class="why"><b>❓ ¿Por qué se resta?</b> El área bajo la curva de arriba incluye la zona que queremos <i>más</i> la zona que está debajo de la curva de abajo. Restando las dos áreas, nos quedamos justo con la zona de en medio.</div>
<div class="steps"><b>📋 Receta en 4 pasos</b>
<ol>
<li><b>Dibuja</b> (o imagina) las curvas y decide cuál va arriba.</li>
<li><b>Encuentra los puntos de corte</b>: igualas las funciones $f(x)=g(x)$ y resuelves. Esos serán $a$ y $b$.</li>
<li>Plantea la integral de (arriba − abajo).</li>
<li>Calcula con la Regla de Barrow.</li>
</ol></div>
<div class="tip">Si no sabes cuál va arriba: prueba un valor de $x$ entre los puntos de corte y mira cuál da el número más grande.</div>
<div class="warn2"><b>⚠️ Mucho cuidado:</b> el resultado debe salir positivo. Si te sale negativo, restaste al revés.</div>`,

r`<h3>4. Ejemplo 1: entre $y=x$ y $y=x^2$</h3>
<div class="ex"><b>Paso 1 – Puntos de corte:</b> igualamos: $x=x^2\Rightarrow x^2-x=0\Rightarrow x(x-1)=0$. Cortes en $x=0$ y $x=1$.<br><br>
<b>Paso 2 – ¿Cuál va arriba?</b> Probemos $x=0.5$: $f=0.5$ y $x^2=0.25$. Arriba está $y=x$.<br><br>
<b>Paso 3 – Integral:</b><br>
$$A=\int_0^1(x-x^2)\,dx$$
<b>Paso 4 – Antiderivada:</b> $F(x)=\frac{x^2}{2}-\frac{x^3}{3}$.<br><br>
<b>Paso 5 – Evaluar:</b><br>
$F(1)=\frac12-\frac13=\frac16$ y $F(0)=0$.<br>
<b>Área = $\dfrac16$</b></div>
<div class="idea"><b>🔎 ¿Tiene sentido?</b> La zona entre ambas curvas es muy delgada (cabe en un cuadrado de área $1$), así que $\frac16\approx0.17$ es razonable.</div>
<details class="try"><summary>✏️ Pruébalo tú: área de la gráfica $y=\frac1x$ entre $x=1$ y $x=e$</summary>$[\ln x]_1^e=1-0=1$.</details>`,

r`<h3>5. Ejemplo 2: entre $y=x+2$ y $y=x^2$</h3>
<div class="ex"><b>Paso 1 – Cortes:</b> $x^2=x+2\Rightarrow x^2-x-2=0\Rightarrow(x-2)(x+1)=0$. Cortes en $x=-1$ y $x=2$.<br><br>
<b>Paso 2 – ¿Cuál arriba?</b> Con $x=0$: $x+2=2$ y $x^2=0$. Arriba: la recta $y=x+2$.<br><br>
<b>Paso 3 – Integral:</b><br>
$$A=\int_{-1}^{2}\big[(x+2)-x^2\big]\,dx$$
<b>Paso 4 – Antiderivada:</b> $F(x)=\frac{x^2}{2}+2x-\frac{x^3}{3}$.<br><br>
<b>Paso 5 – Evaluar:</b><br>
$F(2)=2+4-\frac83=\frac{10}{3}$<br>
$F(-1)=\frac12-2+\frac13=-\frac76$<br>
$A=\frac{10}{3}-\left(-\frac76\right)=\frac{20}{6}+\frac76=\frac{27}{6}=\dfrac92$</div>
<div class="warn2"><b>⚠️ Trampa del signo:</b> al restar $F(2)-F(-1)$, como $F(-1)$ es negativo, se convierte en una <b>suma</b>.</div>`,

r`<h3>6. Ejemplo 3: parábola y eje $x$; y curvas que se cruzan</h3>
<div class="ex"><b>Área entre $y=4-x^2$ y el eje $x$:</b><br>
Cortes: $4-x^2=0\Rightarrow x=\pm2$. La parábola está arriba del eje entre $-2$ y $2$.<br>
$$A=\int_{-2}^{2}(4-x^2)\,dx=\left[4x-\frac{x^3}{3}\right]_{-2}^{2}$$
$F(2)=8-\frac83=\frac{16}{3}$ y $F(-2)=-8+\frac83=-\frac{16}{3}$.<br>
$A=\frac{16}{3}-\left(-\frac{16}{3}\right)=\dfrac{32}{3}$</div>
<div class="tip"><b>Atajo:</b> la función es <b>par</b> (simétrica), así que $A=2\int_0^2(4-x^2)\,dx=2\cdot\frac{16}{3}=\frac{32}{3}$. ¡Misma respuesta con menos cuentas!</div>
<div class="ex"><b>Curvas que se cruzan en medio:</b> $y=x$ y $y=x^3$ entre $x=-1$ y $x=1$.<br>
Se cortan en $x=-1,\,0,\,1$. Entre $-1$ y $0$ está arriba $x^3$; entre $0$ y $1$ está arriba $x$. Cada tramo se hace por separado.<br>
Por simetría: $A=2\int_0^1(x-x^3)\,dx=2\left(\frac12-\frac14\right)=\dfrac12$.</div>
<div class="idea"><b>🎯 Idea clave:</b> si las curvas se cruzan dentro del intervalo, <b>el cruce es un punto de corte más</b> y hay que partir la integral ahí.</div>`,

r`<h3>7. Resumen final del curso</h3>
<table>
<tr><th>Situación</th><th>Fórmula</th></tr>
<tr><td>Área bajo $f\ge0$</td><td>$\int_a^bf\,dx$</td></tr>
<tr><td>$f$ cambia de signo</td><td>Partir en los ceros y sumar valores absolutos</td></tr>
<tr><td>Entre dos curvas</td><td>$\int_a^b(\text{arriba}-\text{abajo})\,dx$</td></tr>
</table>
<div class="steps"><b>📋 Lista de comprobación</b>
<ol>
<li>¿Encontraste los puntos de corte correctos?</li>
<li>¿Identificaste cuál curva va arriba?</li>
<li>¿La respuesta salió <b>positiva</b>?</li>
<li>¿Se parece al tamaño esperado (compara con un rectángulo)?</li>
</ol></div>
<div class="warn2"><b>⚠️ Errores comunes</b><br>
• Restar al revés (abajo − arriba) y dar un área negativa.<br>
• Olvidar partir la integral cuando hay un cruce.<br>
• Confundir $F(a)$ con $F(b)$ en la resta.<br>
• Cometer errores de signos con números negativos.</div>
<div class="idea"><b>🌅 ¡Ya lo sabes todo!</b> Has recorrido el camino completo: sumas de Riemann → antiderivadas → técnicas de integración → Teorema Fundamental → áreas. Ahora respira hondo... y sal de esa pesadilla.</div>
<details class="try"><summary>✏️ Pruébalo tú: área entre $y=4-x^2$ y el eje $x$</summary>$\frac{32}{3}$ (cortes en $\pm2$).</details>`
  ]
}
];
