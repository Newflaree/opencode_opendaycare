# SPEC 04 — Modal "Agregar niño" en `/kids`

> **Estado:** Implemented
> **Depende on:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar `references/pantallas/agregar-nino.dc.html` como un modal que se abre desde el botón "Agregar niño" de `/kids` (no como ruta separada), con NOMBRE COMPLETO, FECHA DE NACIMIENTO y SALA obligatorios y el resto opcional, agregando el niño a la lista en memoria.

## Contexto

SPEC 02 dejó "Agregar niño" como un `<Link>` a `/kids/new` (ruta que no existe, decisión provisional). Esta spec la revierte: el botón pasa a abrir un modal client-side. La app sigue sin backend (`app/data/kids.ts` es un array estático), así que el niño agregado vive solo en estado de React: se ve en el grid y en los conteos, pero al recargar desaparece. La validación elegida es botón "Guardar" deshabilitado hasta que los campos obligatorios sean válidos, sin mensajes de error inline.

## Alcance

**Dentro:**

- `app/_components/AddKidModal.tsx` (`"use client"`): overlay oscuro + tarjeta centrada fiel a `agregar-nino.dc.html` — tarjeta `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, max-width 520px; header con borde inferior `#ECE0D0` y trío "Cancelar" (`#94887B`, peso 700) / "Agregar niño" (Fredoka 600, 18px) / "Guardar" (`#D9583C`, peso 800); labels 12px peso 800 tracking .7px `#94887B`; inputs con borde 1.5px `#EADFD0`, radio 14px, padding 13px 16px, fondo blanco.
- Campos: NOMBRE COMPLETO (input, placeholder "Ej. Martina López"); FECHA DE NACIMIENTO (input nativo `type="date"` estilizado, junto a SALA en fila de 2 columnas gap 14px como el mockup); SALA (`<select>` con chevron, opciones Soles/Lunas/Estrellas, "Soles" preseleccionada); ALERGIAS (ETIQUETAS) (input, placeholder "Ej. Maní, Lactosa"); NOTAS MÉDICAS (textarea, placeholder "Indicaciones, medicación, contactos…", min-height 90px).
- "Guardar" deshabilitado (opacidad reducida, cursor no permitido) hasta que nombre esté no vacío y haya fecha elegida; SALA siempre es válida (tiene default). Al guardar: cierra el modal y agrega el niño al estado.
- Cierre del modal: botón "Cancelar", clic en el fondo oscuro y tecla Escape; ninguno agrega nada.
- `app/_components/KidsView.tsx` (`"use client"`, reemplaza a `KidsGrid.tsx` como dueño del estado): estado de búsqueda (mantiene el filtro por nombre de SPEC 02), `addedKids: AddedKid[]` y `modalOpen: boolean`; renderiza el encabezado "GESTIÓN / Niños" con el botón "Agregar niño" (ahora `<button>`, no Link), el buscador, las secciones y el modal.
- Secciones por sala: divisor `SALA SOLES · N niños` con los 8 estáticos (conteo derivado); si hay niños agregados a Lunas/Estrellas aparece abajo un divisor `SALA LUNAS · N niños` (y/o `SALA ESTRELLAS · N niños`) con sus tarjetas. Sin niños en otra sala, la vista es idéntica al mockup. El buscador filtra dentro de todas las secciones y oculta las secciones sin resultados.
- Tarjeta del niño agregado: misma estructura visual (avatar circular con inicial, nombre Fredoka, "N años · sin padres vinculados") pero **sin link** a `/kids/[id]` (evita 404); la edad se deriva de la fecha de nacimiento y el color del avatar cicla la paleta existente (`#A9D9E8`, `#F4B8CC`, `#B9DEC4`, `#F4DC8E`, `#C9B6E8`).
- Badge de alergias: la primera alergia en mayúsculas con tinte `#FBD8CC`/`#D9684A` (igual que "MANÍ"/"LACTOSA"); sin alergias → chevron `#CBB89F`.
- `app/(dashboard)/kids/page.tsx`: queda como wrapper server que pasa `kids` a `<KidsView />`; se elimina el `<Link href="/kids/new">` (grep: 0 matches de `/kids/new` en el código).

**Fuera de alcance (para specs futuras):**

- Persistencia (localStorage, DB) y supervivencia al refresh.
- Página `/kids/new` como ruta (decisión de SPEC 02 revertida aquí).
- Página de detalle `/kids/[id]` para el niño agregado en memoria.
- Edición, vinculación de padres y resumen del día (siguen como en SPEC 02).
- Autenticación.
- Bloqueo de scroll del body tras el modal y focus trap completo (solo Esc/clic fuera/Cancelar).

## Modelo de datos

Sin DB. El array estático `Kid` de SPEC 02 no cambia. Nuevos tipos runtime en `KidsView.tsx`:

```ts
export type Room = "Soles" | "Lunas" | "Estrellas";

export type AddedKid = {
  name: string;      // "Martina López"
  initial: string;   // "M" — primera letra del nombre
  avatar: { background: string; ink: string }; // cicla paleta por orden de agregado
  ageYears: number;  // derivado de birthDate (años cumplidos)
  room: Room;
  allergyBadge?: string;  // "MANÍ" — primera alergia en mayúsculas
  notes?: string;    // NOTAS MÉDICAS, solo se guarda (no se muestra aún)
};
```

Convenciones:

- `ageYears`: años cumplidos entre la fecha elegida y hoy (`new Date()`).
- Alergias: split del input por coma, trim; `allergyBadge` = primera alergia en mayúsculas; input vacío → sin badge.
- El conteo de cada sección es `staticos de esa sala + addedKids de esa sala`.

