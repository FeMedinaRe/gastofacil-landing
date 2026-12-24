# CLAUDE.md — gastofacil-landing

Landing informativa de GastoFácil. **Sitio 100% estático**: HTML, CSS y JS sin framework,
dependencias ni build. No hay `package.json`, D1, migraciones, seed ni secretos en este repo.

## Mapa

- `public/index.html` — contenido, metadatos, tarjetas de planes y script de tema en `<head>`
- `public/styles.css` — estilos y tokens Obsidian (oscuro) / Cloud (claro)
- `public/script.js` — selector de tema, menú móvil, pesos según la UF, año
- `public/` — además `favicon.svg`, `og-image.png` (1200×630), `fonts/` (Geist local)
- `scripts/check-plans.mjs` — compara las tarjetas de planes con `GET /api/plans`
- `wrangler.jsonc` — Worker `gastofacil-landing`, solo assets de `public/`
- `.github/workflows/ci.yml` — CI (PR, push a `main` y diario), Node 22

## Comandos

No hay instalación, tests unitarios, lint, typecheck ni build. Lo que corre CI:

```bash
node --check public/script.js
node scripts/check-plans.mjs   # usa la red: API de producción
```

`PLANS_URL` y `UF_URL` permiten usar otra fuente; acepta otro `index.html` como argumento.

## Local

```bash
python3 -m http.server 8000 -d public > /tmp/landing-http.log 2>&1 &
echo $! > /tmp/landing-http.pid
# http://localhost:8000
kill "$(cat /tmp/landing-http.pid)"
```

Detén procesos por PID; **nunca `pkill -f`**. No requiere variables de entorno.

## Despliegue

- Cloudflare Workers Builds despliega al hacer push a `main` (dato del mantenedor; se
  configura fuera del repo). Un merge a `main` es una publicación.
- URL pública: https://gastofacil-landing.femedinare.workers.dev
- App: https://gastofacil.femedinare.tech
- API: https://gastofacil-backend.femedinare.workers.dev

## Convenciones

- Commits convencionales en español (`feat:`, `fix(scope):`, `docs:`), con `Closes #n`
  cuando resuelven un issue.
- Textos de la interfaz en español (`es-CL`).
- Colores: solo en los tokens de `public/styles.css`, con los mismos nombres y valores que
  `gastofacil-frontend` (`src/index.css`).
- No silenciar linters con `eslint-disable`.

## Trampas conocidas

- Planes: la fuente es el backend (`GET /api/plans`). Si cambia el catálogo, actualiza
  `index.html` (nombre, precio, `data-net-uf`, características, `?plan=<code>`).
  El CI diario puede fallar sin que este repo haya cambiado.
- IVA en `data-vat-rate`. El redondeo de `planPesos` (`script.js`) replica el del cobro
  (backend, `src/lib/uf.ts`).
- En local no se ven los pesos: `/api/indicators/uf` solo admite `LANDING_ORIGIN`.
- Los colores de `--background` están repetidos en el script del `<head>` (`theme-color`);
  la regla de tema también se repite entre ese script y `script.js`.
- Si cambia el dominio: `canonical`, `og:url`, `og:image` y `LANDING_ORIGIN` en el backend.

## Repos hermanos (si la tarea sale de la landing)

Revisados en `../backend` y `../frontend`; confirma allí antes de actuar.

- Cambios de lockfile: `npx npm@10.9.2 install` (indicación del mantenedor).
- Una sola D1, `gastofacil_db`, compartida por preview y producción: **nunca probar pagos
  en preview**, porque activan planes reales.
- Migraciones en `../backend/db/migrations/multi_tenant`: se aplican a mano, con respaldo
  previo; lee el `README.md` de esa carpeta. El respaldo tiene datos personales: no subirlo.
