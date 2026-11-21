# Octavio Skiaffos — portafolio

Sitio fotográfico con galerías por categoría y formulario de cotización.
Corre en Cloudflare Workers (OpenNext), con D1 para contenido y R2 para fotos.

## Estructura

```
src/app/            rutas (App Router): home, /gallery, /[category], /[category]/[session], /media/[...key], /api/health
src/components/     layout/ (navbar, cursor, shell) · intro/ (loader) · home/ · ui/ · forms/
src/lib/            consultas D1 (content.ts) y URLs de fotos (media.ts)
src/types/          tipos globales de Cloudflare (bindings DB y PHOTOS)
migrations/         esquema D1 (SQL versionado)
seed/               contenido inicial generado (content.sql) y manifest de fotos
scripts/            build-seed.py (genera seed desde el HTML original) · upload-photos.py (WebP → R2)
public/             favicon e imágenes estáticas
```

## Comandos

```bash
npm run dev          # Next.js (no usa el runtime de Workers)
npm run cf:build     # build para Workers
npx wrangler dev --port 8797   # probar el runtime de Workers en local (tras cf:build)
npm run cf:deploy    # build + deploy
```

Base de datos:

```bash
npx wrangler d1 migrations apply octavio-skiaffos-db --local    # o --remote
npx wrangler d1 execute octavio-skiaffos-db --local --file seed/content.sql
```
