import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { preview } from '../../packages/domain/backup.ts'
import { visible } from '../../packages/domain/field.ts'

const row = { id: 'trip-1', stop: 'Ella', note: 'Cinta', savedAt: 100, source: 'phone' as const }
const raw = (...entries: unknown[]) =>
  JSON.stringify({ schema: 'travel/v1', exportedAt: new Date().toISOString(), entries })
test('previsualiza y calcula conflictos sin modificar lo que hay', () => {
  const local = [row]
  const copy = preview(raw(row, { ...row, id: '2' }), local)
  assert.equal(copy.duplicates, 1)
  assert.deepEqual(local, [row])
  assert.throws(() => preview(raw(row, row), []))
})
test('una entrada inválida invalida la copia completa', () => {
  for (const bad of [
    { stop: '' },
    { quest: 'constructor' },
    { reference: { page: -1, title: 'a' } },
    { picture: { jpeg: 'https://example.org/a.jpg', signature: [] } },
    { savedAt: null },
    { note: [] },
    { unlock: 'fecha' },
  ])
    assert.throws(() => preview(raw(row, { ...row, id: '2', ...bad }), []))
  assert.throws(() => preview('{"schema":"travel/v2"}', []))
})
test('la hora de apertura se conserva al cambiar de país', () => {
  const unlock = Date.parse('2027-01-22T09:00:00+05:30')
  const [entry] = preview(raw({ ...row, unlock }), []).entries
  assert.equal(visible(entry, Date.parse('2027-01-22T04:29:59+01:00')), false)
  assert.equal(visible(entry, Date.parse('2027-01-22T04:30:00+01:00')), true)
})

test('una referencia privada o hipótesis mal formada no se reintroduce', () => {
  for (const extra of [
    { reference: { title: 'Enlace', page: 12, url: 'https://example.org' } },
    { hypothesis: { candidate: [], detail: 'dato' } },
  ])
    assert.throws(() => preview(raw({ ...row, ...extra }), []))
})

import { capsuleInstant, localMinute } from '../../packages/domain/capsule.ts'

test('un borrador conserva la hora elegida al pasar de Madrid a Colombo', () => {
  const prior = process.env.TZ
  try {
    process.env.TZ = 'Europe/Madrid'
    assert.ok(Number.isNaN(capsuleInstant('2027-03-28T02:30')))
    assert.equal(capsuleInstant(''), undefined)
    const instant = capsuleInstant('2027-01-22T23:45')!
    assert.equal(instant, Date.parse('2027-01-22T22:45:00Z'))
    process.env.TZ = 'Asia/Colombo'
    assert.equal(localMinute(instant), '2027-01-23T04:15')
    assert.equal(capsuleInstant(localMinute(instant)), instant)
  } finally {
    if (prior === undefined) delete process.env.TZ
    else process.env.TZ = prior
  }
})
