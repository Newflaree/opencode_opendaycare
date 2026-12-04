# SPEC 02 — Niños `/kids` con lista y detalle

> **Estado:** Implemented
> **Depende on:** SPEC 01
> **Fecha:** 2026-11-27
> **Objetivo:** Implementar `references/pantallas/ninos.dc.html` como la ruta `/kids` y `references/pantallas/perfil-nino.dc.html` como el detalle `/kids/[id]`, visualmente idénticos a los mockups, con datos estáticos y rutas en inglés.

## Contexto

SPEC 01 dejó listo el shell (sidebar, tokens `@theme`, fuentes) pero con rutas placeholder en español. Esta spec agrega la segunda pantalla real de la app e introduce la convención de rutas en inglés decidida por el usuario: los paths van en inglés (`/kids`, `/kids/[id]`) y la UI visible sigue en español ("Niños", "Agregar niño"). No hay backend; todo se renderiza desde arrays tipados.

## Alcance

**Dentro:**

- `app/kids/page.tsx` (server): encabezado "GESTIÓN / Niños" con botón "Agregar niño" → `/kids/new`; divisor "SALA SOLES · 8 niños" (conteo derivado de los datos); contenedor de 880px.
- Buscador "Buscar niño…" funcional: filtro por nombre client-side, sin alterar el estilo del mockup.
- Grid de 2 columnas con las 8 tarjetas del mockup (avatar circular, nombre en Fredoka, línea "N años · X padres vinculados", badge o chevron). Hover: borde `#F2A78E`, `translateY(-2px)`, transición de .15s. En <768px el grid pasa a 1 columna.
- `app/kids/[id]/page.tsx` (server): detalle fiel a `perfil-nino.dc.html` — "Volver a Niños", cabecera con avatar de 84px + "Editar", caja de alergias (solo si el niño tiene alergia), ficha con Fecha de nacimiento / Sala / Ingreso, botón oscuro "Resumen del día", tarjeta "PADRES VINCULADOS" con badges ACTIVA/PENDIENTE y "Vincular otro padre". Contenedor de 820px.
- `app/data/kids.ts`: array tipado con los 8 niños. Mateo verbatim del mockup; los otros 7 con datos inventados coherentes.
- `app/_components/KidsGrid.tsx` (`"use client"`): input de búsqueda + tarjetas filtradas.
- Renombrar los links placeholder a inglés: `/ninos` → `/kids`, `/avisos` → `/notices`, `/mi-cuenta` → `/account`, `/crear-publicacion` → `/posts/new`, `/detalle-publicacion` → `/posts/[id]` en `app/_components/Sidebar.tsx`, `app/_components/PostCard.tsx` y `app/page.tsx`.
- `generateStaticParams` para los 8 ids y `notFound()` para ids desconocidos.

**Fuera de alcance (para specs futuras):**

- Autenticación (login real, sesión, logout funcional).
- Base de datos y persistencia.
- Las páginas destino de los CTAs: `/kids/new`, `/kids/[id]/edit`, `/kids/[id]/day-summary`, `/kids/[id]/link-parent`, `/notices`, `/account`, `/posts/new`, `/posts/[id]` — hoy son 404, cada una en su propia spec.
- Interactividad de "Editar", "Resumen del día" y "Vincular otro padre" (solo links).
- Responsive más allá del drawer del sidebar (ya existe) y el grid a 1 columna.

## Modelo de datos

Sin DB. Estructura estática en `app/data/kids.ts`:

```ts
export type ParentStatus = "active" | "pending";

export type Parent = {
  name: string;     // "Lucía Fernández"
  initial: string;  // "L"
  relation: string; // etiqueta visible: "Mamá" · "Papá"
  status: ParentStatus;
  avatar: { background: string; ink: string };
};

export type Kid = {
  id: string;       // "mateo-fernandez" → ruta /kids/[id]
  name: string;
  initial: string;
  avatar: { background: string; ink: string };
  ageYears: number;
  birthDate: string; // etiqueta visible: "12 mar 2022"
  room: string;      // "Soles"
  enrolled: string;  // etiqueta visible: "feb 2025"
  allergy?: { badge: string; notes: string }; // badge: "MANÍ" | "LACTOSA"
  parents: Parent[];
};
```

