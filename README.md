# El Último Despertar

Juego web de terror psicológico para aprender cálculo integral. HTML + CSS + JavaScript puro; usa por CDN **Three.js** (3D) y **KaTeX** (fórmulas). No hay nada que descargar ni compilar.

## Jugar en local
Los módulos ES requieren servidor HTTP (no abrir con doble clic):

```
cd ultimo-despertar
python -m http.server 8000
```
y abrir http://localhost:8000

## Publicar en GitHub Pages
1. Sube esta carpeta a un repositorio (o su contenido a la raíz).
2. Settings → Pages → Deploy from a branch → `main` / root (o la carpeta que contenga `index.html`).
3. Abre la URL que te da GitHub.

## Estructura
- `index.html`, `css/style.css`
- `js/main.js`: bucle principal, post-procesado WebGL (bloom + grano + aberración cromática) y progresión de 8 escalones
- `js/textures.js`: generación procedural de texturas PBR (madera, papel tapiz, piedra, piel, pósters)
- `js/room.js`: escena 3D de la habitación, libros interactivos y personaje del niño
- `js/nightmare.js`: escena 3D de la pesadilla, la criatura, ángeles, demonios y partículas
- `js/books.js`: contenido de los 8 libros
- `js/questions.js`: banco de preguntas (la primera opción es la correcta; se barajan)
- `js/audio.js`: sonido procedural (WebAudio) y voz (SpeechSynthesis)

Para añadir preguntas, agrega entradas a `QUESTIONS` en `js/questions.js`.
