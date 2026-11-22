# Contexto del proyecto — Octavio Skiaffos (portafolio)

Lee esto antes de tocar código. Describe el estado actual y las decisiones ya tomadas.

## Qué es

Portafolio fotográfico de **Octavio Skiaffos**, con galerías por categoría, formulario de cotización y (próximamente) panel admin para un único administrador. Es un CMS a medida, **no un SaaS**. Lo desarrolla Martín Labra como regalo para Octavio; el titular de todas las cuentas y del negocio es Octavio.

## Dónde está todo

| Qué | Dónde |
|---|---|
| Proyecto nuevo (Next.js, el que se edita) | `C:\Users\Martto\Documents\octavio-skiaffos-web` |
| Sitio estático original (solo referencia, legado) | `C:\Users\Martto\Documents\OctavioSkiaffos--postfeedback-demo-1` |
| Respaldo del original | `...OctavioSkiaffos--postfeedback-demo-1_backup` |
| Especificación de auth (OTP) | `OctavioSkiaffos--postfeedback-demo-1\contexto.md` |
| Notas del feedback del cliente | `OctavioSkiaffos--postfeedback-demo-1\notas.txt` |
| Sitio desplegado | https://octavio-skiaffos-web.octavioskiaffos.workers.dev |

## Stack (decidido)

- **Next.js 16.4.6** (App Router) + TypeScript + Tailwind v4.
- **Cloudflare Workers** vía **OpenNext** (`@opennextjs/cloudflare`), plan Free.
- **D1** (SQLite) para contenido y auth. Nombre: `octavio-skiaffos-db`.
- **R2** para fotos (WebP). Bucket: `octavio-skiaffos-photos`. Binding `PHOTOS`.
- **Formspree** (plan gratis, 50 envíos/mes) para el formulario de cotización. Aún no conectado.
- **Resend** para correos de login OTP (fase 4). Plan en `contexto.md`.
- Sin Drizzle: migraciones SQL planas en `migrations/`.
- Sin Vercel (la cuenta Hobby no sirve para uso comercial).

Cuentas de Cloudflare: la de Octavio. Hay que hacer `npx wrangler login` con esa cuenta.

## Estado actual

**Hecho**
- Infra: D1 y R2 creadas y bindeadas. Migraciones `0001_content.sql` y `0002_admin_auth.sql` aplicadas en local y en remoto.
- Contenido: seed generado desde el HTML original (`scripts/build-seed.py` → `seed/content.sql`). 23 sesiones, 281 fotos, 4 categorías: commissions 38, fashion 61, playground 156, editorial 26. Aplicado en remoto.
- Fotos: convertidas a WebP (2560 px máx., q85) y subidas a R2 remoto (281, sin fallos). Copia local en el R2 de `wrangler dev`.
- Rutas públicas funcionando: `/`, `/gallery`, `/[category]`, `/[category]/[session]`, `/media/[...key]` (sirve fotos desde R2), `/api/health`.
- Home portado del original: loader con título animado, navbar, hero de 2 paneles, sección Editorial con reveal al scroll, sección Contact con card de cotización (solo presentacional, botón deshabilitado) e Instagram.
- Arreglos de estética del home: títulos a 3rem (el original los forzaba con `.font-kantumruy`), nav sin tracking negativo.
- Deploy hecho y verificado en la URL pública.
- Reorganización: componentes por capa (`layout/`, `intro/`, `ui/`, `home/`, `forms/`), tipos en `src/types/`, helpers en `src/lib/`.

**Pendiente**
- **Redesplegar** tras la reorganización: `npm run cf:build` y luego `npx wrangler deploy`. La URL pública aún tiene la estructura anterior (el contenido es el mismo).
- **Fidelidad de páginas públicas.** Las rutas funcionan con layouts genéricos. Falta igualar el diseño original de: `commissions` (masonry con lightbox), `fashion` (franja horizontal con timeline), `playground` (dos columnas con scroll), `editorial`, y los álbumes. Ver los HTML originales para el detalle.
- **Verificar visualmente** en navegador las secciones con reveal (Editorial aparecía en blanco en capturas porque se revela al hacer scroll).
- **Formulario de cotización:** conectar a Formspree cuando Octavio tenga cuenta y ID del formulario. Hoy el botón está deshabilitado.
- **Aviso de privacidad** (el formulario recoge datos personales; Formspree los guarda ~30 días).
- **Admin (fase 4):** login OTP por correo según `contexto.md` del original. Tablas `admin_users`, `admin_otp_codes`, `admin_sessions` ya existen en D1. Decisiones pendientes: librería de rate limiting (contador en D1 o binding de Cloudflare), duración de sesión (propuesta 7 días), y dónde corre el HMAC del OTP. Subida de fotos desde el panel: conversión WebP en el navegador (sharp no corre en Workers).
- **Pendientes de Octavio:** URLs de redes, "mi página" y correo nuevo (van al final); fotos a descartar y texto de la viñeta de playground (dijo que los sabe); original de `20s` sin marca de agua.
- **Pendiente de confirmar:** borrar `optimizadas_web/20s/23 copia.pdf` (sigue sin borrar).
- **Limpieza:** `.r2-staging/` (128 MB, gitignored) puede borrarse; se regenera con `scripts/upload-photos.py`. Los `npm audit` tras instalar OpenNext no se han revisado.
- **Fase 4 del plan original (opcional):** Tailwind compilado, README (ya hay uno básico), `.gitignore`. Las fotos del original no se descartan; se usan para probar borrar y agregar.

## Retomar aquí (cierre sesión 2026-11-21)