Convenciones (código en inglés, UI en español, como en SPEC 01):

- La línea de la tarjeta "3 años · 2 padres vinculados" se deriva: `parents.length === 0` → "sin padres vinculados".
- Badge de la tarjeta: si `allergy` → `allergy.badge` con tinte `#FBD8CC` y texto `#D9684A`; si `parents.length === 0` → "VINCULAR" con `#F9D2DE`/`#C56486`; si no, chevron `#CBB89F`.
- Badges de padres: `active` → "ACTIVA" (`#3E9B6C`/`#CFEBD8`); `pending` → "PENDIENTE" (`#9A7B1E`/`#F7E7A6`).
- Mateo: verbatim del mockup — avatar `#A9D9E8`/`#1F7A93`, "3 años", "12 mar 2022", "Soles", "feb 2025", alergia al maní con el texto exacto del mockup, Lucía (Mamá, ACTIVA) y Diego (Papá, PENDIENTE).
- Los otros 7: mismos nombres, edades, conteos de padres y colores de avatar que la lista del mockup; fechas, nombres de padres y relaciones se inventan de forma coherente. Tomás lleva `allergy.badge` "LACTOSA" con una nota propia; Valentina no tiene padres (solo queda el CTA de vinculación); Sofía, Emma y Lucas con 1 padre; Benjamín con 2.

## Plan de implementación

1. **Datos.** Crear `app/data/kids.ts` con el `Kid[]` de los 8 niños según las convenciones del modelo de datos, textos de Mateo verbatim.
2. **Rutas del sidebar.** Actualizar `NAV_ITEMS` y el botón "Nueva publicación" en `app/_components/Sidebar.tsx`: `/kids`, `/notices`, `/account`, `/posts/new`. Manual: `npm run dev`, "Niños" queda activo al navegar (`usePathname` con `startsWith` ya cubre `/kids/[id]`).
3. **Grid + buscador.** Crear `app/_components/KidsGrid.tsx` (`"use client"`): estado de búsqueda, filtro case-insensitive por nombre, tarjetas con la estructura del mockup (avatar 48px, badge o chevron, hover). Manual: escribir en el buscador filtra.
4. **Página `/kids`.** Crear `app/kids/page.tsx` (server): encabezado, link "Agregar niño" → `/kids/new`, divisor "SALA SOLES" + conteo derivado, `<KidsGrid kids={kids} />`. Manual: comparación lado a lado con `references/pantallas/ninos.dc.html`.
5. **Detalle.** Crear `app/kids/[id]/page.tsx` (server) con `generateStaticParams` + `notFound()`, siguiendo `references/pantallas/perfil-nino.dc.html`: "Volver a Niños" → `/kids`, cabecera con avatar de 84px, "Editar" → `/kids/[id]/edit`, caja de alergia condicional, ficha, columna derecha con "Resumen del día" → `/kids/[id]/day-summary` y padres + "Vincular otro padre" → `/kids/[id]/link-parent`. Manual: comparación con el mockup para Mateo y revisión de 2-3 niños inventados.
6. **Renombres en el feed.** En `app/page.tsx` el composer → `/posts/new`; en `app/_components/PostCard.tsx` la foto y los comentarios → `/posts/[id]` y "Editar" → `/posts/[id]/edit`.
7. **Limpieza y verificación.** Correr `npm run lint` + `npm run build`.

## Criterios de aceptación

