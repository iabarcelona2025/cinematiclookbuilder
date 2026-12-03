# `patches/` — cambios que pertenecen a otro repositorio

Aquí se guardan parches generados desde este repo cuando el destino vive en
`iabarcelona2025/hyprframe_v2` y no se puede empujar directamente a él (el token de
la sesión de Arena tiene permisos de contenido solo sobre `cinematiclookbuilder`:
`git push` a `hyprframe_v2` responde `403 Permission … denied`).

## `hyprframe-v2-clb-cta.patch`

Mueve el botón **TEST NOW** de la sección `#clb` de la portada de HYPRFRAME a la app,
que ya tiene dominio propio:

| página | antes | después |
| --- | --- | --- |
| `index.html` | `builder.html` | `https://clb.hyprframe.com/` |
| `es/index.html` | `builder.html` | `https://clb.hyprframe.com/es/` |

Lleva además las dos comprobaciones que había que actualizar porque afirmaban
literalmente `href === "builder.html"` (`test-clb-gallery.js`, `test-redesign.js`) y
una nueva que fija la asimetría `en`/`es` del destino.

`builder.html` y `es/builder.html` **no se borran**: los siguen enlazando el menú de
`legacy.html` y las 11 fichas de proyecto en cada idioma (26 enlaces) más los
marcadores guardados.

### Aplicar

```bash
git clone https://github.com/iabarcelona2025/hyprframe_v2.git && cd hyprframe_v2
git checkout -b clb-cta-to-clb-domain origin/main
git am < ../cinematiclookbuilder/patches/hyprframe-v2-clb-cta.patch
node test-clb-gallery.js && node test-redesign.js   # y el resto de test-*.js
git push -u origin clb-cta-to-clb-domain
gh pr create --fill
```

### Estado

- Base del parche: `iabarcelona2025/hyprframe_v2` en `09aa0dd`. Verificado con
  `git apply --check` sobre un worktree limpio de ese commit: aplica sin conflictos.
- Suites del repo de destino: 22 de 23 en verde. `test-generated-viewport.js` falla
  **igual antes y después** (preexistente en `main`, ajeno a este cambio).
- El `From 3cad668…` de la cabecera es un commit local de esta sandbox: no existe en
  ningún remoto, así que `git am` lo recrea.

**Este fichero se borra** en cuanto se fusione la PR correspondiente en `hyprframe_v2`.
