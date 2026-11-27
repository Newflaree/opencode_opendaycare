# SPEC 01 — Home `/` con la plantilla del feed

> **Estado:** Approved
> **Depende on:** ninguna
> **Fecha:** 2026-11-27
> **Objetivo:** Implementar la pantalla de `references/pantallas/feed.dc.html` como la ruta `/`, visualmente idéntica al mockup, con contenido estático (sin autenticación ni base de datos).

## Contexto

El repo sigue siendo el scaffold de create-next-app. Esta spec lo reemplaza por el shell real de la app: sidebar común + feed. No hay backend; todo es render estático con datos en un array constante.

## Alcance

**Dentro:**

- Reescritura de `app/page.tsx`: saludo ("Buenas, Caro"), caja "Compartí un momento…", divisor "PUBLICADO HOY" y los 3 posts del mockup (logro, actividad, anuncio) con los textos verbatim.
- Shell común en `app/layout.tsx`: sidebar de 248px con logo OpenDayCare · Sala Soles, botón "Nueva publicación", nav (Feed/Niños/Avisos/Mi cuenta) y usuario "Caro Giménez · Maestra · Soles" con ícono de logout.
- Datos de los posts en un array tipado en `app/data/posts.ts`.
- Paleta y tipografías del mockup (Fredoka + Nunito) como tokens `@theme` en `app/globals.css` y `next/font`.
- Menú móvil básico: en <768px el aside se oculta y un botón hamburguesa lo abre como drawer con overlay.
- Links con `next/link` a rutas futuras: `/ninos`, `/avisos`, `/mi-cuenta`, `/crear-publicacion`, `/login`, `/detalle-publicacion`.

**Fuera de alcance (para specs futuras):**

- Autenticación (login real, sesión, logout funcional).
- Base de datos y persistencia de likes/comentarios.
- Interactividad de likes, comentarios y "Editar" (decorativos).
- Las rutas destino (`/ninos`, `/avisos`, `/mi-cuenta`, `/crear-publicacion`, `/detalle-publicacion`) — cada una en su propia spec.
- Responsive más allá del menú móvil básico (tablets, refinamientos).
- Fotos reales (se mantiene el placeholder dashed del mockup).

## Modelo de datos

Sin DB. Estructura estática en `app/data/posts.ts`:

```ts
type PostType = "achievement" | "activity" | "announcement";

type Post = {
  id: string;
  type: PostType;
  author: { name: string; initial: string }; // announcement usa ícono en vez de letra
  time: string;       // "14:20"
  audience: string;   // "familia de Mateo" | "toda la sala"
  body: string;
  likes: number;
  comments: number;
  photoLabel?: string; // solo el post de actividad: "pintando con témperas"
};
```

Convención: los valores internos están en inglés (reglas de código del repo); lo visual en español. Tanto la etiqueta visible como los colores se derivan del `type` vía mapas, no se guardan por post:

- `POST_TYPE_LABELS`: `achievement` → "LOGRO", `activity` → "ACTIVIDAD", `announcement` → "ANUNCIO".
- `POST_TYPE_STYLES`: `achievement` → `#3E9B6C`/`#CFEBD8`, `activity` → `#2E89A6`/`#C7E7F1`, `announcement` → `#4E72C8`/`#CCD8F4`; avatar niño `#A9D9E8`/`#1F7A93`.

## Plan de implementación

