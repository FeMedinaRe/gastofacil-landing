// Compara las tarjetas de planes de public/index.html con el catálogo de la API.
// También revisa la tasa de IVA y el formato de la UF, si la API ya los publica.
// Uso: node scripts/check-plans.mjs [index.html]   (PLANS_URL y UF_URL permiten usar otra fuente)
import { readFile } from 'node:fs/promises'

const PLANS_URL = process.env.PLANS_URL ?? 'https://gastofacil-backend.femedinare.workers.dev/api/plans'
const UF_URL = process.env.UF_URL ?? new URL('indicators/uf', PLANS_URL).href
const REGISTER_URL = 'https://gastofacil.femedinare.tech/register'
const file = process.argv[2] ?? new URL('../public/index.html', import.meta.url)

const text = (html = '') => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const uf = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 })

const response = await fetch(PLANS_URL, { signal: AbortSignal.timeout(15_000) })
if (!response.ok) throw new Error(`GET ${PLANS_URL} respondió ${response.status}`)
const { data: plans } = await response.json()
if (!Array.isArray(plans) || plans.length === 0) throw new Error('La API no devolvió planes')

const html = await readFile(file, 'utf8')
const cards = [...html.matchAll(/<article[^>]*data-plan="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, code, body]) => ({
  code,
  name: text(body.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]),
  price: text(body.match(/class="plan-price"[^>]*>([\s\S]*?)<\/p>/)?.[1]),
  netUf: Number(body.match(/data-net-uf="([^"]+)"/)?.[1]),
  features: [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((match) => text(match[1])),
  href: body.match(/<a[^>]*href="([^"]+)"/)?.[1],
}))

const expected = plans.map((plan) => ({
  code: plan.code,
  name: plan.name,
  price: `${uf.format(plan.monthly_price_uf)} UF ${plan.monthly_price_uf > 0 ? '+ IVA ' : ''}al mes`,
  netUf: plan.monthly_price_uf,
  features: plan.features,
  href: `${REGISTER_URL}?plan=${plan.code}`,
}))

const errors = []
const compare = (label, actual, wanted) => {
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
    errors.push(`${label}\n    landing: ${JSON.stringify(actual)}\n    API:     ${JSON.stringify(wanted)}`)
  }
}

compare('planes y orden', cards.map((card) => card.code), expected.map((plan) => plan.code))
for (const plan of expected) {
  const card = cards.find((candidate) => candidate.code === plan.code)
  if (!card) continue
  for (const key of ['name', 'price', 'netUf', 'features', 'href']) compare(`${plan.code}: ${key}`, card[key], plan[key])
}

// `pricing` se agrega a /api/plans junto con el endpoint de la UF
const vatRate = Number(html.match(/data-vat-rate="([^"]+)"/)?.[1])
for (const plan of plans) {
  if (plan.pricing) compare(`${plan.code}: tasa de IVA`, vatRate, plan.pricing.vat_rate)
}

// Sin UF la landing oculta los pesos, así que no responder solo es un aviso. Un formato distinto sí es un error.
const ufResponse = await fetch(UF_URL, { signal: AbortSignal.timeout(15_000) }).catch((error) => error)
if (!ufResponse.ok) {
  console.warn(`Aviso: GET ${UF_URL} no está disponible (${ufResponse.status ?? ufResponse.message}); la landing no muestra pesos`)
} else {
  const indicator = await ufResponse.json().catch(() => null)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(indicator?.date) || !(typeof indicator.value_clp === 'number' && indicator.value_clp > 0)) {
    errors.push(`formato de ${UF_URL}: ${JSON.stringify(indicator)}`)
  }
}

if (errors.length > 0) {
  console.error(`La landing no coincide con ${PLANS_URL}:\n- ${errors.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log(`Planes al día con la API: ${expected.map((plan) => `${plan.name} (${plan.price})`).join(', ')}`)
}
