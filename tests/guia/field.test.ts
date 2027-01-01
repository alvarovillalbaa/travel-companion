import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Budget } from '../../packages/domain/budget.ts'
import { matchPhoto, missionPrompt, progress, quests, sriLanka, visible } from '../../packages/domain/field.ts'
import type { Keepsake } from '../../packages/domain/field.ts'
import { fieldProviders } from '../../apps/api/field.ts'
import { Guide } from '../../apps/api/guide.ts'
import { createApp } from '../../apps/api/server.ts'

const signature = Array.from({ length: 192 }, (_, i) => (Math.floor(i / 3) % 2 ? 200 : 10))
const stop: Keepsake = {
  id: '1',
  stop: 'París',
  savedAt: 1,
  source: 'phone',
  note: 'Puente',
  quest: 'engineering',
  picture: { jpeg: 'test', signature },
}

test('solo una coincidencia nítida y abierta sugiere un recuerdo', () => {
  const hidden = { ...stop, unlock: 100 }
  assert.equal(visible(hidden, 99), false)
  assert.equal(matchPhoto(signature, [hidden], 99), undefined)
  assert.equal(matchPhoto(signature, [hidden], 100), hidden)
  assert.equal(matchPhoto(signature, [stop, hidden], 100), undefined)
  assert.equal(
    matchPhoto(
      signature.map((x) => 255 - x),
      [stop],
      1,
    ),
    undefined,
  )
  assert.equal(
    matchPhoto(
      signature.map((x) => x + 5),
      [stop],
      1,
    ),
    stop,
  )
  const flat = signature.map(() => 30)
  assert.equal(matchPhoto(flat, [{ ...stop, picture: { jpeg: 'test', signature: flat } }], 10), undefined)
  assert.equal(matchPhoto([], [stop], 1), undefined)
})

test('el progreso pertenece al lugar y no duplica misiones', () => {
  assert.deepEqual([...progress([stop, stop], '  paris ')], ['engineering'])
  assert.deepEqual([...progress([stop], 'Londres')], [])
})

test('las paradas rápidas adaptan dos retos y respetan un lugar escrito a mano', () => {
  assert.deepEqual(sriLanka.map((entry) => entry.stop), ['Colombo', 'Weligama', 'Ella'])
  for (const { stop, prompts } of sriLanka) {
    assert.equal(Object.keys(prompts).length, 2)
    assert.equal(missionPrompt('  ' + stop.toUpperCase(), 'engineering'), prompts.engineering)
    assert.equal(missionPrompt(stop, 'story'), quests.story[1])
    assert.equal(missionPrompt(stop + ' centro', 'engineering'), quests.engineering[1])
  }
})

const visionModel = { capabilities: ['completion', 'vision'], details: { format: 'gguf' } }
const show = 'http://127.0.0.1:11434/api/show'

test('rechaza alias remotos o modelos sin capacidad visual antes de enviar el JPEG', async () => {
  for (const metadata of [
    { ...visionModel, remote_host: 'https://example.invalid' },
    { ...visionModel, remote_model: 'remote' },
    { ...visionModel, capabilities: ['completion'] },
    { ...visionModel, details: {} },
    {},
  ]) {
    const calls: unknown[] = []
    const provider = fieldProviders('alias', async (url, init) => {
      calls.push([url, JSON.parse(String(init?.body)), init?.redirect])
      return Response.json(metadata)
    })
    await assert.rejects(provider.recognize('data:image/jpeg;base64,/9j/AAAA', new AbortController().signal))
    assert.deepEqual(calls, [[show, { model: 'alias' }, 'error']])
  }
})

test('el servidor limita y separa foto, hipótesis y consulta bibliográfica', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'travel-field-'))
  writeFileSync(join(dir, 'index.html'), 'prueba')
  const seen: string[] = []
  const stub = fieldProviders('local-demo', async (url, init) => {
    seen.push(String(url))
    if (url instanceof URL) {
      assert.equal(url.origin, 'https://es.wikipedia.org')
      assert.equal(url.searchParams.get('srsearch'), 'Puente')
      assert.ok(!url.href.includes('private'))
      assert.equal(init?.body, undefined)
      return Response.json({
        query: {
          search: [
            { ns: 0, pageid: 82, title: 'Puente' },
            { ns: 1, pageid: 11, title: 'Discusión' },
            { ns: 0, pageid: -1, title: 'No válida' },
          ],
        },
      })
    }
    const input = JSON.parse(String(init?.body))
    if (url === show) {
      assert.deepEqual(input, { model: 'local-demo' })
      return Response.json(visionModel)
    }
    assert.equal(url, 'http://127.0.0.1:11434/api/generate')
    assert.equal(input.images[0], '/9j/AAAA')
    assert.ok(!JSON.stringify(input).includes('private'))
    return Response.json({ response: JSON.stringify({ candidate: 'Puente', detail: 'Arco de piedra' }) })
  })
  const budget = new Budget(':memory:')
  const app = createApp(new Guide(budget, []), dir, false, stub)
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
    budget.db.close()
    rmSync(dir, { recursive: true })
  })
  const address = app.address()
  assert.ok(address && typeof address !== 'string')
  const origin = 'http://127.0.0.1:' + address.port
  const post = (name: string, body: object, cookie = '', key = crypto.randomUUID()) =>
    fetch(origin + '/api/' + name, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { cookie, origin, 'content-type': 'application/json', 'idempotency-key': key },
    })
  const payload = { jpeg: 'data:image/jpeg;base64,/9j/AAAA', consent: true, note: 'private' }
  assert.equal((await post('recognize', payload)).status, 401)
  const response = await post('passes/redeem', { code: budget.issue(2) })
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  assert.equal((await post('recognize', { ...payload, consent: false }, cookie)).status, 400)
  assert.equal(
    (await post('recognize', { ...payload, jpeg: 'data:text/html;base64,abc' }, cookie)).status,
    400,
  )
  assert.equal(seen.length, 0)
  const key = crypto.randomUUID()
  const result = await post('recognize', payload, cookie, key)
  assert.deepEqual((await result.json()).value, { candidate: 'Puente', detail: 'Arco de piedra' })
  assert.equal((await post('recognize', payload, cookie, key)).status, 409)
  assert.deepEqual(seen, [show, 'http://127.0.0.1:11434/api/generate'])
  const research = await post('references', { ...payload, term: 'Puente' }, cookie)
  assert.deepEqual((await research.json()).value, [{ title: 'Puente', page: 82 }])
  assert.equal((await post('recognize', payload, cookie)).status, 429)
  assert.equal(seen.length, 3)
  assert.deepEqual(budget.pending(), [])
})

test('visión está apagada por defecto y permite abstenerse', async () => {
  const signal = new AbortController().signal
  await assert.rejects(fieldProviders().recognize('', signal), { status: 503 })
  assert.throws(() => fieldProviders('model:cloud'))
  const provider = fieldProviders('example', async (url) =>
    Response.json(url === show ? visionModel : { response: '{}' }),
  )
  assert.equal(await provider.recognize('data:image/jpeg;base64,/9j/AAAA', signal), null)
})
