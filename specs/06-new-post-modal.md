# SPEC 06 — Modal "Nueva publicación" desde el sidebar

> **Estado:** Implemented
> **Depende on:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar `references/pantallas/crear-publicacion.dc.html` como un modal client-side que abre desde el botón "Nueva publicación" del sidebar (en cualquier página del dashboard) y desde el composer del feed, con chips PARA (niños, multiselección) y TIPO (7 tipos), publicando el post en un store en memoria compartido visible arriba del feed.

## Contexto

El botón "Nueva publicación" del `Sidebar.tsx` es hoy un `<Link href="/posts/new">` a una ruta inexistente — la misma situación provisional que SPEC 02 dejó con `/kids/new` y SPEC 04/05 revirtieron a modales. Esta spec hace lo propio, con una diferencia estructural: el botón vive en el layout del dashboard, no en una página, así que el modal debe existir a **nivel de layout** para abrirse desde `/`, `/kids` o `/kids/[id]`. El composer "Compartí un momento…" del feed (que hoy también linkea al 404 de `/posts/new`) abre el mismo modal. Sin backend, el post publicado vive en un **store en memoria compartido** (contexto React a nivel de layout): sobrevive la navegación client-side y se pierde al recargar, volviendo el feed estático.

## Alcance

**Dentro:**

