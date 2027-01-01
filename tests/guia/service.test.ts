import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { Budget, opaque } from '../../packages/domain/budget.ts'
import { Guide } from '../../apps/api/guide.ts'
import { createApp } from '../../apps/api/server.ts'
import { readArchive } from '../../packages/research/research.ts'

test('el operador local identifica y concilia una reserva tras un cierre perdido', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'travel-test-'))
  t.after(() => rmSync(dir, { recursive: true }))
  mkdirSync(join(dir, '.local'))
  const file = join(dir, '.local/pases.sqlite')
  let now = 0
  const b = new Budget(file, 240, () => now)
  const pass = b.owner(b.redeem(b.issue()))
  const action = opaque('clave')
  b.reserve(pass, action, 3)
  now = 16000
  assert.throws(() => b.reserve(pass, opaque('otra'), 1), { status: 503 })
  b.db.close()
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [resolve('apps/api/reconcile.ts'), ...args], { cwd: dir, encoding: 'utf8' })
  assert.deepEqual(JSON.parse(run().stdout), [{ pass, action, opened: 0, reserved: 3 }])
  assert.notEqual(run(pass, action, '4').status, 0)
  assert.notEqual(run(pass, action, '').status, 0)
  assert.equal(run(pass, action, '2').status, 0)
  assert.match(run(pass, action, '2').stdout, /Ya estaba/)
  assert.notEqual(run(pass, action, '1').status, 0)
  assert.deepEqual(JSON.parse(run().stdout), [])
  const restored = new Budget(file, 240, () => now)
  assert.equal(restored.available(pass), 22)
  restored.reserve(pass, opaque('otra'), 1)
  restored.db.close()
})

test('origen, pase, referencias y límites se exigen desde la API local', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'travel-test-'))
  writeFileSync(join(dir, 'index.html'), 'Prueba')
  const b = new Budget(':memory:')
  const docs = readArchive(JSON.parse(readFileSync('examples/archivo.json', 'utf8')))
  const guide = new Guide(b, docs)
  const app = createApp(guide, dir)
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
    b.db.close()
    rmSync(dir, { recursive: true })
  })
  const address = app.address()
  assert.ok(address && typeof address !== 'string')
  const origin = 'http://127.0.0.1:' + address.port
  const post = (route: string, data: object, extra: Record<string, string> = {}) =>
    fetch(origin + '/api/' + route, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'content-type': 'application/json', origin, 'idempotency-key': 'clave', ...extra },
    })
  const code = b.issue(3)
  const source = origin + '/fuentes/' + docs[0].id
  assert.equal((await fetch(source)).status, 401)
  assert.equal((await post('places', { query: 'faro' })).status, 401)
  assert.equal((await post('passes/redeem', { code }, { origin: 'https://example.org' })).status, 403)
  assert.equal((await post('passes/redeem', { code: 'x'.repeat(5000) })).status, 413)
  const login = await post('passes/redeem', { code })
  assert.equal(login.status, 200)
  assert.equal((await post('passes/redeem', { code })).status, 401)
  const header = login.headers.get('set-cookie')!
  assert.match(header, /HttpOnly; SameSite=Strict/)
  const cookies = login.headers.getSetCookie()
  assert.equal(cookies.length, 3)
  assert.match(cookies[0], /Path=\/api\/;/)
  assert.match(cookies[1], /Path=\/fuentes\/;/)
  assert.match(cookies[2], /^visita=; .*Path=\/; Max-Age=0$/)
  const cookie = header.split(';')[0]
  assert.deepEqual((await post('status', {}, { cookie })).headers.getSetCookie(), cookies)
  const ref = await fetch(source, { headers: { cookie } })
  assert.equal(ref.status, 200)
  assert.match(ref.headers.get('content-type')!, /text\/plain/)
  assert.equal(ref.headers.get('cache-control'), 'no-store')
  assert.equal((await post('places', { query: 'faro' }, { cookie })).status, 200)
  assert.equal((await post('places', { query: 'faro' }, { cookie })).status, 409)
  const confirmed = await post('visits', { place: docs[0].place }, { cookie })
  const visit = (await confirmed.json()).value
  const error = await post('research', visit, { cookie, 'idempotency-key': 'otra' })
  assert.equal(error.status, 429)
  assert.equal((await error.json()).available, 2)
  assert.equal(guide.stats.searches, 0)
})
