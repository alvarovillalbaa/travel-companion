import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { Budget } from '../../packages/domain/budget.ts'
import { Guide } from '../../apps/api/guide.ts'
import { fieldProviders } from '../../apps/api/field.ts'
import { createApp } from '../../apps/api/server.ts'
import { readArchive } from '../../packages/research/research.ts'

const budget = new Budget(':memory:')
const docs = readArchive(JSON.parse(readFileSync('examples/archivo.json', 'utf8')))
const guide = new Guide(budget, docs)
const providerCalls: string[] = []
const providers = fieldProviders('local-test', async (url, opts) => {
  providerCalls.push(String(url))
  if (url instanceof URL) {
    assert.equal(url.searchParams.get('srsearch'), 'Lámpara')
    return Response.json({ query: { search: [{ ns: 0, pageid: 82, title: 'Lámpara de prueba' }] } })
  }
  const input = JSON.parse(String(opts?.body))
  if (url === 'http://127.0.0.1:11434/api/show') {
    assert.deepEqual(input, { model: 'local-test' })
    return Response.json({ capabilities: ['vision'], details: { format: 'gguf' } })
  }
  assert.ok(input.images[0].startsWith('/9j/'))
  assert.ok(!JSON.stringify(input).includes('Mi nota privada'))
  return Response.json({ response: JSON.stringify({ candidate: 'Lámpara', detail: 'Bulbo transparente' }) })
})
const server = createApp(guide, 'dist', true, providers)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Sin servidor')
  const url = 'http://127.0.0.1:' + address.port
  const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 320, height: 780 } })
  await context.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ name: 'Voz de red', lang: 'es-ES', localService: false }],
        cancel() {},
        addEventListener() {},
        removeEventListener() {},
      },
    })
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const overflow = async () =>
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  const capture = async (label: string) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + label + '.png', fullPage: true })
  }
  page.setDefaultTimeout(5000)
  await page.goto(url)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.getByLabel('Pase de acceso').fill(budget.issue())
  await button('Entrar').click()
  await page.getByText('¿Dónde estás?').waitFor()
  for (const port of [8871, 8872, 8873]) {
    const cookies = await context.cookies('http://127.0.0.1:' + port + '/')
    assert.ok(!cookies.some(c => c.name === 'visita'))
  }
  await overflow()
  await capture('inicio')
  await button('Prueba con «Faro del Azahar»').click()
  await button('Buscar lugar →').click()
  await page.getByText('¿Cuál de estos?').waitFor()
  assert.equal(guide.stats.searches, 0)
  await page.locator('.entry').first().click()
  await button('Confirmar lugar').click()
  await page.locator('article').first().waitFor()
  assert.equal(await page.locator('article').count(), 2)
  assert.equal(guide.stats.searches, 1)
  await page.getByText(/No hay una voz local/).waitFor()
  await button('Historia').click()
  assert.match(await page.locator('article').first().innerText(), /1882/)
  const [reference] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('article a').first().click(),
  ])
  await reference.getByText(/FICHA DE SIMULACIÓN/).waitFor()
  await reference.close()
  await overflow()
  await capture('relato')
  await button('Guardar').click()
  await page.getByText('Visita guardada en este dispositivo.').waitFor()
  await button('Preguntar').click()
  await page.locator('input').fill('¿En qué año se construyó?')
  await button('Consultar fuentes').click()
  await page.locator('article').first().waitFor()
  assert.equal(await page.locator('article').count(), 1)
  await button('Volver al relato').click()
  await button('Otro lugar').click()
  await button('Introducir a mano').click()
  await page.getByLabel('Nombre').fill('Torre sin datos')
  await page.getByLabel('Ciudad').fill('Ciudad nueva')
  await page.getByLabel('País').fill('País nuevo')
  await button('Revisar lugar').click()
  await button('Confirmar lugar').click()
  await page.getByText(/Faltan fuentes/).waitFor()
  await button('Otro lugar').click()
  await page.setViewportSize({ width: 1180, height: 840 })
  await capture('escritorio')
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition(_: unknown, fail: () => void) {
          fail()
        },
      },
    })
  })
  await button('Usar mi ubicación').click()
  assert.equal(guide.stats.lookups, 1)
  await button('Permitir una consulta').click()
  await page.getByText(/Ubicación no disponible/).waitFor()
  assert.equal(guide.stats.lookups, 1)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition(ok: (v: unknown) => void) {
          ok({ coords: { latitude: 37.351012, longitude: -0.939231, accuracy: 13 } })
        },
      },
    })
  })
  const sample = page.waitForRequest((r) => r.url().endsWith('/api/places'))
  await button('Permitir una consulta').click()
  await page.getByText('¿Cuál de estos?').waitFor()
  assert.deepEqual((await sample).postDataJSON(), { area: docs[0].area })
  await button('Volver').click()
  function localVoice() {
    ;(window as any).spoken = []
    ;(window as any).cancelled = 0
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ name: 'Sintética', lang: 'es-ES', localService: true }],
        cancel() { (window as any).cancelled++ },
        addEventListener() {},
        removeEventListener() {},
        speak(u: any) {
          ;(window as any).spoken.push(u.text)
        },
      },
    })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        text: string
        constructor(s: string) {
          this.text = s
        }
      },
    })
  }
  await page.evaluate(localVoice)
  await button('Prueba con «Faro del Azahar»').click()
  await button('Buscar lugar →').click()
  await page.locator('.entry').first().click()
  await button('Confirmar lugar').click()
  await button('Escuchar').click()
  await button('Pausar').click()
  await button('Continuar relato').click()
  await button('Repetir').click()
  const spoken = await page.evaluate(() => (window as any).spoken)
  assert.equal(spoken.length, 3)
  assert.equal(spoken[0], docs[0].facts[0].text)
  assert.equal(guide.stats.cacheHits, 1)
  await context.setOffline(true)
  await page.reload()
  await page.getByText(/Sin conexión/).waitFor()
  await button('Cuaderno · 1').click()
  await page.locator('.entry').first().click()
  await page.getByText(/Copia local/).waitFor()
  assert.equal(await page.locator('article').count(), 2)
  assert.equal(await page.locator('article a').count(), 0)
  const paths = await page.evaluate(async () => {
    const result: string[] = []
    for (const name of await caches.keys())
      for (const req of await (await caches.open(name)).keys()) result.push(new URL(req.url).pathname)
    return result
  })
  assert.ok(paths.length && paths.every((p) => !p.includes('/api/') && !p.includes('/fuentes/')))
  await button('Volver al cuaderno').click()
  page.once('dialog', (dialog) => dialog.accept())
  await button('Borrar paseo').click()
  await button('Cuaderno · 0').waitFor()
  await page.reload()
  await button('Cuaderno · 0').click()
  await page.getByText(/Aún no has guardado/).waitFor()
  await button('Abrir diario de viaje').click()
  await page.getByLabel('Lugar del viaje').fill('Costa sur')
  await button('Misiones').click()
  await button('Elegir misión de ingeniería').click()
  await page.getByLabel('Nota del viaje').fill('El carro se mueve sobre dos guías.')
  const photo = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 80
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#eecc77'
    ctx.fillRect(0, 0, 40, 80)
    return canvas.toDataURL('image/jpeg')
  })
  const file = {
    name: 'cuaderno.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(photo.split(',')[1], 'base64'),
  }
  const picker = page.waitForEvent('filechooser')
  await button('Añadir foto').click()
  await (await picker).setFiles(file)
  await button('Buscar parecidos').click()
  await page.getByText('No hay una coincidencia local clara.').waitFor()
  await button('Completar misión').click()
  await page.getByText('Guardado en este dispositivo.').waitFor()
  await overflow()
  await page.reload()
  await page.getByText('Diario de viaje ↗').click()
  await page.getByLabel('Lugar del viaje').fill('Costa sur')
  await button('Misiones').click()
  await page.getByText('1 de 5 completadas').waitFor()
  await button('Anotar').click()
  const picker2 = page.waitForEvent('filechooser')
  await button('Añadir foto').click()
  await (await picker2).setFiles(file)
  await button('Buscar parecidos').click()
  await page.getByText(/Posible parecido/).waitFor()
  await button('Quitar foto').click()
  await page.getByLabel('Nota del viaje').fill('Mensaje para otro año')
  await page.getByText('Convertir en cápsula del tiempo').click()
  await page.getByLabel('Abrir a partir de').fill('2099-12-03T08:00')
  await button('Guardar cápsula').click()
  await page.getByText(/Se abrirá el/).waitFor()
  assert.equal(await page.getByText('Mensaje para otro año').count(), 0)
  await page.getByLabel('Buscar recuerdos').fill('Mensaje para otro año')
  await page.getByText('Prueba con otro término.').waitFor()
  await button('Cuaderno · 0').click()
  page.once('dialog', (d) => d.accept())
  await button('Borrar paseo').click()
  await page.getByText('Cuaderno borrado.').waitFor()
  await page.getByText('Diario de viaje ↗').click()
  await button('Recuerdos').click()
  await page.getByText(/Todavía no hay recuerdos/).waitFor()

  await context.setOffline(false)
  await page.reload()
  await page.getByText('¿Dónde estás?').waitFor()
  await page.getByText('Diario de viaje ↗').click()
  await page.getByLabel('Lugar del viaje').fill('Costa sur')
  await page.getByLabel('Nota del viaje').fill('Mi nota privada')
  const picker3 = page.waitForEvent('filechooser')
  await button('Añadir foto').click()
  await (await picker3).setFiles(file)
  await button('Consultar Ollama · 1 ud.').waitFor()
  assert.equal(providerCalls.length, 0)
  await button('Consultar Ollama · 1 ud.').click()
  await page.getByText(/Bulbo transparente/).waitFor()
  assert.deepEqual(providerCalls, ['http://127.0.0.1:11434/api/show', 'http://127.0.0.1:11434/api/generate'])
  await button('Revisar el nombre antes de buscar').click()
  assert.equal(await page.getByLabel('Tema a contrastar').inputValue(), 'Lámpara')
  await button('Buscar en Wikipedia · 1 ud.').click()
  await button('Adjuntar enlace').click()
  await button('Guardar recuerdo').click()
  await page.getByText('Enlace elegido al guardar').waitFor()
  assert.equal(await page.locator('article a').getAttribute('href'), 'https://es.wikipedia.org/?curid=82')
  assert.equal(providerCalls.length, 3)
  await button('Borrar recuerdo').click()
  await button('Confirmar borrado').click()
  await page.getByText(/Todavía no hay recuerdos/).waitFor()

  await page.goto(url + '/#explorar')
  await page.getByText('Buscar referencias públicas').waitFor()
  await page.reload()
  await page.getByText('Buscar referencias públicas').waitFor()
  // Each saved note has a player, but the browser has just one speech queue.
  await page.evaluate(localVoice)
  for (const note of ['Faro azul', 'Puerto verde']) {
    await page.getByLabel('Lugar del viaje').fill('Colombo')
    await page.getByLabel('Nota del viaje').fill(note)
    await button('Guardar recuerdo').click()
    await page.getByText('Guardado en este dispositivo.').waitFor()
    if (note === 'Faro azul') await button('Anotar').click()
  }
  const blue = page.locator('article').filter({ hasText: 'Faro azul' })
  const green = page.locator('article').filter({ hasText: 'Puerto verde' })
  await blue.getByText('Escuchar').click()
  await green.getByText('Escuchar').click()
  await blue.getByText('Continuar relato').waitFor()
  await green.getByText('Pausar').waitFor()
  await page.getByLabel('Buscar recuerdos').fill('verde')
  await blue.waitFor({ state: 'detached' })
  await green.getByText('Pausar').click()
  assert.deepEqual(await page.evaluate(() => (window as any).spoken), ['Faro azul', 'Puerto verde'])
  assert.equal(await page.evaluate(() => (window as any).cancelled), 2)
  await button('Anotar').click()
  // The local erase is final even when the guide cannot close its server session.
  await page.getByLabel('Nota del viaje').fill('Borrador por borrar')
  await page.getByText('Borrador local al día').waitFor()
  await button('Cuaderno · 0').click()
  await page.route('**/api/end', (route) => route.abort(), { times: 1 })
  page.once('dialog', (d) => d.accept())
  await button('Borrar paseo').click()
  await page.getByText(/Cuaderno borrado en este dispositivo/).waitFor()
  await page.reload()
  await page.getByText('Buscar referencias públicas').waitFor()
  assert.equal(await page.getByLabel('Nota del viaje').inputValue(), '')
  await page.goto(url + '/explorar.html')
  await page.getByRole('heading', { name: 'Diario de viaje' }).waitFor()
  await overflow()

  const shell = await browser.newContext({ viewport: { width: 320, height: 780 }, offline: true })
  const embedded = await shell.newPage()
  embedded.setDefaultTimeout(5000)
  embedded.on('pageerror', (e) => errors.push(e.message))
  const requests: string[] = []
  embedded.on('request', (req) => requests.push(req.url()))
  await embedded.addInitScript((asset: string) => {
    const capture = {
      id: 'trip-1',
      kind: 'photo',
      occurredAt: '2026-01-01T14:00:00Z',
      source: 'glasses',
      asset,
    }
    ;(window as any).webkit = {
      messageHandlers: {
        wearables: {
          postMessage(msg: { action: string }) {
            const {action} = msg
            if (action === 'photo')
              window.dispatchEvent(new CustomEvent('wearables:capture', { detail: {...msg,...capture,occurredAt:new Date().toISOString()} }))
          },
        },
      },
    }
  }, photo)
  const local = pathToFileURL('dist/explorar.html').toString()
  await embedded.goto(local)
  await embedded.getByRole('heading', { name: 'Diario de viaje' }).waitFor()
  await embedded.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent('wearables:error', { detail: { message: 'Interrupción de prueba' } }),
    )
  })
  assert.equal(await embedded.getByText('Interrupción de prueba').count(),0)
  await embedded.getByRole('button', { name: 'Foto con gafas' }).click()
  await embedded.locator('.snapshot').waitFor()
  const quickStop = embedded.getByLabel('Paradas de Sri Lanka')
  const stop = embedded.getByLabel('Lugar del viaje')
  await quickStop.selectOption('Weligama')
  assert.equal(await stop.inputValue(), 'Weligama')
  await embedded.getByRole('button', { name: 'Misiones', exact: true }).click()
  await embedded.getByText(/tabla de surf/).waitFor()
  await quickStop.selectOption('Colombo')
  await embedded.getByText(/Observa un cruce/).waitFor()
  await quickStop.selectOption('Ella')
  await embedded.getByRole('button', { name: 'Elegir misión de ingeniería' }).click()
  await embedded.getByText(/Si ves una ladera/).waitFor()
  assert.equal(await embedded.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  await stop.fill('Muelle')
  await embedded.getByText(/Encuentra un mecanismo/).waitFor()
  await embedded.getByRole('button', { name: 'Quitar misión' }).click()
  await embedded.locator('.snapshot').waitFor()
  await embedded.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent('wearables:capture', {
        detail: {
          id: 'trip-2',
          kind: 'note',
          source: 'glasses',
          text: 'Estreno de la cámara',
          occurredAt: '2026-01-01T14:01:00Z',
        },
      }),
    )
  })
  assert.equal(await embedded.getByLabel('Nota del viaje').inputValue(), '')
  await embedded.getByLabel('Nota del viaje').fill('Estreno de la cámara')
  await embedded.getByText('Guardar recuerdo').click()
  await embedded.getByText(/· Gafas/).waitFor()
  await embedded.reload()
  await embedded.getByRole('button', { name: 'Recuerdos', exact: true }).click()
  await embedded.getByText('Estreno de la cámara').waitFor()
  assert.equal(await embedded.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  await embedded.getByText('Copias del diario').click()
  const download = embedded.waitForEvent('download')
  await embedded.getByText('Exportar diario').click()
  const fileCopy = await (await download).path()
  const clean = await browser.newContext({ offline: true, timezoneId: 'Asia/Colombo' })
  const check = await clean.newPage()
  check.setDefaultTimeout(5000)
  await check.goto(local)
  await check.getByRole('button', { name: 'Recuerdos', exact: true }).click()
  await check.getByText('Copias del diario').click()
  await check.getByLabel(/Restaurar copia/).setInputFiles(fileCopy)
  await check.getByText('Importar solo nuevos').click()
  await check.getByText('Estreno de la cámara').waitFor()
  assert.equal(await check.locator('article img').count(), 1)
  for (const width of [320, 390, 1280]) {
    await check.setViewportSize({ width, height: 844 })
    assert.equal(await check.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    if (process.env.SHOTS)
      await check.screenshot({path: process.env.SHOTS + '/diario-' + width + '.png', fullPage:true})
  }
  await clean.close()
  await embedded.getByText('Borrar recuerdo').click()
  await embedded.getByText('Conservar').click()
  await embedded.getByText('Borrar recuerdo').click()
  await embedded.getByText('Confirmar borrado').click()
  await embedded.getByText(/Todavía no hay recuerdos/).waitFor()
  assert.deepEqual(requests, [local, local])
  await shell.close()
  assert.deepEqual(errors, [])
  console.log('Visita, voz simulada, pregunta, enlaces, desconexión y borrado correctos.', guide.stats)
} finally {
  await browser.close()
  server.close()
  budget.db.close()
}
