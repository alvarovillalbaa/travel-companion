import { readFileSync } from 'node:fs'
import { place } from '../../packages/domain/guide.ts'
import { reviewRecording } from '../../packages/research/recordings.ts'

const [raw, evidence] = process.argv.slice(2)
if (!raw || !evidence) throw new Error('Falta la respuesta o la evidencia')
const load = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const input = load(evidence)
const audit = reviewRecording(load(raw), place(input.place), input.facts)
console.log(JSON.stringify(audit, null, 2))
