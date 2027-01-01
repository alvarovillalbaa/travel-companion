import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { Problem, safeSource, text } from '../../packages/domain/guide.ts'
import { fieldProviders } from './field.ts'
import { opaque } from '../../packages/domain/budget.ts'
import type { Guide } from './guide.ts'

function clientAssets(root: string) {
  const files = new Map<string, { content: Buffer; type: string }>()
  const mime: Record<string, string> = {
    js: 'text/javascript',
    css: 'text/css',
    html: 'text/html',
    svg: 'image/svg+xml',
    webmanifest: 'application/manifest+json',
  }
  for (const name of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    const type = mime[name.split('.').at(-1)!]
    if (type)
      files.set('/' + name.replaceAll('\\', '/'), { content: readFileSync(resolve(root, name)), type })
  }
  const shell = files.get('/index.html')!
  files.set('/', shell)
  // Under HTTP load external assets to retain the strict no-inline CSP.
  if (files.has('/explorar.html')) files.set('/explorar.html', shell)
  return files
}

async function body(req: IncomingMessage, limit = 4096) {
  if (req.headers['content-type'] !== 'application/json') throw new Problem(415, 'Se esperaba JSON.')
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new Problem(413, 'Consulta demasiado larga.')
    chunks.push(chunk)
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString())
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {
    /* el cliente recibe un diagnóstico estable */
  }
  throw new Problem(400, 'Datos de entrada inválidos.')
}

function send(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

// Cookies are shared across ports. Keep the pass away from requests to
// the standalone journals at / and expire the former site-wide cookie.
function setPass(res: ServerResponse, pass: string) {
  const options = '; HttpOnly; SameSite=Strict; Path='
  res.setHeader('Set-Cookie', [
    'visita=' + pass + options + '/api/; Max-Age=86400',
    'visita=' + pass + options + '/fuentes/; Max-Age=86400',
    'visita=' + options + '/; Max-Age=0',
  ])
}

export function createApp(guide: Guide, root = 'dist', demo = false, field = fieldProviders()) {
  const assets = clientAssets(root)
  let busy = false
  let attempts = 0,
    reset = 0
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: blob:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'",
    )
    let activeOwner: string | undefined
    try {
      const host = '127.0.0.1:' + req.socket.localPort
      if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== 'http://' + host))
        throw new Problem(403, 'Abre la dirección local indicada.')
      const secret = req.headers.cookie?.match(/(?:^|;\s*)visita=([a-f0-9]{48})(?:;|$)/)?.[1]
      const route = req.url ?? ''
      if (req.method === 'GET') {
        const file = assets.get(route)
        if (file) {
          res.writeHead(200, { 'Content-Type': file.type + '; charset=utf-8' })
          return res.end(file.content)
        }
        if (safeSource(route)) {
          guide.budget.owner(secret ?? '')
          const doc = guide.archive.find((d) => '/fuentes/' + d.id === route)
          if (doc) {
            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
            return res.end(
              [
                'FICHA DE SIMULACIÓN',
                doc.title,
                Object.values(doc.place).join(', '),
                ...doc.facts.map((f) => f.text),
              ].join('\n\n'),
            )
          }
        }
        throw new Problem(404, 'Página no encontrada.')
      }
      if (req.method !== 'POST' || req.headers.origin !== 'http://' + host)
        throw new Problem(403, 'Origen inválido.')
      if (Date.now() >= reset) {
        reset = Date.now() + 60_000
        attempts = 0
      }
      if (++attempts > 100) throw new Problem(429, 'Demasiadas consultas. Espera un minuto.')
      const photo = route === '/api/recognize'
      if (photo) guide.budget.owner(secret ?? '')
      const data = await body(req, photo ? 1_310_000 : 4096)
      if (route === '/api/passes/redeem') {
        const pass = guide.budget.redeem(text(data.code))
        setPass(res, pass)
        return send(res, 200, { available: guide.budget.available(guide.budget.owner(pass)) })
      }
      if (route === '/api/status') {
        let available: number | null = null
        if (secret) {
          try {
            available = guide.budget.available(guide.budget.owner(secret))
            setPass(res, secret)
          } catch (e) {
            if (!(e instanceof Problem && e.status === 401)) throw e
          }
        }
        return send(res, 200, {
          available,
          demo,
          vision: field.vision,
          example: demo ? guide.archive[0]?.place.name : undefined,
        })
      }
      const owner = guide.budget.owner(secret ?? '')
      activeOwner = owner
      const key = text(req.headers['idempotency-key'])
      const answer = (value: unknown) => send(res, 200, { value, available: guide.budget.available(owner) })
      switch (route) {
        case '/api/recognize':
        case '/api/references': {
          if (busy) throw new Problem(429, 'Espera a que termine la consulta.')
          if (data.consent !== true) throw new Problem(400, 'Confirma la consulta.')
          const controller = new AbortController()
          res.once('close', () => controller.abort())
          const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(14_000)])
          guide.budget.reserve(owner, opaque(key), 1)
          busy = true
          let charge = 0
          try {
            const value = photo
              ? await field.recognize(data.jpeg, signal)
              : await field.references(data.term, signal)
            signal.throwIfAborted()
            charge = 1
            guide.budget.settle(owner, opaque(key), charge)
            return answer(value)
          } catch (e) {
            if (e instanceof Problem) throw e
            throw new Problem(503, 'No se pudo consultar la fuente. Puedes guardar tu propia nota.')
          } finally {
            busy = false
            if (!charge) guide.budget.settle(owner, opaque(key), 0)
          }
        }
        case '/api/places':
          return answer(guide.lookup(owner, data, key))
        case '/api/visits':
          return answer(guide.confirm(owner, data.place))
        case '/api/research': {
          const controller = new AbortController()
          res.once('close', () => controller.abort())
          return answer(await guide.search(owner, data, key, controller.signal))
        }
        case '/api/end':
          guide.sessions.delete(owner)
          return answer(true)
        default:
          throw new Problem(404, 'Operación desconocida.')
      }
    } catch (e) {
      if (e instanceof Problem) {
        let available: number | undefined
        if (activeOwner && e.status !== 401) {
          try {
            available = guide.budget.available(activeOwner)
          } catch {
            /* el pase puede haber caducado durante la consulta */
          }
        }
        return send(res, e.status, { error: e.message, available })
      }
      send(res, 500, { error: 'No se pudo completar la consulta.' })
    }
  })
}