- `app/data/posts.ts`: `PostType` se extiende a los 7 tipos del mockup — `"meal" | "nap" | "activity" | "achievement" | "mood" | "photo" | "announcement"`. `POST_TYPE_LABELS` agrega COMIDA, SIESTA, ÁNIMO y FOTO. `POST_TYPE_STYLES` agrega colores de badge (texto/tinte) tomados de los chips TIPO del mockup: Comida `#9A7B1E`/`#F7E7A6`, Siesta `#7B5FC0`/`#E7DCF6`, Ánimo `#C56486`/`#F9D2DE`, Foto `#D9684A`/`#FBD8CC`; avatar `CHILD_AVATAR` para todos los tipos de niño. El tipo `Post` no cambia; los posts estáticos existentes tampoco.
- `app/_components/CreatePostModal.tsx` (`"use client"`) con props `{ open, kids, onClose, onPublish }`: backdrop `bg-ink/45` (clic-fuera cierra), tecla Escape cierra, tarjeta fiel a `crear-publicacion.dc.html` — fondo `bg-auth-bg` (#FBF4EC), borde `card-border` (#ECE0D0), radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, **max-width 580px**.
- Header con borde inferior `#ECE0D0` y trío (mismo patrón que `AddKidModal`): "Cancelar" (`#94887B`, peso 700, 15px) / "Nueva publicación" (Fredoka 600, 18px) / "Publicar" (`#D9583C`, peso 800, 15px).
- Labels 12px peso 800 tracking .7px `#94887B`: PARA, TIPO, DESCRIPCIÓN, FOTOS.
- **PARA**: chips de los 8 niños de Sala Soles (`kids` de `app/data/kids.ts`) con avatar circular 26px (colores e inicial del niño, Fredoka 600 13px) + "Toda la sala" (sin avatar). Multiselección de niños; "Toda la sala" es excluyente (elegirla deselecciona niños y viceversa). Activo: fondo/borde 1.5px `#3F362E`, texto blanco (avatar del niño sin cambio); inactivo: borde 1.5px `#ECE0D0`, fondo `#FFFDF9`, texto `#6E6359`. Al abrir: "Mateo" preseleccionado.
- **TIPO**: 7 chips (Comida, Siesta, Actividad, Logro, Ánimo, Foto, Anuncio) padding 8px 16px, radio 999px, peso 800 13.5px. Chip activo = colores exactos del mockup (Comida `#9A7B1E`/blanco, Siesta `#E7DCF6`/`#7B5FC0`, Actividad `#2E89A6`/blanco, Logro `#CFEBD8`/`#3E9B6C`, Ánimo `#F9D2DE`/`#C56486`, Foto `#FBD8CC`/`#D9684A`, Anuncio `#CCD8F4`/`#4E72C8`); inactivos = mismos colores al 55% de opacidad. Un solo tipo activo; al abrir: "Comida".
- **DESCRIPCIÓN**: textarea placeholder "Contá cómo le fue hoy…", min-height 120px, `resize: vertical`, borde 1.5px `input-border` (#EADFD0), radio 14px, fondo blanco, padding 14px 16px, 15px.
- **FOTOS**: decorativo y fiel al mockup — tile 96x96 `#F4ECE1` con ícono de imagen `#CBB89F` + tile punteado "Agregar" (borde dashed 1.5px `#DBCDBA`, ícono `+` coral, texto 12px). Sin subida real.
- "Publicar" deshabilitado (opacidad reducida, cursor no permitido) mientras la descripción con trim esté vacía; PARA y TIPO siempre son válidos (tienen preselección). Al publicar: construye un `Post`, llama `onPublish(post)`, cierra el modal. Al reabrir, el formulario vuelve al estado inicial (Mateo + Comida, descripción vacía).
- `app/_components/PostComposerProvider.tsx` (`"use client"`): contexto + provider con estado `{ composerOpen, createdPosts, idCounter }` y hook `usePostComposer()` que expone `{ openComposer, closeComposer, publishPost, createdPosts }`; el provider renderiza internamente `<CreatePostModal>` y `{children}`.
- `app/(dashboard)/layout.tsx`: sigue siendo server component; importa `kids` y envuelve el markup actual en `<PostComposerProvider kids={kids}>` pasando `{children}` como slot.
- `app/_components/Sidebar.tsx`: "Nueva publicación" pasa de `<Link href="/posts/new">` a `<button>` con el mismo estilo (gradiente CTA, ícono `+`), consume `usePostComposer().openComposer` y también cierra el drawer móvil; grep reporta 0 matches de `/posts/new` en `app/`.
- `app/_components/FeedView.tsx` (`"use client"`): absorbe el markup de `page.tsx` (encabezado "Buenas, Caro", composer, divisor "PUBLICADO HOY", lista); consume `usePostComposer()` para `createdPosts` (renderizados **arriba** de los estáticos) y para abrir el modal desde el composer, que pasa de `<Link>` a `<button>` con el mismo estilo. Sin posts creados, la vista es idéntica a `feed.dc.html`.
- `app/(dashboard)/page.tsx`: queda como wrapper server que renderiza `<FeedView posts={posts} />`.

**Fuera de alcance (para specs futuras):**

- Persistencia (DB, localStorage) y supervivencia al refresh.
- Rutas `/posts/new` y `/posts/[id]` (el link a detalle con `photoLabel` sigue siendo el de SPEC 01).
- Subida real de fotos (FileReader, previews, backend).
- Interacción de likes/comentarios del post nuevo (se muestran en 0, sin clic).
- Avisos/notificaciones tras publicar (toast).
- Focus trap completo y bloqueo de scroll del body tras el modal.
- Integración con la página "Avisos" del sidebar.

## Modelo de datos

Sin DB. El tipo `Post` de `app/data/posts.ts` no cambia; solo se ensancha `PostType`. Nuevas piezas runtime:

```ts
// app/data/posts.ts — PostType extendido
export const POST_TYPES = [
  "meal", "nap", "activity", "achievement",
  "mood", "photo", "announcement",
] as const;
export type PostType = (typeof POST_TYPES)[number];
```

```ts
// Convención del Post creado (armado en CreatePostModal/Provider, no guardado en ningún archivo):
{
  id: `created-${n}`,          // contador en memoria del provider (created-1, created-2, …)
  type: /* chip TIPO activo */,
  author: /* primer niño seleccionado → { name: primer token, initial }
             o "Anuncio general" (initial "") si es Toda la sala */,
  time: /* "HH:MM" 24h del reloj del cliente al publicar */,
  audience: /* "familia de {a} y {b}" | "toda la sala" */,
  body: /* descripción con trim */,
  likes: 0,
  comments: 0,
  // photoLabel nunca se setea en posts creados (sin fotos reales)
}
```

Convenciones:

- Audiencia: primeros nombres (primer token de `kid.name`); 1 niño → "familia de Mateo"; 2 → "familia de Mateo y Sofía"; 3+ → "familia de Mateo, Sofía y Benjamín"; "Toda la sala" → "toda la sala".
- Autor: primer token del primer niño seleccionado ("Mateo Fernández" → "Mateo"); con "Toda la sala" → "Anuncio general" y el `PostCard` ya renderiza el ícono megáfono para `type === "announcement"`.
- `createdPosts` se guarda newest-first (`unshift`); el feed renderiza `createdPosts` y luego `posts` estáticos.
- El avatar de la tarjeta del post nuevo sale de `POST_TYPE_STYLES[type].avatar` (igual que los estáticos); el campo `author` solo aporta nombre e inicial.

## Plan de implementación

1. **Modelo.** Extender `app/data/posts.ts` a los 7 tipos con labels y estilos de badge. Manual: `npm run build` pasa y el feed sigue idéntico (los posts estáticos siguen usando los 3 tipos de siempre).
2. **Modal.** Crear `app/_components/CreatePostModal.tsx` con props `{ open, kids, onClose, onPublish }`: backdrop, Esc, clic-fuera, tarjeta fiel al mockup, chips PARA/TIPO, textarea, FOTOS decorativo y "Publicar" deshabilitado hasta descripción no vacía. Manual: abrir desde un estado de prueba, alternar chips, verificar disabled/habilitado.
3. **Provider.** Crear `app/_components/PostComposerProvider.tsx` con el contexto, `usePostComposer()`, el contador de ids y `<CreatePostModal>` montado internamente. Manual: publicar agrega un `Post` válido al array.
4. **Sidebar + layout.** En `Sidebar.tsx`, cambiar el Link a `<button>` que llama `openComposer`; envolver el layout en `<PostComposerProvider kids={kids}>`. Manual: el modal abre en `/`, `/kids` y `/kids/[id]` sin navegación.
5. **Feed.** Crear `app/_components/FeedView.tsx` absorbiendo `page.tsx` (composer pasa a `<button>` que abre el modal, `createdPosts` arriba de los estáticos) y simplificar `page.tsx` a `<FeedView posts={posts} />`. Grep: 0 matches de `/posts/new` en `app/`. Manual: publicar desde `/kids`, navegar a `/` y ver el post arriba.
6. **Limpieza y verificación.** `npm run lint` + `npm run build`; comparación lado a lado del modal y del feed (con y sin post creado) contra `crear-publicacion.dc.html` y `feed.dc.html`.

## Criterios de aceptación

- [x] `npm run lint` y `npm run build` pasan sin errores ni warnings nuevos.
- [x] `/` sin posts creados es idéntico a `feed.dc.html` (el composer mantiene su estilo, ahora como botón).
- [x] "Nueva publicación" abre el modal overlay en `/`, `/kids` y `/kids/[id]` sin navegación; el composer del feed abre el mismo modal; grep reporta 0 matches de `/posts/new` en `app/`.
- [x] El modal es fiel a `crear-publicacion.dc.html` a 1280px: tarjeta 580px `#FBF4EC` radio 24px, header con "Cancelar" `#94887B`/"Nueva publicación" (Fredoka 18px)/"Publicar" `#D9583C`, labels 12px tracking .7px, sección FOTOS con sus dos tiles 96x96.
- [x] PARA muestra los 8 niños de Sala Soles con avatar e inicial + "Toda la sala"; "Mateo" está activo al abrir (fondo/borde `#3F362E`, texto blanco) y los demás inactivos (`#ECE0D0`/`#FFFDF9`/`#6E6359`); se pueden seleccionar varios niños y "Toda la sala" deselecciona a los niños.
- [x] TIPO muestra los 7 chips con "Comida" activa (fondo `#9A7B1E`, texto blanco) y los demás al 55% de opacidad; elegir otro tipo desactiva el anterior.
- [x] "Publicar" está deshabilitado con la descripción vacía y se habilita al escribir; al publicar cierra el modal.
- [x] Publicar con "Mateo" + "Comida" agrega al tope del feed una tarjeta con avatar M, "Mateo", hora actual "HH:MM", "publicado por vos", badge COMIDA (`#9A7B1E` sobre `#F7E7A6`), "Para: familia de Mateo", 0 likes y 0 comentarios.
- [x] Publicar con "Toda la sala" + "Anuncio" muestra autor "Anuncio general" con ícono megáfono, badge ANUNCIO y "Para: toda la sala".
- [x] "Cancelar", el clic en el fondo oscuro y la tecla Escape cierran sin publicar; al reabrir, el formulario volvió al estado inicial (Mateo + Comida, descripción vacía).
- [x] Un post publicado desde `/kids` sigue visible al navegar client-side a `/`; al recargar la página desaparece (vuelve el feed estático de 3).
- [x] 0 errores en consola del navegador con el modal abierto y cerrado en las tres páginas del dashboard.

## Decisiones

- **Sí:** modal client-side desde el sidebar a nivel de layout (contexto React). **No:** ruta `/posts/new` (revierte el link 404) y **no:** modal solo en el feed.
- **Sí:** el composer "Compartí un momento…" del feed abre el mismo modal. **No:** dejarlo como link 404 — decisión del usuario; ambos apuntaban a la misma ruta inexistente.
- **Sí:** store en memoria compartido (contexto a nivel de layout). **No:** estado local del feed ni localStorage — decisión del usuario; sobrevive la navegación client-side sin backend, se pierde al recargar, y el swap a DB futuro es directo porque la tarjeta ya consume el tipo `Post`.
- **Sí:** `PostType` extendido a los 7 tipos del mockup con estilos propios. **No:** restringir el modal a los 3 tipos existentes — decisión del usuario.
- **Sí:** chips PARA con los 8 niños de `kids.ts` (multiselección). **No:** solo Mateo/Sofía/Benjamín — decisión del usuario; usa los datos reales de Sala Soles.
- **Sí:** autor = primer niño seleccionado; "Anuncio general" para Toda la sala — decisión del usuario; idéntico a los posts estáticos.
- **Sí:** preselección fiel al mockup (Mateo + Comida); "Publicar" exige solo descripción no vacía — decisión del usuario; PARA y TIPO siempre son válidos.
- **Sí:** al publicar, cerrar y quedarse en la página actual. **No:** navegar al feed ni toast — decisión del usuario.
- **Sí:** chips TIPO inactivos = mismos colores al 55% de opacidad, activo = colores exactos del mockup. El mockup (HTML estático) muestra los 7 chips "encendidos" a la vez, que no representa un estado real de selección; la opacidad mantiene la apariencia del mockup y da un estado activo inequívoco.
- **Sí:** FOTOS decorativo (sin FileReader). **No:** preview local — decisión del usuario; la subida real va con el backend.
- **Sí:** `createdPosts` newest-first arriba de "PUBLICADO HOY"; `photoLabel` nunca se setea en posts creados (evita el link a `/posts/[id]` que no existe).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El estado activo/inactivo de TIPO no existe literalmente en el mockup (muestra los 7 chips coloreados) | Inactivos al 55% de opacidad: se mantiene la paleta visible y la selección es inequívoca; ajustable en revisión visual. |
| El provider a nivel de layout embarca el modal (JS client) en todas las páginas del dashboard | Aceptado; ya ocurre con `Sidebar` (client) y el bundle es pequeño. |
| El post creado se pierde al recargar | Aceptado por decisión del usuario; el backend llega en su propia spec y la tarjeta ya consume `Post`. |
| Navegación con refresh completo entre páginas también pierde el post | Aceptado; la navegación interna de la app es client-side. |

## Lo que **no** está en esta spec

- Persistencia y supervivencia al refresh.
- Rutas `/posts/new` y `/posts/[id]`.
- Subida real de fotos.
- Interacción de likes/comentarios.
- Toasts o avisos tras publicar.
- Focus trap completo y bloqueo de scroll del body.

Cada una de esas, si llega, va en su propia spec.
