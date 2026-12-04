# SPEC 03 — Login `/auth/login` y activación de cuenta `/auth/activate`

> **Estado:** Implemented
> **Depende on:** SPEC 01
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar `references/pantallas/login.dc.html` como `/auth/login` (sin el selector "INGRESO COMO" — decisión del usuario) y `references/pantallas/activar-cuenta.dc.html` como `/auth/activate`, visualmente idénticos a los mockups, estáticos y sin backend, reestructurando el shell con el route group `(dashboard)` para que las pantallas de auth rendericen sin sidebar.

## Contexto

SPEC 01 puso el sidebar en `app/layout.tsx` (raíz), así que toda ruta nueva lo hereda; los mockups de auth son de pantalla completa. Esta spec introduce la separación real de shells: dashboard dentro de `app/(dashboard)/` (con sidebar) y auth en `app/auth/` (sin él). Ya existen directorios vacíos insinuando esa estructura (`app/(dashboard)/kids/`, `app/auth/login/`, `app/auth/activate/`); el usuario confirmó las rutas `/auth/*`, que aprovechan esos directorios. No hay backend: los formularios son decorativos, como en SPEC 01/02.

## Alcance

**Dentro:**

- Route group `app/(dashboard)/`: mover `app/page.tsx` → `app/(dashboard)/page.tsx` y `app/kids/**` → `app/(dashboard)/kids/**`; crear `app/(dashboard)/layout.tsx` con el flex de pantalla completa + `<Sidebar />` + `<main>` (tal como está hoy en el layout raíz). `app/layout.tsx` queda solo con `<html>`/`<body>`, fuentes, `bg-cream` y metadata global. `app/_components/` y `app/data/` no se mueven (imports intactos).
- `app/auth/login/page.tsx` (server): fiel a `login.dc.html` **sin** el bloque "INGRESO COMO" ni los botones Personal/Familia. Grilla de dos columnas: panel coral con logo, h1 "El día de cada niño, compartido con su familia.", párrafo y "🌿 Guardería Sala Soles" (con los dos círculos decorativos); formulario con "Iniciar sesión" / "Ingresá para ver el día de hoy.", labels EMAIL (defaultValue `caro@opendaycare.com`) y CONTRASEÑA (placeholder `••••••••`), "¿Olvidaste tu contraseña?" como texto no funcional, botón → `/` y "¿Te invitó la guardería? **Activá tu cuenta**" → `/auth/activate`.
- `app/auth/activate/page.tsx` (server): fiel a `activar-cuenta.dc.html` — ícono de sol, "Bienvenida a OpenDayCare", tarjeta de invitación (avatar "M" azul, "Te invitaron a seguir a / **Mateo · Sala Soles**"), CÓDIGO DE INVITACIÓN (`7K4P9`, Fredoka con tracking), EMAIL (`lucia.fernandez@gmail.com`), CREAR CONTRASEÑA, checkbox de consentimiento ("Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la app."), botón "Activar mi cuenta" → `/` y "¿Ya tenés cuenta? **Iniciar sesión**" → `/auth/login`.
- `app/auth/_components/ConsentCheckbox.tsx` (`"use client"`): único estado de la spec; arranca marcado como el mockup y alterna al click.
- Actualizar el logout del sidebar: `/login` → `/auth/login`.
- Tokens nuevos en `app/globals.css`: fondo auth `#FBF4EC`, gradiente branding `#F6A98E→#F2937A→#EC7E62`, borde de input `#EADFD0`, placeholder `#B6A99B`, consentimiento (`#FBF1D6` / `#8A7234` / check `#5FB97E`), sombra del ícono. Reutilizar los existentes (`muted-dark`, `nav-inactive`, `coral-dark`, `cta-from/to`, `child/child-ink`, `accent`).
- Metadata por página: "Iniciar sesión · OpenDayCare" y "Activar cuenta · OpenDayCare".
- Responsive: en <768px el login oculta el panel de branding y centra el formulario; activate ya funciona en móvil tal cual (columna única con padding 40px→24px).

**Fuera de alcance (para specs futuras):**

- Autenticación real (sesión, logout funcional, validación de credenciales, códigos de invitación reales).
- "¿Olvidaste tu contraseña?" funcional (ruta `/forgot-password`).
- Feeds por rol (`familia-feed`) — el CTA va a `/` por decisión del usuario.
- Backend/DB, envío de invitaciones.
- Responsive más allá de lo descrito.

