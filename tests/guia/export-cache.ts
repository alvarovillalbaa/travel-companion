import { strict as assert } from 'node:assert'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Guide } from '../../apps/api/guide.ts'
import { Budget } from '../../packages/domain/budget.ts'
import { identity } from '../../packages/domain/guide.ts'
import { readArchive } from '../../packages/research/research.ts'

// Siempre fuera del servidor y del código web. Reloj fijo para comparar dos
// exportaciones de una misma compilación sin alterar la identidad de la caché.
const [archive, folder] = process.argv.slice(2)
const docs = readArchive(JSON.parse(readFileSync(archive, 'utf8')))
const places = new Map(docs.map(({ place }) => [identity(place), place]))
assert.ok(places.size, 'La simulación no contiene identidades para investigar')
const quota = places.size * 3
const budget = new Budget(':memory:', quota, () => Date.UTC(2026, 11, 30))
try {
  const guide = new Guide(budget, docs)
  const owner = budget.owner(budget.redeem(budget.issue(quota)))
  function exportCache(file: string) {
    writeFileSync(join(folder, file), JSON.stringify([...guide.shared.entries()], null, 2))
  }
  assert.equal(guide.shared.size, 0)
  exportCache('inicial.json')
  let index = 0
  for (const place of places.values()) {
    const visit = guide.confirm(owner, place)
    const result = await guide.search(owner, visit, 'buscar-' + index)
    assert.equal(result.cached, false)
    assert.equal(result.status, 'supported')
    assert.ok(result.passages.length)
    const repeated = await guide.search(owner, visit, 'repetir-' + index)
    assert.equal(repeated.cached, true)
    assert.deepEqual(repeated.passages, result.passages)
    index++
  }
  assert.equal(guide.shared.size, places.size)
  assert.equal(guide.stats.cacheHits, places.size)
  exportCache('visitas.json')
  console.log('Caché exportada con %d lugares y %d aciertos.', places.size, guide.stats.cacheHits)
} finally {
  budget.db.close()
}