**Git**
- Repo remoto: https://github.com/MarttoDev/OS.photographer.git. Rama `main` (local renombrada de `master`).
- Último commit subido: `d86b3a2` (proyecto completo, sin `.dev.log`).
- Sin commitear desde entonces: rediseño de `/gallery` (`src/app/gallery/page.tsx`, nuevo `src/components/gallery/GalleryList.tsx`) y formulario de contacto (`src/components/forms/ContactForm.tsx`).

**Deploy**
- Desplegado: versión `b5eda64d-0fd2-4f67-940c-0139a91a09d5` con el rediseño de `/gallery`. Cuenta de Wrangler: `os.fotoadmin@gmail.com` (cuenta de Octavio).
- No desplegado: el formulario nuevo (Nombre, Número, Correo, "Cuéntame sobre tu proyecto"). Botón sigue deshabilitado hasta conectar Formspree.

**Hecho esta sesión**
- `/gallery` igualado a `gallery1.html`: sin navbar, link "← Home", sin encabezado "Gallery", hover con desplazamiento, espaciado, atenuación de los demás y foto de fondo por categoría.
- Formulario de contacto con los 4 campos pedidos.
- Comparación de estética original vs. proyecto. Diferencias pendientes:
  - Navbar: el original usa `tracking-[-3px]` en título y links; aquí es `tracking-normal`.
  - Navbar: el underline de "Contact" aparece en hover aquí; en el original no aparece.
  - Falta `scroll-smooth` en `<html>` (`src/app/layout.tsx`).
  - Sección Contact: el original es solo el título como `mailto:` más Instagram y footer. Aquí hay además formulario.
  - Imagen de fondo de Contact: original `nixi.jpg`, aquí `/images/contact-bg.webp`. Verificar que sea la misma foto.
  - Cursor: el original transiciona `width`/`height`; aquí solo `opacity`.
  - Capa de ruido del original (`.noise`, 5%) no está.
  - Etiqueta: el original dice "Vision" donde aquí sale "Editorial" (título en BD). Decidir cuál.

**Pendiente para mañana**
1. Probar en navegador el hover de `/gallery` (`http://localhost:8797/gallery`).
2. Revisar el formulario en navegador y decidir si se despliega.
3. Decidir cambios de estética de la lista de arriba.
4. Commit de `gallery` y formulario. Hacer `git push origin main` solo si Martín lo pide.

**Entorno local**
- `npx wrangler dev --port 8797` quedó corriendo en segundo plano con el build de `cf:build` previo al formulario. Si se reinicia la PC, arrancarlo otra vez.
- Para ver cambios nuevos: `npm run cf:build`, luego reiniciar `wrangler dev` (matar `workerd.exe` antes).

## Comandos

Desde `octavio-skiaffos-web`:

```bash
npm run dev                    # Next.js normal (NO usa el runtime de Workers)
npm run cf:build               # build para Workers (necesario antes de wrangler dev/deploy)
npx wrangler dev --port 8797   # runtime de Workers en local (D1 y R2 locales)
npx wrangler deploy            # publica (OpenNext)
npx tsc --noEmit               # typecheck
```

Base de datos:

```bash
npx wrangler d1 migrations apply octavio-skiaffos-db --local     # o --remote
npx wrangler d1 execute octavio-skiaffos-db --local --file seed/content.sql   # o --remote
```

Para apagar el server local: `taskkill /F /IM workerd.exe`.

## Decisiones y trampas conocidas

- **Cache Components desactivado** (`cacheComponents`, `partialPrefetching`): con ellos el home devolvía 500 "Worker hung" en Workers. OpenNext avisa que no están soportados todavía.
- **Límite de CPU Free: 10 ms por request.** No se ha medido en producción. `wrangler dev` no lo aplica. Si las rutas dinámicas fallan por CPU, el plan Paid cuesta US$5/mes.
- **Bundle:** ~1 MB gzip; el límite Free está bien.
- **R2 en dev usa emulación local.** Por eso las fotos en `wrangler dev` salen del R2 local, no del remoto. `remote: true` en el binding pide registrar `workers.dev` y falló; no lo uses.
- **Warning de OpenNext en Windows:** aparece en deploy. Hasta ahora el sitio desplegado funciona.
- **Git Bash convierte rutas que empiezan con `/`:** para curl usa `MSYS_NO_PATHCONV=1`.
- **Errores TLS transitorios** en `*.workers.dev` justo después de crear el subdominio: se resolvieron solos en minutos.
- **Migraciones y seed remotos** ya están aplicados. El seed borra y vuelve a insertar contenido; es idempotente.
- **Commits solo si Octavio o Martín lo piden.** Remoto: `origin` → https://github.com/MarttoDev/OS.photographer.git (rama `main`).
- **Nombres de sesiones** salen del slug de la página original (`20s`, `0_02_24`, `jeremmy-button`, etc.). Las sesiones de playground usan `title = slug de la página`, así que los títulos mostrados pueden ser feos; ver si hay que mapear títulos reales.

## Reglas de trabajo

- No cambies el proyecto original (`OctavioSkiaffos--postfeedback-demo-1`); solo es referencia.
- Nada de secretos en el repo ni en el chat. Tokens y claves van por `wrangler login` o `.dev.vars` (gitignored).
- Acciones que publican o modifican la BD/R2 remotas (deploy, migraciones, seed remoto, subidas) se confirman con Martín antes de ejecutarlas.
- Mantén el estilo del sitio original: negro, blanco, tipografía Zen Kaku Gothic Antique, sin decoración extra.