- [x] `npm run lint` y `npm run build` pasan sin errores ni warnings nuevos.
- [x] `/kids` y `/kids/mateo-fernandez` abren sin errores en consola del navegador (0 errores en consola).
- [x] "Niños" activo en el sidebar (fondo `#FBE3D8`, texto `#D9583C`, fontWeight 800) tanto en `/kids` como en `/kids/[id]`.
- [x] Textos verbatim de la lista: "GESTIÓN", "Niños", "Agregar niño", "Buscar niño…", "SALA SOLES", "8 niños" y las 8 tarjetas con nombres, edades y conteos de padres del mockup (Mateo 3a/2p, Sofía 2a/1p, Benjamín 3a/2p, Valentina 2a/sin, Tomás 3a/1p, Emma 2a/1p, Lucas 3a/1p, Olivia 2a/1p).
- [x] Badges exactos de la lista: "MANÍ" y "LACTOSA" (`#FBD8CC`/`#D9684A`) en Mateo y Tomás, "VINCULAR" (`#F9D2DE`/`#C56486`) solo en Valentina; chevron `#CBB89F` en Sofía, Benjamín, Emma, Lucas y Olivia.
- [x] Hover de tarjeta: borde `rgb(242, 167, 142)` (#F2A78E), translate `0px -2px` (-translate-y-0.5), transición de .15s (confirmado por clases Tailwind y evaluación runtime).
- [x] El buscador filtra en tiempo real (escribir "sof" deja solo la tarjeta de Sofía Méndez) con el input idéntico al mockup.
- [x] Grid de 2 columnas ≥768px (`md:grid-cols-2`) y de 1 columna <768px (`grid-cols-1`).
- [x] Detalle de Mateo con textos verbatim: "Volver a Niños", "3 años · Sala Soles", "Alergias y notas" + "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.", "12 mar 2022", "Soles", "feb 2025", "Resumen del día", "PADRES VINCULADOS", "Lucía Fernández · Mamá · activa" con badge ACTIVA (`#3E9B6C`/`#CFEBD8`), "Diego Fernández · Papá · invitación enviada" con badge PENDIENTE (`#9A7B1E`/`#F7E7A6`), "Vincular otro padre".
- [x] Los detalles de los otros 7 niños renderizan sin errores; la caja de alergias solo aparece en niños con alergia (Tomás tiene LACTOSA, los demás no); Valentina muestra únicamente el CTA de vinculación en la tarjeta de padres (sin padres listados).
- [x] Un id inexistente (p. ej. `/kids/pepe`) devuelve 404 ("404 - This page could not be found.").
- [x] Rutas renombradas en inglés: sidebar → `/kids`, `/notices`, `/account`, `/posts/new`; feed → `/posts/[id]` y `/posts/[id]/edit`; ningún link del código apunta a `/ninos`, `/avisos`, `/mi-cuenta`, `/crear-publicacion` ni `/detalle-publicacion` (grep: 0 matches).
- [x] A 1280px+ no hay diferencias perceptibles de color, espaciado, radios ni sombras contra ambos mockups (comparación lado a lado de screenshots).

## Decisiones

- **Sí:** rutas en inglés (`/kids`, `/kids/[id]`, `/notices`, `/account`, `/posts/new`, `/posts/[id]`) — decisión del usuario: paths y código en inglés, UI en español. **No:** las rutas en español de SPEC 01; se renombran en esta misma spec porque hoy son placeholders 404 y así queda una sola convención.
- **Sí:** datos inventados para los 7 niños sin mockup — el array tipado queda listo para el swap por DB, igual que `posts.ts`.
- **Sí:** buscador funcional con filtro simple por nombre — decisión del usuario.
- **Sí:** "Agregar niño" → `/kids/new` y "Editar" → `/kids/[id]/edit` como rutas separadas — decisión del usuario; el mismo criterio se aplica al "Editar" del feed (`/posts/[id]/edit`).
- **Sí:** "Resumen del día" → `/kids/[id]/day-summary` y "Vincular otro padre" → `/kids/[id]/link-parent`, anidados al niño.
- **Sí:** 1 columna en móvil para el grid de tarjetas — decisión del usuario.
- **Sí:** reutilizar sidebar, tokens y fuentes de SPEC 01; el estado activo de "Niños" ya lo resuelve `usePathname`.
- **Sí:** ocultar la caja de alergias cuando el niño no tiene alergia (el mockup solo la define para Mateo).
- **Sí:** `generateStaticParams` + `notFound()` — con `cacheComponents` habilitado las 8 fichas quedan pre-renderizadas.
- **No:** autenticación, DB, ni las pantallas destino de los CTAs — pediste solo la plantilla visual.

## Lo que **no** está en esta spec

- Autenticación y logout funcional.
- Base de datos y persistencia.
- `/kids/new`, `/kids/[id]/edit`, `/kids/[id]/day-summary`, `/kids/[id]/link-parent`, `/notices`, `/account`, `/posts/new` y `/posts/[id]` como páginas.
- Interactividad de edición, resumen y vinculación.
- Responsive más allá del drawer y el grid a 1 columna.

Cada una de esas pantallas, si llega, va en su propia spec.