## Modelo de datos

Ninguno nuevo. Sin DB ni estructuras: son pantallas estáticas de template. El único estado es el boolean del checkbox, local a `ConsentCheckbox`.

## Plan de implementación

1. **Docs.** Leer `node_modules/next/dist/docs/` sobre route groups, layouts anidados y metadata antes de reestructurar (versión de Next con cambios; `npm run build` es el type gate, incl. `LayoutProps` tipados).
2. **Route group.** Crear `app/(dashboard)/layout.tsx` (flex + Sidebar + main), mover `page.tsx` y `kids/**` al grupo y simplificar `app/layout.tsx`. Verificación manual: `/` y `/kids` idénticos a antes, sin sidebar en URLs nuevas/rotas.
3. **Tokens.** Agregar los tokens de auth a `globals.css`.
4. **Login.** Crear `app/auth/login/page.tsx`; comparación lado a lado con `login.dc.html` (sin el selector de rol).
5. **Activate.** Crear `app/auth/_components/ConsentCheckbox.tsx` y `app/auth/activate/page.tsx`; comparación con `activar-cuenta.dc.html`.
6. **Sidebar.** Cambiar el logout a `/auth/login`.
7. **Verificación.** `npm run lint` + `npm run build`; recorrido manual de navegación login ↔ activate → `/` → logout → login.

## Criterios de aceptación

- [x] `npm run build` y `npm run lint` pasan sin errores ni warnings nuevos.
- [x] `/` y `/kids` siguen funcionando con sidebar, visualmente idénticos a antes del refactor (mismas URLs).
- [x] `/auth/login` y `/auth/activate` renderizan **sin sidebar**, a pantalla completa sobre fondo `#FBF4EC`.
- [x] El login **no** contiene "INGRESO COMO" ni los botones Personal/Familia.
- [x] Textos verbatim: "Iniciar sesión", "Ingresá para ver el día de hoy.", "¿Olvidaste tu contraseña?", "¿Te invitó la guardería? Activá tu cuenta", "El día de cada niño, compartido con su familia.", "Bienvenida a OpenDayCare", "Te invitaron a seguir a / Mateo · Sala Soles", "7K4P9", "Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la app.", "¿Ya tenés cuenta? Iniciar sesión".
- [x] "Iniciar sesión" y "Activar mi cuenta" navegan a `/`; los links cruzados login ↔ activate usan `next/link`; "¿Olvidaste tu contraseña?" no navega.
- [x] El checkbox arranca marcado y alterna al click; inputs decorativos con los valores del mockup.
- [x] En <768px el login oculta el panel de branding; activate se ve correcto en móvil.
- [x] A 1280px+ no hay diferencias perceptibles de color, espaciado, radios ni sombras contra ambos mockups; sin `<link>` a Google Fonts (todo vía `next/font` + tokens `@theme`).

## Decisiones

- **Sí:** rutas `/auth/login` + `/auth/activate` — elegidas por el usuario; aprovechan los directorios ya creados y agrupan auth bajo un prefijo claro. **No:** rutas planas `/login`/`/activate` (obligaba a discutir el prefijo más adelante). Costo: actualizar el link del sidebar.
- **Sí:** route group `(dashboard)` para separar shells — estructura estándar; el dashboard no cambia URLs. **No:** ocultar el sidebar por pathname (mezcla concerns y agrega JS).
- **No:** selector "INGRESO COMO" (Personal/Familia) — decisión explícita del usuario.
- **Sí:** CTAs navegan a `/` — cierra el ciclo con el logout del sidebar. **No:** botones decorativos.
- **Sí:** checkbox de consentimiento funcional (única interactividad). **No:** validación client-side de campos.
- **Sí:** "¿Olvidaste tu contraseña?" como texto no funcional — no existe ruta destino. **No:** link a un 404.
- **Sí:** metadata con título por página. **Sí:** responsive básico (branding oculto <768px), consistente con el drawer del sidebar.

## Riesgos

- El refactor del layout raíz toca rutas ya implementadas; mitigado porque el paso 2 se verifica solo antes de seguir, y los route groups no alteran URLs.
- Esta versión de Next tipa `LayoutProps` por ruta: al mover páginas al grupo los tipos inferidos cambian; verificar contra los docs empaquetados y confiar en `npm run build` como type gate.
