// Compara las tarjetas de planes de public/index.html con el catálogo de la API.
// Uso: node scripts/check-plans.mjs [index.html]   (PLANS_URL permite usar otra fuente)
import { readFile } from 'node:fs/promises'

const PLANS_URL = process.env.PLANS_URL ?? 'https://gastofacil-backend.femedinare.workers.dev/api/plans'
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
  features: [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((match) => text(match[1])),
  href: body.match(/<a[^>]*href="([^"]+)"/)?.[1],
}))

const expected = plans.map((plan) => ({
  code: plan.code,
  name: plan.name,
  price: `${uf.format(plan.monthly_price_uf)} UF al mes`,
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
  for (const key of ['name', 'price', 'features', 'href']) compare(`${plan.code}: ${key}`, card[key], plan[key])
}

if (errors.length > 0) {
  console.error(`La landing no coincide con ${PLANS_URL}:\n- ${errors.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log(`Planes al día con la API: ${expected.map((plan) => `${plan.name} (${plan.price})`).join(', ')}`)
}
