# SPEC 05 — Modal "Vincular padre" en `/kids/[id]`

> **Estado:** Implemented
> **Depende on:** SPEC 02, SPEC 04
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar `references/pantallas/vincular-padre.dc.html` como un modal client-side que se abre desde "Vincular otro padre" de `/kids/[id]`, con NOMBRE y EMAIL validados y PARENTESCO elegible, agregando al padre como pendiente en memoria.

## Contexto

SPEC 02 dejó "Vincular otro padre" como `<Link>` a `/kids/[id]/link-parent` (ruta que no existe, la misma situación que SPEC 02 dejó con `/kids/new` y SPEC 04 revirtió). Esta spec hace lo propio: el botón pasa a abrir un modal client-side siguiendo el patrón de SPEC 04 (overlay + tarjeta fiel al mockup + guardado en memoria). El padre agregado nace "pendiente": el modelo de SPEC 02 ya tiene `status: "pending"` con badge "PENDIENTE" y nota "invitación enviada", así que la fila nueva queda idéntica a la de "Diego Fernández" en el mockup.

Diferencias con `AddKidModal` que vienen del mockup y se respetan: tarjeta max-width 480px (no 520px), header con subtítulo "a {nombre del niño}" y botón X (no el trío Cancelar/Guardar), submit con gradiente coral e ícono (no texto plano), y recuadro amarillo con el código de invitación.

## Alcance

**Dentro:**