## Plan de implementación

1. **Modal.** Crear `app/_components/AddKidModal.tsx` (`"use client"`) con props `{ open, onClose, onSave }`: backdrop, Esc, clic-fuera, tarjeta fiel al mockup, campos y lógica de "Guardar" deshabilitado. Manual: abrir el modal, verificar disabled/habilitado.
2. **Vista con estado.** Crear `app/_components/KidsView.tsx` (`"use client"`) absorbiendo lo de `KidsGrid.tsx` (buscador + tarjetas) + secciones por sala + botón "Agregar niño" que abre el modal + integración de `addedKids` con tarjetas sin link. Manual: agregar un niño a Soles y otro a Lunas, verificar secciones y conteos.
3. **Página.** Simplificar `app/(dashboard)/kids/page.tsx` para renderizar `<KidsView kids={kids} />` y eliminar el Link a `/kids/new`. Borrar `KidsGrid.tsx` (absorbido por `KidsView.tsx`).
4. **Limpieza y verificación.** `npm run lint` + `npm run build`; comparación lado a lado del modal y de `/kids` cerrado contra los mockups.

## Criterios de aceptación

- [x] `npm run lint` y `npm run build` pasan sin errores ni warnings nuevos.
- [x] `/kids` con el modal cerrado es idéntico a `ninos.dc.html` (sin diferencias perceptibles de color, espaciado, radios ni sombras a 1280px).
- [x] "Agregar niño" abre el modal overlay sin navegación; grep reporta 0 matches de `/kids/new` en `app/`.
- [x] El modal abierto es fiel a `agregar-nino.dc.html` a 1280px: tarjeta 520px `#FBF4EC`, header con "Cancelar" `#94887B`/"Agregar niño" (Fredoka 18px)/"Guardar" `#D9583C`, labels 12px tracking .7px, inputs borde 1.5px `#EADFD0` radio 14px.
- [x] Campos exactos: NOMBRE COMPLETO con placeholder "Ej. Martina López"; FECHA DE NACIMIENTO como input `type="date"`; SALA como `<select>` con Soles, Lunas y Estrellas (Soles preseleccionada) y chevron; ALERGIAS con placeholder "Ej. Maní, Lactosa"; NOTAS MÉDICAS textarea con placeholder "Indicaciones, medicación, contactos…".
- [x] "Guardar" está deshabilitado con nombre vacío o sin fecha, y se habilita al completar ambos; guardar con nombre+fecha cierra el modal y agrega el niño.
- [x] El niño agregado aparece en su sección con inicial y edad derivadas ("N años · sin padres vinculados") y el conteo de la sección se incrementa.
- [x] Agregar un niño a Lunas crea abajo la sección "SALA LUNAS · 1 niños" con su tarjeta; sin niños en otra sala no existe sección extra.
- [x] Niño agregado con alergias → badge coral con la primera alergia en mayúsculas (`#FBD8CC`/`#D9684A`); sin alergias → chevron `#CBB89F`.
- [x] La tarjeta del niño agregado no navega a ninguna ruta (no hay link a `/kids/[id]`).
- [x] "Cancelar", clic en el fondo oscuro y tecla Escape cierran el modal sin agregar nada.
- [x] Recargar `/kids` restaura la lista original de 8 (el agregado desaparece).
- [x] El buscador sigue filtrando por nombre en todas las secciones y oculta las secciones vacías.
- [x] 0 errores en consola del navegador en `/kids` con el modal abierto y cerrado.

## Decisiones

- **Sí:** modal client-side desde el botón "Agregar niño". **No:** ruta `/kids/new` (revierte la decisión de SPEC 02; era un link 404).
- **Sí:** guardar en estado de React (memoria), visible en grid y conteos. **No:** localStorage o DB — decisión del usuario; cuando llegue el backend el swap es directo porque la tarjeta ya consume un tipo común.
- **Sí:** "Guardar" deshabilitado hasta que nombre y fecha sean válidos, sin mensajes de error inline — decisión del usuario. SALA no requiere validación porque tiene default.
- **Sí:** input nativo `type="date"` estilizado con el look del mockup — decisión del usuario; garantiza fechas válidas sin parser propio, a costa del placeholder "dd/mm/aaaa" (no replicable en el input nativo).
- **Sí:** salas Soles, Lunas y Estrellas (inventadas) — decisión del usuario; "Soles" preseleccionada como en el mockup.
- **Sí:** secciones por sala en el grid — decisión del usuario; sin niños fuera de Soles la vista queda idéntica al mockup.
- **Sí:** badge con la primera alergia en mayúsculas — decisión del usuario; mantiene la estructura de tarjeta del mockup.
- **Sí:** tarjeta del niño agregado sin link — decisión del usuario; su detalle estático no existe y un 404 sería un error visible.
- **Sí:** `KidsView.tsx` absorbe a `KidsGrid.tsx`; el estado (búsqueda + agregados + modal) vive en un solo componente client y `page.tsx` queda server.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El input date nativo varía su ícono/calendario por navegador y por locale | Estilizar explícitamente el input (borde, radio, padding, fuente); el locale es el del sistema, aceptado. |
| El niño agregado se pierde al recargar (memoria) | Aceptado por decisión del usuario; el backend llegará en otra spec. |

## Lo que **no** está en esta spec

- Persistencia y supervivencia al refresh.
- Ruta `/kids/new` y detalle `/kids/[id]` para el niño agregado.
- Edición, vinculación de padres y resumen del día.
- Autenticación.
- Focus trap completo y bloqueo de scroll del body.

Cada una de esas, si llega, va en su propia spec.
