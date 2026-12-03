# Cinematic Look Builder (CLB)

Herramienta interactiva para directores de fotografía, cineastas y creadores de IA:
traduce un paquete de cámara real (cuerpo, óptica, apertura, perfil Log o emulsión de
película) a un **JSON técnico** y a un **prompt semántico listo para LLM**.

**En línea:** <https://clb.hyprframe.com/> · <https://clb.hyprframe.com/es/>

Todo el motor vive dentro del propio HTML: no hay build, no hay dependencias locales de
JS. Solo tres CDNs (Tailwind, Lucide, Google Fonts).

## Estructura

```
CNAME                          dominio de GitHub Pages (clb.hyprframe.com)
index.html                     CLB en inglés  ← hyprframe_v2:builder.html
es/index.html                  CLB en español ← hyprframe_v2:es/builder.html
cookies.js                     widget de consentimiento (LSSI/RGPD), sin dependencias
cookie-policy.html             política de cookies (EN)
es/cookie-policy.html          política de cookies (ES)
styles.css                     hoja del sitio: la usan solo las dos páginas legales
smooth-scroll.js               inercia de scroll: la cargan solo las páginas legales
assets/favicons/               iconos + site.webmanifest
assets/images/                 logo.png y anagrama (los pintan las páginas legales)
patches/                       parches pendientes de aplicar en hyprframe_v2 (ver ahí)
```

Idioma: se entra por `/` (EN) o `/es/` (ES). Cada página lleva su propio generador de
prompts —no son la misma traducción—, así que hay que mantener las dos a mano.

## Publicación

`clb.hyprframe.com` es un **CNAME de Cloudflare sin proxy** (resuelve directo a las IPs
de GitHub Pages, `185.199.108-111.153`) y el dominio lo fija este repo con su fichero
`CNAME`, igual que `hyprframe_v2` hace con `hyprframe.com`. La cadena es:

```
nube de Cloudflare (DNS only) → GitHub Pages (main / raíz) → este árbol
```

- El fichero `CNAME` manda: con el build `legacy`, GitHub lee el dominio de ese archivo
  en la rama publicada, así que **cambiar de dominio = editar `CNAME`** (y las canonicals,
  ver abajo).
- Al no pasar por el proxy de Cloudflare, el certificado TLS lo emite GitHub. No hay que
  tocar nada más en Cloudflare ni configurar SSL "Full".
- La misma app queda publicada también en
  `https://iabarcelona2025.github.io/cinematiclookbuilder/`; por eso las rutas de assets
  son relativas y no `/assets/...`.

## Procedencia

Copiada de [`iabarcelona2025/hyprframe_v2`](https://github.com/iabarcelona2025/hyprframe_v2)
en `09aa0dd` (02/12/2026), donde la app era `builder.html` y vivía dentro del sitio de
HYPRFRAME. Al independizarla se aplicaron estos cambios —es **todo** lo que se aparta del
original, nada de la lógica del generador:

| hyprframe_v2 | aquí | por qué |
| --- | --- | --- |
| `builder.html` | `index.html` | la app es la raíz del repo |
| `es/builder.html` | `es/index.html` | ídem, versión ES |
| `href="/assets/favicons/…"` | `href="assets/favicons/…"` (y `../` en `/es/`) | una ruta absoluta deja de resolver bajo una subruta |
| `src="cookies.js?v=5"` en `/es/` | `src="../cookies.js?v=5"` | antes funcionaba por el symlink `es/cookies.js → ../cookies.js`; aquí no hay symlinks |
| `href="index.html#clb"` («Return to web») | `href="https://hyprframe.com/#clb"` | aquí `index.html` **es** el propio builder: ese enlace se apuntaría a sí mismo |
| iconos de `site.webmanifest` | relativos | misma razón que `/assets/…` |
| `<link rel="canonical">` a `hyprframe.com/builder.html` | canonical propia en `clb.hyprframe.com` + par `hreflang` `en`/`es` | una canonical que apunta a otro sitio le dice a Google que nunca muestre esta copia |
| sin `meta description` en el builder EN | añadida | el builder ES ya la traía; aquí la app es la portada. **Único punto donde los dos HTML dejan de ser copias byte a byte del original** (además del `CNAME`), porque el `en`/`es` del destino de la portada se decidió aquí, no en HYPRFRAME |
| «Back to hyprframe.com» en las legales | «Back to the Cinematic Look Builder» | el enlace va al `index.html` de este repo |

Sin copiar, por no pertenecer a la app: la portada de HYPRFRAME y su sección `#clb`,
`test-clb-gallery.js` (prueba esa portada), `server.py`, `404.*`, `legacy.*`, `generated.*`,
`project-*.html`, `script.js`, `statement-liquid.js` y los vídeos/fotos del portafolio.

## Dos cosas que conviene decidir

1. **`noindex, follow`.** Heredado de HYPRFRAME, donde el builder era una herramienta sin
   valor de contenido dentro de una web que sí lo tenía. Con dominio propio probablemente
   quieras indexarla: es borrar esa línea en `index.html` y `es/index.html`.
2. **Las legales siguen hablando de `hyprframe.com` en su texto** («qué cookies utiliza
   hyprframe.com…») y el JSON que exporta el builder lleva `metadata.engine:
   "hyprframe.com"`. No los he reescrito: el primero es texto legal y el segundo cambia la
   salida del generador (y rompe la paridad byte a byte con el builder de HYPRFRAME).
   Además, esta web **no carga Google Analytics** —solo el widget de consentimiento—, así
   que la política copiada describe más de lo que este sitio hace.

## Servir en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/        (CLB en inglés)
#      http://localhost:8000/es/      (CLB en español)
```

La app no necesita servidor propio: es estática.
