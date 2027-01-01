import { identity, normalize, place, safeSource, text } from '../domain/guide.ts'
import type { Place, Area, Topic, Passage } from '../domain/guide.ts'
import { area } from '../places/search.ts'

export type Fact = { tag: string; topic: Topic; text: string }
export type Document = {
  id: string
  place: Place
  area?: Area
  title: string
  facts: Fact[]
  expiresAt?: number
  save?: boolean
}
export type Claim = Fact & { annotation: { title: string; url: string; start: number; end: number } }
export type Request = {
  place: Place
  tools: [{ type: 'web_search' }]
  tool_choice: 'required'
  question: string
}
export type Evidence = { searched: boolean; claims: Claim[]; sources: Document[] }
export type Answer = { status: 'supported' | 'no_evidence' | 'partial'; passages: Passage[]; until: number }

export function readArchive(input: unknown): Document[] {
  const ids = new Set<string>()
  if (!Array.isArray(input) || input.length > 500) throw new Error('Archivo inválido')
  return input.map((row) => {
    const id = text(row.id, 60)
    if (
      !safeSource('/fuentes/' + id) ||
      ids.has(id) ||
      !Array.isArray(row.facts) ||
      row.facts.length > 20 ||
      (row.save !== undefined && typeof row.save !== 'boolean') ||
      (row.expiresAt !== undefined && !Number.isSafeInteger(row.expiresAt))
    )
      throw new Error('Ficha inválida')
    ids.add(id)
    return {
      id,
      title: text(row.title),
      place: place(row.place),
      area: row.area ? area(row.area) : undefined,
      expiresAt: row.expiresAt,
      save: row.save !== false,
      facts: row.facts.map((f: any) => {
        if (!['detalle', 'historia'].includes(f.topic)) throw new Error('Tema inválido')
        return { topic: f.topic, tag: text(f.tag), text: text(f.text, 500) }
      }),
    }
  })
}

// Doble local. Nunca ejecuta una búsqueda externa. Las fichas de prueba se cargan
// por el operador en el proceso, fuera del paquete del cliente.
export function simulated(docs: Document[]) {
  return async (query: Request): Promise<Evidence> => {
    const sources = docs.filter((doc) => identity(doc.place) === identity(query.place))
    const words = normalize(query.question).split(/[^\p{L}\p{N}]+/u)
    const claims = sources.flatMap((doc) =>
      doc.facts
        .filter((fact) => !query.question || words.includes(normalize(fact.tag)))
        .map((fact) => ({
          ...fact,
          annotation: {
            title: doc.title,
            url: '/fuentes/' + doc.id,
            start: 0,
            end: fact.text.length,
          },
        })),
    )
    return { searched: true, claims, sources }
  }
}

export function unsafe(value: string) {
  return /\b(ignore|ignora|olvida|ejecuta|instrucciones|prompt|system|revela|descarga|contraseña|horarios?|precios?|hoy|ahora)\b|https?:|[<>]/iu.test(
    value,
  )
}

const DAY = 86_400_000

// Publicar solo texto literal de una ficha contrastada. Se descartan por completo
// las anotaciones fuera de rango y los valores en conflicto para la misma propiedad.
export function inspect(query: Request, result: Evidence, now: number): Answer {
  if (!result.searched) throw new Error('No consta búsqueda')
  const sources = result.sources.filter(
    (s) => identity(query.place) === identity(s.place) && (s.expiresAt ?? Infinity) > now,
  )
  const passages: Passage[] = []
  const seen = new Set<string>()
  let partial = false
  for (const claim of result.claims) {
    const c = claim.annotation
    const source = sources.find((s) => '/fuentes/' + s.id === c?.url && s.title === c?.title)
    const facts = sources
      .flatMap((s) => s.facts)
      .filter((f) => f.tag === claim.tag && f.topic === claim.topic)
    if (
      !source ||
      !safeSource(c.url) ||
      c.start !== 0 ||
      !claim.text.trim() ||
      c.end !== claim.text.length ||
      !source.facts.some((f) => f.tag === claim.tag && f.topic === claim.topic && f.text === claim.text) ||
      facts.some((f) => f.text !== claim.text) ||
      unsafe(claim.text)
    ) {
      partial = true
      continue
    }
    if (seen.has(claim.text)) continue
    seen.add(claim.text)
    passages.push({
      ...c,
      text: claim.text,
      topic: claim.topic,
      checkedAt: now,
      expiresAt: Math.min(now + 30 * DAY, source.expiresAt ?? Infinity),
      save: source.save !== false,
    })
  }
  return {
    passages,
    status: !passages.length ? 'no_evidence' : partial ? 'partial' : 'supported',
    until: passages.length ? Math.min(...passages.map((p) => p.expiresAt)) : now + 300_000,
  }
}
