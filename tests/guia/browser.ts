import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { Budget } from '../../packages/domain/budget.ts'
import { Guide } from '../../apps/api/guide.ts'
import { createApp } from '../../apps/api/server.ts'
import { readArchive } from '../../packages/research/research.ts'

const budget = new Budget(':memory:')
const docs = readArchive(JSON.parse(readFileSync('examples/archivo.json', 'utf8')))
const guide = new Guide(budget, docs)
const server = createApp(guide, 'dist', true)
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
  await page.evaluate(() => {
    ;(window as any).spoken = []
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ name: 'Sintética', lang: 'es-ES', localService: true }],
        cancel() {},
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
  })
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
  assert.deepEqual(errors, [])
  console.log('Visita, voz simulada, pregunta, enlaces, desconexión y borrado correctos.', guide.stats)
} finally {
  await browser.close()
  server.close()
  budget.db.close()
}
