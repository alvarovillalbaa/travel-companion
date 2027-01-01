import { strict as assert } from 'node:assert'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, webkit } from 'playwright-core'

const engine = process.argv[2]
assert.ok(engine === 'chromium' || engine === 'webkit')
const html = await readFile('dist/explorar.html')
const server = createServer((req, res) => {
  if (req.url !== '/explorar.html' || req.method !== 'GET') return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(html)
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const addr = server.address()
assert.ok(addr && typeof addr !== 'string')
const url = 'http://127.0.0.1:' + addr.port + '/explorar.html'
const temp = await mkdtemp(join(tmpdir(), 'travel restart '))
const errors: string[] = []
async function boot(profile: string, zone: string) {
  const ctx = await (engine === 'webkit' ? webkit : chromium).launchPersistentContext(join(temp, profile), {
    executablePath: engine === 'chromium' ? process.env.CHROMIUM : undefined,
    timezoneId: zone,
    viewport: { width: 320, height: 800 },
    locale: 'es-ES',
  })
  const page = ctx.pages()[0] || await ctx.newPage()
  page.setDefaultTimeout(9000)
  page.on('pageerror', e => errors.push(e.message))
  try {
    await page.goto(url)
    await page.locator('#trip-stop').waitFor()
    await ctx.setOffline(true)
    return {
      ctx, page,
      click: (name: string) => page.getByRole('button', { name, exact: true }).click(),
      synced: () => page.getByText('Borrador local al día').waitFor(),
    }
  } catch (e) {
    await ctx.close()
    throw e
  }
}

async function run() {
  const first = await boot('test', 'Europe/Madrid')
  try {
    const { page, click } = first
    await click('Misiones')
    for (const [stop, prompt] of [['Colombo', 'cruce'], ['Ella', 'ladera'], ['Weligama', 'tabla de surf']]) {
      await page.getByLabel('Paradas de Sri Lanka').selectOption(stop)
      await page.getByText(new RegExp(prompt)).first().waitFor()
    }
    await click('Elegir misión de ingeniería')
    await page.getByLabel('Nota del viaje').fill('Tabla sintética')
    const jpeg = await page.evaluate(() => {
      const c = document.createElement('canvas')
      const g = c.getContext('2d')!
      g.fillStyle = '#d1b256'
      g.fillRect(22, 16, 110, 63)
      return c.toDataURL('image/jpeg').split(',')[1]
    })
    const chooser = page.waitForEvent('filechooser')
    await click('Añadir foto')
    await (await chooser).setFiles({
      name:'tabla.jpg', mimeType:'image/jpeg', buffer:Buffer.from(jpeg,'base64'),
    })
    await page.locator('img.snapshot').waitFor()
    await first.synced()
  } finally { await first.ctx.close() }

  const second = await boot('test', 'Europe/Madrid')
  try {
    const { page, click } = second
    assert.equal(await page.getByLabel('Nota del viaje').inputValue(), 'Tabla sintética')
    await page.locator('img.snapshot').waitFor()
    await click('Completar misión')
    await page.getByText('Guardado en este dispositivo.').waitFor()
    await click('Anotar')
    await page.getByLabel('Nota del viaje').fill('Cápsula sintética')
    await page.getByText('Convertir en cápsula del tiempo').click()
    await page.getByLabel('Abrir a partir de').fill('2099-01-22T23:45')
    await second.synced()
  } finally { await second.ctx.close() }

  const third = await boot('test', 'Asia/Colombo')
  let raw: Buffer
  try {
    const { page, click } = third
    assert.equal(await page.getByLabel('Abrir a partir de').inputValue(), '2099-01-23T04:15')
    await click('Guardar cápsula')
    await page.getByText(/Se abrirá el/).waitFor()
    assert.equal(await page.getByText('Cápsula sintética').count(), 0)
    await page.getByText('Copias del diario').click()
    const download = page.waitForEvent('download')
    await click('Exportar diario')
    raw = await readFile(await (await download).path())
    const { entries } = JSON.parse(raw.toString())
    assert.equal(entries.length, 2)
    assert.equal(entries.find((x: { unlock?: number }) => x.unlock).unlock, Date.parse('2099-01-22T22:45Z'))
  } finally { await third.ctx.close() }

  const fresh = await boot('empty', 'Asia/Colombo')
  try {
    const { page, click } = fresh
    await click('Recuerdos')
    await page.getByText(/Todavía no hay recuerdos/).waitFor()
    await page.getByText('Copias del diario').click()
    const pick = (buffer: Buffer) => page.getByLabel(/Restaurar copia/).setInputFiles({
      name: 'travel.json', mimeType: 'application/json', buffer,
    })
    for (const count of [0, 2]) {
      await pick(raw)
      await page.getByText(new RegExp(count + ' repetidos por identificador')).waitFor()
      await click('Importar solo nuevos')
      await page.getByText('Copia restaurada en este dispositivo.').waitFor()
      assert.equal(await page.locator('article').count(), 2)
    }
    // A replacement in a second tab must invalidate an old delete confirmation.
    await page.locator('article').filter({ hasText: 'Tabla sintética' }).getByText('Borrar recuerdo').click()
    await fresh.ctx.setOffline(false)
    const other = await fresh.ctx.newPage()
    other.setDefaultTimeout(9000)
    await other.goto(url)
    await other.getByRole('button', {name:'Recuerdos', exact:true}).click()
    await other.getByText('Copias del diario').click()
    const changed = JSON.parse(raw.toString())
    changed.entries[1].note = 'Tabla sintética revisada'
    await other.getByLabel(/Restaurar copia/).setInputFiles({
      name:'update.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(changed))
    })
    await other.getByText('Importar y sustituir repetidos').click()
    await other.getByText('Copia restaurada en este dispositivo.').waitFor()
    await other.close()
    await page.bringToFront()
    await click('Confirmar borrado')
    await page.getByText(/No se borró nada/).waitFor()
    await page.reload()
    await fresh.ctx.setOffline(true)
    await click('Recuerdos')
    await page.getByText('Tabla sintética revisada').waitFor()
    await page.getByText('Copias del diario').click()
    const broken = JSON.parse(raw.toString())
    broken.entries[1].picture.jpeg = 'data:image/jpeg;base64,/9j/AAAA'
    await pick(Buffer.from(JSON.stringify(broken)))
    await page.getByText(/Copia inválida/).waitFor()
    assert.equal(await page.locator('article').count(), 2)
    await page.locator('article img').waitFor()
    assert.ok(await page.locator('article img').evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      return img.naturalWidth > 0
    }))
    await page.getByLabel('Buscar recuerdos').fill('tabla sintetica')
    await page.getByText('Tabla sintética revisada', {exact:true}).waitFor()
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:844})
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false)
      if (process.env.SHOTS)
        await page.screenshot({path:join(process.env.SHOTS,'diario-'+engine+'-'+width+'.png'),fullPage:true})
    }
  } finally { await fresh.ctx.close() }
  assert.deepEqual(errors, [])
  console.log(engine, 'OK · 3 paradas, sin red, reinicio, JPEG, zona, cápsula, restauración, duplicados y corrupción')
}
try { await run() }
finally {
  server.close()
  await rm(temp,{recursive:true,force:true})
}
