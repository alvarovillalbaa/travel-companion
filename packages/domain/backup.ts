import { articleUrl, quests } from './field.ts'
import type { Keepsake } from './field.ts'

export const limit = 64 * 1024 * 1024
export type Backup = { schema: 'travel/v1'; exportedAt: string; entries: Keepsake[] }
const instant = (v: unknown) =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= 8640000000000000
const text = (v: unknown, n: number) => typeof v === 'string' && v.length <= n
const fields = (o: object, names: string[]) => Object.keys(o).every((k) => names.includes(k))

export function checkEntry(x: Keepsake) {
  const p = x?.picture,
    r = x?.reference,
    clue = x?.hypothesis
  if (
    !x ||
    !fields(x, [
      'id',
      'source',
      'savedAt',
      'stop',
      'note',
      'picture',
      'reference',
      'unlock',
      'quest',
      'capturedAt',
      'hypothesis',
    ]) ||
    !text(x.id, 128) ||
    !/^[a-zA-Z0-9_-]+$/.test(x.id) ||
    !instant(x.savedAt) ||
    !text(x.stop, 150) ||
    !x.stop.trim() ||
    !text(x.note, 600) ||
    !(p || x.note.trim()) ||
    !['phone', 'wearable'].includes(x.source) ||
    (x.quest !== undefined && (typeof x.quest !== 'string' || !Object.hasOwn(quests, x.quest))) ||
    (x.unlock !== undefined && !instant(x.unlock)) ||
    (x.capturedAt !== undefined && !instant(x.capturedAt)) ||
    (r !== undefined &&
      (!r || !fields(r, ['title', 'page']) || !text(r.title, 180) || !articleUrl(r.page))) ||
    (clue !== undefined &&
      (!clue ||
        !fields(clue, ['candidate', 'detail']) ||
        !text(clue.candidate, 100) ||
        !text(clue.detail, 400))) ||
    (p !== undefined &&
      (!p ||
        !fields(p, ['jpeg', 'signature']) ||
        !text(p.jpeg, 4_000_000) ||
        !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(p.jpeg) ||
        !Array.isArray(p.signature) ||
        p.signature.length !== 192 ||
        !p.signature.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)))
  ) {
    throw Error('Hay un recuerdo o un adjunto inválido.')
  }
}

export function preview(raw: string, local: Keepsake[]) {
  if (raw.length > limit) throw Error('La copia supera 64 MiB.')
  const data: Backup = JSON.parse(raw)
  if (
    data?.schema !== 'travel/v1' ||
    !Array.isArray(data.entries) ||
    typeof data.exportedAt !== 'string' ||
    !Number.isFinite(Date.parse(data.exportedAt))
  )
    throw Error('Formato de copia desconocido.')
  const ids = new Set<string>(),
    existing = new Set(local.map((x) => x.id))
  let duplicates = 0,
    photos = 0
  for (const x of data.entries) {
    checkEntry(x)
    if (ids.has(x.id)) throw Error('Identificador repetido dentro de la copia.')
    ids.add(x.id)
    if (existing.has(x.id)) duplicates++
    if (x.picture) photos++
  }
  return { entries: data.entries, duplicates, photos, exportedAt: data.exportedAt }
}
