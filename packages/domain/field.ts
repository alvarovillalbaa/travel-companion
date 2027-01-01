import { normalize } from './guide.ts'

export const quests = {
  story: ['Historia', 'Busca una inscripción y anota qué fecha aparece. ¿Qué te gustaría comprobar?'],
  design: ['Diseño', 'Encuentra un detalle que facilite el paso a otra persona. Describe cómo funciona.'],
  sounds: ['Sonido', 'Escucha un minuto sin grabar. Describe tres sonidos que te sitúen en este lugar.'],
  language: ['Idioma', 'Busca una palabra que no conocías en un cartel y anota lo que crees que significa.'],
  engineering: ['Ingeniería', 'Encuentra un mecanismo y explica qué se mueve y qué lo sujeta.'],
} as const

export type Quest = keyof typeof quests
export const sriLanka: { stop: string; prompts: Partial<Record<Quest, string>> }[] = [
  {
    stop: 'Colombo',
    prompts: {
      language: 'Busca dos formas de escribir Colombo en señales. ¿Qué pistas te ayudan a reconocerlas?',
      engineering: 'Observa un cruce desde la acera. ¿Qué separa los flujos de peatones y vehículos?',
    },
  },
  {
    stop: 'Weligama',
    prompts: {
      sounds: 'Si estás junto al mar, escucha tres olas. Describe el ritmo sin grabar.',
      engineering: 'Si ves una tabla de surf, dibuja su perfil en el aire. ¿Qué crees que hace la punta?',
    },
  },
  {
    stop: 'Ella',
    prompts: {
      design: 'Busca un camino en pendiente. ¿Dónde harías una pausa y qué cambiarías para facilitarla?',
      engineering: 'Si ves una ladera, sigue con la mirada el recorrido que haría el agua al llover.',
    },
  },
]

export function missionPrompt(stop: string, quest: Quest) {
  const name = normalize(stop)
  const place = sriLanka.find((item) => normalize(item.stop) === name)
  return place?.prompts[quest] ?? quests[quest][1]
}

export type Picture = { jpeg: string; signature: number[] }
export type Keepsake = {
  id: string
  savedAt: number
  stop: string
  note: string
  picture?: Picture
  reference?: Reference
  hypothesis?: Clue
  unlock?: number
  quest?: Quest
  source: 'phone' | 'wearable'
  capturedAt?: number
}

export function progress(items: Keepsake[], stop: string) {
  return new Set(
    items.flatMap((item) =>
      item.quest && normalize(item.stop.trim()) === normalize(stop.trim()) ? [item.quest] : [],
    ),
  )
}

export function visible(item: Keepsake, now: number) {
  return item.unlock === undefined || item.unlock <= now
}

// Compare small RGB grids. Flat images and close ties cannot identify an object.
export function matchPhoto(signature: number[], items: Keepsake[], now: number) {
  if (signature.length !== 8 * 8 * 3 || !signature.every(Number.isFinite)) return
  const luminance = signature
    .filter((_, n) => n % 3 === 0)
    .map((r, n) => (r + 2 * signature[3 * n + 1] + signature[3 * n + 2]) / 4)
  if (Math.max(...luminance) - Math.min(...luminance) < 38) return
  const ranked = items
    .flatMap((item) => {
      const grid = item.picture?.signature
      if (!visible(item, now) || !grid || signature.length !== grid.length) return []
      const difference = grid.reduce((s, v, i) => s + Math.abs(v - signature[i]), 0) / grid.length
      return Number.isFinite(difference) && difference <= 20 ? [{ item, difference }] : []
    })
    .sort((a, b) => a.difference - b.difference)
  if (!ranked.length || (ranked[1] && ranked[1].difference - ranked[0].difference < 4)) return
  return ranked[0].item
}

export type Clue = { candidate: string; detail: string }
export type Reference = { title: string; page: number }
export function articleUrl(page: number) {
  return Number.isSafeInteger(page) && page > 0 ? 'https://es.wikipedia.org/?curid=' + page : undefined
}
