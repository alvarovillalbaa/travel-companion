import { identity, normalize, Problem, text } from '../domain/guide.ts'
import type { Place, Area } from '../domain/guide.ts'

export function approximate(
  coords: Pick<GeolocationCoordinates, 'latitude' | 'longitude' | 'accuracy'>,
): Area {
  if (!(coords.accuracy >= 0 && coords.accuracy <= 300))
    throw new Problem(400, 'La posición es imprecisa. Escribe el lugar o pide otra muestra.')
  return area({ lat: Number(coords.latitude.toFixed(3)), lon: Number(coords.longitude.toFixed(3)) })
}

export function area(input: any): Area {
  if (
    !input ||
    Object.keys(input).sort().join() !== 'lat,lon' ||
    !Number.isFinite(input.lat) ||
    !Number.isFinite(input.lon) ||
    Math.abs(input.lat) > 90 ||
    Math.abs(input.lon) > 180 ||
    [input.lat, input.lon].some((v) => Number(v.toFixed(3)) !== v)
  )
    throw new Problem(400, 'Usa solo una zona aproximada.')
  return { lat: input.lat, lon: input.lon }
}

function metres(a: Area, b: Area) {
  const rad = Math.PI / 180
  const d =
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((a.lon - b.lon) * rad) / 2) ** 2
  return 12_742_000 * Math.asin(Math.sqrt(Math.min(1, d)))
}

export function candidates(entries: { place: Place; area?: Area }[], query: string | Area): Place[] {
  const ranked = new Map<string, { place: Place; score: number }>()
  const tokens = typeof query === 'string' ? normalize(text(query, 300)).split(/[ ,]+/u) : []
  for (const entry of entries) {
    const p = entry.place
    let score = Infinity
    if (typeof query === 'string') {
      const label = normalize([p.name, p.city, p.country].join(' '))
      if (tokens.some(Boolean) && tokens.every((t) => label.includes(t)))
        score = label.startsWith(tokens[0]) ? 0 : 1
    } else if (entry.area) score = metres(entry.area, query)
    if (score <= 300) ranked.set(identity(p), { place: p, score })
  }
  return [...ranked.values()]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((r) => r.place)
}