1. **Tokens y fuentes.** Reemplazar el tema scaffold de `app/globals.css` por la paleta del mockup en `@theme inline` (crema `#F6ECDF`, tarjeta `#FFFDF9`, borde `#ECE0D0`, tinta `#3F362E`, apagados `#A89A8B`/`#94887B`, coral `#D9583C`/`#E0654A`/`#C5503A`, gradiente `#F4977E→#EE8164`, badges, scrollbar) y actualizar `app/layout.tsx` para cargar Fredoka (400–700) y Nunito con `next/font/google` + metadata título "OpenDayCare". Antes de tocar nada, leer `node_modules/next/dist/docs/01-app/01-getting-started/11-css.md` y `13-fonts.md` (versión de Next.js con cambios).
2. **Datos.** Crear `app/data/posts.ts` con el `Post[]` de los 3 posts del mockup, textos verbatim.
3. **Sidebar.** Crear `app/_components/Sidebar.tsx` (`"use client"` para `usePathname` + estado del menú): logo, botón "Nueva publicación" → `/crear-publicacion`, nav con Feed activo en `/`, usuario + logout → `/login`. Desktop: sticky, 248px. Móvil (<768px): oculto; hamburguesa fija arriba-izquierda abre drawer con overlay; click en overlay o link cierra.
4. **Shell.** Componer `app/layout.tsx`: flex de pantalla completa con `<Sidebar />` fijo y `<main>` con scroll propio (como el mockup). Manual: `npm run dev`, sidebar visible y links navegan.
5. **PostCard.** Crear `app/_components/PostCard.tsx` (server component): header con avatar/badge según `type`, línea "Para:", cuerpo, placeholder de foto dashed (solo si `photoLabel`) enlazando a `/detalle-publicacion`, pie con likes/comentarios/"Editar" → `/crear-publicacion`.
6. **Página `/`.** Reescribir `app/page.tsx` con saludo, caja composer (link a `/crear-publicacion` con ícono cámara), divisor y la lista desde `app/data/posts.ts`. Manual: comparación lado a lado con `references/pantallas/feed.dc.html`.
7. **Limpieza y verificación.** Quitar referencias no usadas del scaffold (svgs de page.tsx) y correr `npm run lint` + `npm run build`.

## Criterios de aceptación

- [x] `npm run build` y `npm run lint` pasan sin errores ni warnings nuevos.
- [x] `/` abre sin errores en consola del navegador.
- [x] Sidebar: 248px, fondo `#FFFDF9`, borde `#ECE0D0`, sticky de pantalla completa; botón "Nueva publicación" con gradiente `#F4977E→#EE8164`.
- [x] "Feed" activo (fondo `#FBE3D8`, texto `#D9583C`); Niños/Avisos/Mi cuenta inactivos (`#6E6359`, fondo transparente).
- [x] Textos verbatim del mockup: "Buenas, Caro", "12 niños · martes 17 jun", "Compartí un momento…", "PUBLICADO HOY" y los cuerpos de los 3 posts.
- [x] Los 3 posts en orden logro/actividad/anuncio con sus datos exactos (14:20 · 3 likes · 1 comentario; 09:40 · 5 · 2; 07:50 · 8 · 0) y el placeholder dashed de foto solo en el de actividad.
- [x] Badges por tipo con los colores del mockup (ver modelo de datos).
- [x] Fredoka en títulos/nombres y Nunito en cuerpo, cargadas vía `next/font` (sin `<link>` a Google Fonts en el HTML).
- [x] En <768px: aside oculto, hamburguesa abre drawer con overlay, overlay/link cierran.
- [x] Todos los links usan `next/link` hacia las rutas futuras listadas en el alcance.
- [x] A 1280px+ no hay diferencias perceptibles de color, espaciado, radios ni sombras contra el mockup.

## Decisiones

- **Sí:** Tailwind utilities + tokens `@theme` — convención del repo. **No:** estilos inline copiados del mockup (duplicaría la fuente de verdad).
- **Sí:** Fredoka/Nunito vía `next/font` — self-hosted, sin FOUT. **No:** `<link>` a Google Fonts como el mockup.
- **Sí:** sidebar en `app/layout.tsx` — lo comparten las próximas pantallas (elección del usuario).
- **Sí:** array tipado en `app/data/posts.ts` — deja la UI lista para el swap por DB. **No:** datos inline en el JSX.
- **Sí:** links a rutas futuras aunque den 404 hoy. **No:** `href="#"`.
- **Sí:** menú móvil básico (hamburguesa + drawer + overlay). **No:** responsive completo.
- **Sí:** tipos internos en inglés (`achievement`/`activity`/`announcement`) — reglas de código limpio del repo (código en inglés). Las etiquetas visuales siguen en español vía `POST_TYPE_LABELS`.
- **Sí:** placeholder de foto enlaza a `/detalle-publicacion` (el mockup enlaza a `foto.dc.html`, que no tendrá página propia).
- **No:** interactividad de likes/comentarios/Editar — pediste solo la plantilla visual.

## Lo que **no** está en esta spec

- Autenticación y logout funcional.
- Base de datos y persistencia.
- Rutas `/ninos`, `/avisos`, `/mi-cuenta`, `/crear-publicacion`, `/detalle-publicacion`.
- Interactividad de likes, comentarios y edición.
- Responsive más allá del menú móvil básico.
