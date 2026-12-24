# GastoFácil — Landing page

Sitio web informativo de **GastoFácil**, plataforma para administrar los pagos de
gastos comunes en condominios y comunidades.

- Landing pública: https://gastofacil-landing.femedinare.workers.dev
- Aplicación: https://gastofacil.femedinare.tech

## Estructura

- `public/index.html` — contenido y metadatos (`canonical`, `og:*`)
- `public/styles.css` — estilos y tokens Obsidian (oscuro) / Cloud (claro), compartidos con `gastofacil-frontend`
- `public/script.js` — selector de tema, menú móvil, equivalente en pesos y año dinámico
- `public/favicon.svg` — marca, usada como logo y favicon (la misma que en la app)
- `public/og-image.png` — imagen social de 1200×630px
- `public/fonts/` — Geist Variable (latin), servida localmente

Sitio 100% estático, sin build. Vista previa local:

```bash
python3 -m http.server 8000 -d public
```

## Planes

La fuente de nombres, precios y características es `GET /api/plans` del backend. Si
cambia el catálogo, copia los cambios en `public/index.html` y verifica con:

```bash
node scripts/check-plans.mjs
```

CI ejecuta esta comparación en cada PR y una vez al día.

Los precios son en UF + IVA (19 %, `data-vat-rate`). El navegador calcula el
equivalente en pesos con `GET /api/indicators/uf`; si no responde, esa línea se
oculta. El backend solo acepta esa consulta desde `LANDING_ORIGIN`, por lo que en
local no se ven los pesos.

## Dominio

Si la landing cambia de dominio, actualiza `canonical`, `og:url` y `og:image` en
`public/index.html`, y `LANDING_ORIGIN` en el backend.

Un proyecto de [Mastema Tech Solutions](https://mastema.tech).
