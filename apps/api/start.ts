import { mkdirSync, readFileSync } from 'node:fs'
import { Budget } from '../../packages/domain/budget.ts'
import { readArchive } from '../../packages/research/research.ts'
import { Guide } from './guide.ts'
import { fieldProviders } from './field.ts'
import { createApp } from './server.ts'

const args = process.argv.slice(2)
const demo = args.length === 1 && args[0] === '--demo'
if (!demo && args.length && !(args.length === 2 && args[0] === '--archivo'))
  throw new Error('Usa --demo, --archivo ruta.json o ningún argumento.')
const file = demo ? 'examples/archivo.json' : args[1]
const docs = file ? readArchive(JSON.parse(readFileSync(file, 'utf8'))) : []
mkdirSync('.local', { recursive: true, mode: 0o700 })
const budget = new Budget('.local/pases.sqlite')
const guide = new Guide(budget, docs, {
  places: process.env.PLACES !== 'off',
  research: process.env.RESEARCH !== 'off',
})
guide.purge()
setInterval(() => guide.purge(), 60_000).unref()
const app = createApp(guide, 'dist', demo, fieldProviders(process.env.TRAVEL_OLLAMA_MODEL))
const port = Number(process.env.PORT ?? 4321)
app.listen(port, '127.0.0.1', () => {
  const address = app.address()
  if (!address || typeof address === 'string') throw new Error('Dirección local no disponible')
  console.log('Guía local · Consultas externas de campo solo a petición')
  console.log('http://127.0.0.1:' + address.port)
  console.log('Pase de un uso · ' + budget.issue())
})
