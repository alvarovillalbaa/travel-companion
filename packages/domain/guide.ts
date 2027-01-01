export type Place = { name: string; city: string; country: string }
export type Area = { lat: number; lon: number }
export type Visit = { id: string; generation: number; place: Place }
export type Topic = 'detalle' | 'historia'
export type Passage = {
  text: string
  topic: Topic
  title: string
  url: string
  checkedAt: number
  start: number
  end: number
  expiresAt: number
  save: boolean
}
export type Finding = {
  visit: Visit
  status: 'supported' | 'partial' | 'no_evidence'
  passages: Passage[]
  cached: boolean
}
export class Problem extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function text(value: unknown, limit = 100): string {
  if (
    typeof value !== 'string' ||
    value.length > limit ||
    !value.trim() ||
    /[\u0000-\u001f\u007f]/.test(value)
  )
    throw new Problem(400, 'Revisa los datos de la consulta.')
  return value.trim().normalize('NFC').replace(/\s+/gu, ' ')
}

export function place(input: any): Place {
  return { name: text(input?.name), city: text(input?.city), country: text(input?.country) }
}

export const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export const identity = (p: Place) =>
  JSON.stringify([p.name, p.city, p.country].map((s) => s.normalize('NFC').toLowerCase()))

// La demo solo enlaza fichas del propio archivo. Se comprueba de nuevo al leer IndexedDB.
export const safeSource = (url: string) => /^\/fuentes\/[a-z0-9-]{1,60}$/.test(url)
