# Cinematic Look Builder (CLB)

Herramienta interactiva para directores de fotografía, cineastas y creadores de IA:
traduce un paquete de cámara real (cuerpo, óptica, apertura, perfil Log o emulsión de
película) a un **JSON técnico** y a un **prompt semántico listo para LLM**.

Todo el motor vive dentro del propio HTML: no hay build, no hay dependencias locales de
JS. Solo tres CDNs (Tailwind, Lucide, Google Fonts).

## Estructura

```
index.html                     CLB en inglés  ← hyprframe_v2:builder.html
es/index.html                  CLB en español ← hyprframe_v2:es/builder.html
cookies.js                     widget de consentimiento (LSSI/RGPD), sin dependencias
cookie-policy.html             política de cookies (EN)
es/cookie-policy.html          política de cookies (ES)
styles.css                     hoja del sitio: la usan solo las dos páginas legales
smooth-scroll.js               inercia de scroll: la cargan solo las páginas legales
assets/favicons/               iconos + site.webmanifest
assets/images/                 logo.png y anagrama (los pintan las páginas legales)
```

Idioma: se entra por `/` (EN) o `/es/` (ES). Cada página lleva su propio generador de
prompts —no son la misma traducción—, así que hay que mantener las dos a mano.

## Procedencia

Copiada de [`iabarcelona2025/hyprframe_v2`](https://github.com/iabarcelona2025/hyprframe_v2)
en `09aa0dd` (02/12/2026), donde la app era `builder.html` y vivía dentro del sitio de
HYPRFRAME. Al independizarla se aplicaron estos cambios —el único contenido alterado son
estas rutas, nada de la lógica:

| hyprframe_v2 | aquí | por qué |
| --- | --- | --- |
| `builder.html` | `index.html` | la app es la raíz del repo |
| `es/builder.html` | `es/index.html` | ídem, versión ES |
| `href="/assets/favicons/…"` | `href="assets/favicons/…"` (y `../` en `/es/`) | una ruta absoluta deja de resolver bajo una subruta (GitHub Pages `/cinematiclookbuilder/`) |
| `src="cookies.js"` en `/es/` | `src="../cookies.js"` | antes funcionaba por el symlink `es/cookies.js → ../cookies.js`; aquí no hay symlinks |
| `href="index.html#clb"` («Return to web») | `href="https://hyprframe.com/#clb"` | aquí `index.html` **es** el propio builder: ese enlace se apuntaría a sí mismo |
| iconos de `site.webmanifest` | relativos | misma razón que `/assets/…` |

Sin copiar, por no pertenecer a la app: la portada de HYPRFRAME y su sección `#clb`,
`test-clb-gallery.js` (prueba esa portada), `server.py`, `404.*`, `legacy.*`, `generated.*`,
`project-*.html`, `script.js`, `statement-liquid.js` y los vídeos/fotos del portafolio.

Dos enlaces de las páginas legales siguen diciendo «Volver a hyprframe.com» / «Back to
hyprframe.com» aunque ahora apuntan a `index.html` de este repo (la app). Es un detalle de
texto, no de funcionamiento.

## Servir en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/        (CLB en inglés)
#      http://localhost:8000/es/      (CLB en español)
```

La app no necesita servidor propio: es estática. Vale cualquier hosting estático o
GitHub Pages, también bajo subruta, porque las rutas de assets son relativas.
