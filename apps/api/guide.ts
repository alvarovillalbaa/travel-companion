import { randomUUID } from 'node:crypto'
import { Budget, opaque } from '../../packages/domain/budget.ts'
import { identity, place, Problem, text } from '../../packages/domain/guide.ts'
import type { Area, Finding, Place, Visit } from '../../packages/domain/guide.ts'
import { candidates, area } from '../../packages/places/search.ts'
import { inspect, simulated } from '../../packages/research/research.ts'
import type { Document, Answer, Request } from '../../packages/research/research.ts'

type Context = { visit: Visit; turn: number; expires: number }
type Lookup = { answer: Answer; cached: boolean }
type Switches = { places: boolean; research: boolean }

export class Guide {
  budget: Budget
  archive: Document[]
  switches: Switches
  provider: ReturnType<typeof simulated>
  sessions = new Map<string, Context>()
  shared = new Map<string, Answer>()
  active = new Map<string, Promise<Lookup>>()
  timeoutMs = 12_000
  stats = { searches: 0, lookups: 0, cacheHits: 0, elapsedMs: 0, stale: 0, failures: 0 }
  constructor(budget: Budget, archive: Document[], switches: Switches = { places: true, research: true }) {
    this.budget = budget
    this.archive = archive
    this.switches = switches
    this.provider = simulated(archive)
  }
  lookup(owner: string, input: any, key: string) {
    if (!this.switches.places) throw new Problem(503, 'Escribe el nombre, la ciudad y el país.')
    const query: string | Area = input?.area ? area(input.area) : text(input?.query, 300)
    this.budget.reserve(owner, opaque(key), 1)
    this.stats.lookups++
    const list = candidates(this.archive, query)
    this.budget.settle(owner, opaque(key), 1)
    return list
  }
  confirm(owner: string, value: Place) {
    const generation = (this.sessions.get(owner)?.visit.generation ?? 0) + 1
    const visit = { id: randomUUID(), generation, place: place(value) }
    this.sessions.set(owner, { visit, turn: 0, expires: this.budget.clock() + 30 * 60_000 })
    return visit
  }
  purge() {
    this.budget.purge()
    const now = this.budget.clock()
    for (const [k, v] of this.sessions) if (now >= v.expires) this.sessions.delete(k)
    for (const [k, v] of this.shared) if (now >= v.until) this.shared.delete(k)
  }
  async search(owner: string, input: any, key: string, signal?: AbortSignal): Promise<Finding> {
    const ctx = this.sessions.get(owner)
    if (
      !ctx ||
      ctx.visit.id !== input?.id ||
      ctx.visit.generation !== input?.generation ||
      this.budget.clock() >= ctx.expires
    )
      throw new Problem(409, 'Confirma el lugar de nuevo.')
    const question = input.question == null || input.question === '' ? '' : text(input.question, 240)
    const turn = ++ctx.turn
    const current = () =>
      !signal?.aborted &&
      ctx === this.sessions.get(owner) &&
      ctx.turn === turn &&
      this.budget.clock() < ctx.expires
    const place = ctx.visit.place
    // Compartir exclusivamente lugares públicos del archivo. No guardar preguntas ni entradas manuales.
    const publicStop = !question && this.archive.some((d) => identity(d.place) === identity(place))
    const cacheKey = JSON.stringify([identity(place), 'es', 'visita'])
    const pendingKey = opaque(JSON.stringify([owner, ctx.visit.id, cacheKey, question]))
    let work = this.active.get(pendingKey)
    if (!work) {
      work = this.resolve(owner, place, question, key, publicStop ? cacheKey : undefined)
      this.active.set(pendingKey, work)
    }
    let result: Lookup
    try {
      result = await work
    } finally {
      if (this.active.get(pendingKey) === work) this.active.delete(pendingKey)
    }
    if (!current()) {
      this.stats.stale++
      throw new Problem(409, 'La visita ha cambiado.')
    }
    this.budget.available(owner)
    const { answer, cached } = result
    if (publicStop && !cached && answer.passages.every((p) => p.save)) this.shared.set(cacheKey, answer)
    return { visit: ctx.visit, status: answer.status, passages: answer.passages, cached }
  }
  private async resolve(
    owner: string,
    place: Place,
    question: string,
    key: string,
    cacheKey?: string,
  ): Promise<Lookup> {
    const saved = cacheKey && this.shared.get(cacheKey)
    const start = this.budget.clock()
    if (saved && saved.until > start) {
      this.stats.cacheHits++
      return { answer: saved, cached: true }
    }
    if (!this.switches.research) throw new Problem(503, 'La investigación está desactivada.')
    this.budget.reserve(owner, opaque(key), 3)
    this.stats.searches++
    let timer: ReturnType<typeof setTimeout> | undefined
    const request: Request = { place, question, tools: [{ type: 'web_search' }], tool_choice: 'required' }
    try {
      const result = await Promise.race([
        this.provider(request),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Tiempo agotado')), this.timeoutMs)
        }),
      ])
      // Incluso una respuesta descartada ha consumido una búsqueda simulada.
      this.budget.settle(owner, opaque(key), 2)
      const answer = inspect(request, result, this.budget.clock())
      return { answer, cached: false }
    } catch {
      this.stats.failures++
      throw new Problem(503, 'No se ha podido comprobar la información.')
    } finally {
      clearTimeout(timer)
      this.stats.elapsedMs += this.budget.clock() - start
    }
  }
}