- `app/_components/LinkParentModal.tsx` (`"use client"`) con props `{ open, kidName, onClose, onSend }`: backdrop `bg-ink/45` (clic-fuera cierra), tecla Escape cierra, tarjeta fiel a `vincular-padre.dc.html` — fondo `bg-auth-bg` (#FBF4EC), borde `border-card-border` (#ECE0D0), radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, max-width 480px.
- Header: "Vincular padre" (Fredoka 600, 18px) con subtítulo "a {kidName}" (13px, `text-muted`) a la izquierda; botón X de 34x34 radio 10px fondo `#F0E6D8` (`card-border-soft`) con ícono `#94887B` que cierra.
- Banner info: fondo `#E3ECFB` radio 14px, ícono círculo-info trazo `#4E72C8`, texto 13.5px `#3F5694` — "Le enviaremos un correo con un código para que active su cuenta. Solo verá el feed de {primer nombre del niño}."
- Campos con el mismo estilo de inputs de SPEC 04 (borde 1.5px `input-border` #EADFD0, radio 14px, fondo blanco, labels 12px peso 800 tracking .7px `#94887B`): NOMBRE DEL PADRE/MADRE (input, placeholder "Ej. Diego Fernández"); EMAIL (input `type="email"`, placeholder "correo@ejemplo.com").
- PARENTESCO: 3 botones pill (radio 999px, padding 11px, `flex:1`) Mamá / Papá / Tutor/a; activo borde 1.5px `#9FB8EC` fondo `#CCD8F4` texto `#4E72C8`; inactivo borde `card-border` fondo `card` texto `#6E6359`; "Mamá" preseleccionada.
- CÓDIGO DE INVITACIÓN: recuadro fondo `consent-bg` (#FBF1D6), borde 1.5px dashed `#E6D08A`, radio 16px, centrado; código Fredoka 600 34px tracking 7px `consent-ink` (#8A7234) y "Vence en 7 días" 13px `#A88526`. Código generado al abrir el modal; descartado al cerrar; cada apertura genera uno nuevo.
- "Enviar invitación": botón submit full-width radio 14px padding 14px, gradiente `cta-from → cta-to`, texto blanco 15.5px peso 800, sombra `shadow-auth-cta`, ícono avión de papel; deshabilitado (opacidad reducida, cursor no permitido) hasta nombre no vacío y email con formato básico; al enviar llama `onSend({ name, email, relation })`, cierra y limpia el formulario.
- `app/_components/LinkedParentsCard.tsx` (`"use client"`): absorbe la tarjeta "PADRES VINCULADOS" de `page.tsx` (incluye `ParentRow`), recibe `{ kidName, parents }`; estado `linkedParents` (inicial: prop `parents`) y `modalOpen`; "Vincular otro padre" pasa de `<Link>` a `<button>` con el mismo estilo (círculo punteado + texto `coral-dark`) que abre el modal; al enviar agrega un `Parent` con `status: "pending"` y avatar ciclado.
- `app/(dashboard)/kids/[id]/page.tsx`: sigue siendo server component; elimina `ParentRow` y el markup de la tarjeta, y renderiza `<LinkedParentsCard kidName={kid.name} parents={kid.parents} />`; grep reporta 0 matches de `link-parent` en `app/`.

**Fuera de alcance (para specs futuras):**

- Envío real de correo y backend (solo estado en memoria).
- Persistencia (al recargar desaparece el padre agregado).
- Reflejar los padres agregados en la lista `/kids` (sus conteos siguen saliendo del array estático).
- Conectar el código de invitación con la activación de SPEC 03.
- Historial o caducidad real de códigos enviados (el código es efímero).
- Edición del niño y "Resumen del día" (siguen como en SPEC 02).
- Focus trap completo y bloqueo de scroll del body tras el modal.

## Modelo de datos

Sin DB. Reutiliza `Parent` y `ParentStatus` de `app/data/kids.ts` sin cambios. Nuevos tipos runtime en `LinkParentModal.tsx`:

```ts
export const RELATIONS = ["Mamá", "Papá", "Tutor/a"] as const;
export type Relation = (typeof RELATIONS)[number];

export type LinkParentValues = {
  name: string;       // "Diego Fernández"
  email: string;      // "diego@ejemplo.com"
  relation: Relation; // "Mamá" — etiqueta visible, igual que Parent.relation
};
```

Convenciones:

- Padre agregado: `Parent` con `status: "pending"` (badge "PENDIENTE", nota "invitación enviada"), `initial` = primera letra del nombre, avatar con fondo `["#C9B6E8", "#A9C7E8", "#B9DEC4", "#F4B8CC", "#F4DC8E"][linkedParents.length % 5]` y tinta `#FFFFFF` (misma paleta de padres del mockup).
- Email válido: regex básica `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` sobre el valor con trim.
- Código: 5 caracteres aleatorios de `A-Z` y `0-9`, generado en un effect cuando `open` pasa a `true`; no se guarda en ningún estado externo al modal.
- Banner: primer token de `kidName` ("Mateo Fernández" → "el feed de Mateo"); el header usa el nombre completo.
- Nombre y email se guardan con trim; el email no se muestra en la lista (la fila muestra nombre + parentesco + estado, como hoy).

## Plan de implementación

1. **Modal.** Crear `app/_components/LinkParentModal.tsx` (`"use client"`) con props `{ open, kidName, onClose, onSend }`: backdrop, Esc, clic-fuera, tarjeta fiel al mockup, campos, chips de parentesco, código generado al abrir y submit deshabilitado hasta nombre + email válidos. Manual: abrir, verificar estados habilitado/deshabilitado y que el código cambia entre dos aperturas.
2. **Tarjeta con estado.** Crear `app/_components/LinkedParentsCard.tsx` (`"use client"`) absorbiendo `ParentRow` y la tarjeta de `page.tsx`; "Vincular otro padre" pasa a `<button>` que abre el modal; `onSend` agrega el `Parent` pendiente con avatar ciclado. Manual: vincular un "Tutor/a", verificar la fila nueva con badge "PENDIENTE".
3. **Página.** Simplificar `app/(dashboard)/kids/[id]/page.tsx`: renderizar `<LinkedParentsCard kidName={kid.name} parents={kid.parents} />`, eliminar el markup absorbido y los imports que queden sin uso. Grep: 0 matches de `link-parent` en `app/`.
4. **Limpieza y verificación.** `npm run lint` + `npm run build`; comparación lado a lado del modal y del detalle con el modal cerrado contra `vincular-padre.dc.html` y `perfil-nino.dc.html`.

## Criterios de aceptación

- [x] `npm run lint` y `npm run build` pasan sin errores ni warnings nuevos.
- [x] `/kids/[id]` con el modal cerrado es idéntico a `perfil-nino.dc.html` (tarjeta de padres incluida; el resto de la página no cambia).
- [x] "Vincular otro padre" abre el modal overlay sin navegación; grep reporta 0 matches de `link-parent` en `app/`.
- [x] El modal es fiel a `vincular-padre.dc.html` a 1280px: tarjeta 480px `#FBF4EC` radio 24px, header con "Vincular padre" (Fredoka 18px) + "a {nombre}" 13px + botón X `#F0E6D8`/`#94887B`, banner `#E3ECFB` con texto `#3F5694`, inputs borde 1.5px `#EADFD0` radio 14px.
- [x] Campos exactos: NOMBRE DEL PADRE/MADRE con placeholder "Ej. Diego Fernández"; EMAIL `type="email"` con placeholder "correo@ejemplo.com"; chips Mamá/Papá/Tutor/a con "Mamá" activa al abrir (borde `#9FB8EC`, fondo `#CCD8F4`, texto `#4E72C8`) y las otras dos inactivas.
- [x] El recuadro amarillo (`#FBF1D6`, borde dashed `#E6D08A`) muestra un código de 5 caracteres Fredoka 34px tracking 7px `#8A7234` + "Vence en 7 días"; el código difiere entre dos aperturas consecutivas.
- [x] "Enviar invitación" está deshabilitado con nombre vacío o email sin formato válido (p.ej. "diego@"), y se habilita solo con ambos válidos.
- [x] Enviar con datos válidos cierra el modal y agrega al padre a "PADRES VINCULADOS" con su inicial, avatar ciclado, línea "{parentesco} · invitación enviada" y badge "PENDIENTE" (`#F7E7A6`/`#9A7B1E`).
- [x] El botón X, el clic en el fondo oscuro y la tecla Escape cierran el modal sin agregar nada; al reabrir los campos están limpios y "Mamá" vuelve a estar activa.
- [x] Recargar `/kids/[id]` restaura la lista original de padres (el agregado desaparece).
- [x] 0 errores en consola del navegador en `/kids/[id]` con el modal abierto y cerrado.

## Decisiones

- **Sí:** modal client-side desde el botón "Vincular otro padre". **No:** ruta `/kids/[id]/link-parent` (revierte la decisión provisional de SPEC 02; era un link 404).
- **Sí:** "Enviar invitación" agrega en memoria un `Parent` con `status: "pending"` — decisión del usuario; reutiliza el modelo y los estilos de estado existentes, así que la fila es indistinguible de un pendiente "real".
- **Sí:** solo la tarjeta "PADRES VINCULADOS" pasa a client (`LinkedParentsCard`); la página sigue siendo server — decisión del usuario; el resto del detalle no necesita estado.
- **Sí:** submit deshabilitado hasta nombre + email válidos (regex básica), sin mensajes de error inline — decisión del usuario, consistente con SPEC 04.
- **Sí:** código generado al abrir (5 caracteres `A-Z0-9`), efímero y sin historial — decisión del usuario; imita al backend futuro sin estado extra.
- **Sí:** "Mamá" preseleccionada — decisión del usuario, fiel al mockup; PARENTESCO siempre es válido y no requiere validación (igual que SALA en SPEC 04).
- **Sí:** avatar del padre agregado ciclando la paleta de padres del mockup (`#C9B6E8`, `#A9C7E8`, `#B9DEC4`, `#F4B8CC`, `#F4DC8E`, tinta blanca) — decisión del usuario.
- **Sí:** el banner usa el primer nombre del niño ("el feed de Mateo") porque el mockup lo escribe así; el header usa el nombre completo ("a Mateo Fernández").
- **Sí:** header con botón X (sin "Cancelar"/"Guardar") y tarjeta de 480px — fiel al mockup; difiere del `AddKidModal` a propósito.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La regex de email acepta direcciones que un backend real rechazaría | Aceptado; es validación "suficiente" para el front, el backend repetirá la validación en su spec. |
| El padre agregado se pierde al recargar y no se refleja en `/kids` | Aceptado por decisión del usuario (misma limitación que SPEC 04); cuando llegue el backend el swap es directo porque la fila ya consume el tipo `Parent`. |

## Lo que **no** está en esta spec

- Envío real de correos, backend y persistencia.
- Historial y caducidad real de códigos de invitación.
- Reflejar los padres agregados en la lista `/kids`.
- Activación de la cuenta del padre (SPEC 03) conectada a este flujo.
- Edición del niño y "Resumen del día".
- Focus trap completo y bloqueo de scroll del body.

Cada una de esas, si llega, va en su propia spec.
