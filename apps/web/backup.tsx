import { useEffect, useState } from 'react'
import { limit, preview } from '../../packages/domain/backup.ts'
import type { Keepsake } from '../../packages/domain/field.ts'
import { fieldbook, restore } from './storage.ts'

export function Copies({ items, update }: { items: Keepsake[]; update: (items: Keepsake[]) => void }) {
  const [copy, setCopy] = useState<ReturnType<typeof preview> & { snapshot: Keepsake[] }>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [parts, setParts] = useState<Blob[]>([])
  useEffect(() => { setParts([]) }, [items])
  async function downloadPart(part: Blob, index: number) {
    setBusy(true)
    try {
      if (JSON.stringify(await fieldbook()) !== JSON.stringify(items)) throw Error()
      download(part, index)
    } catch {
      setParts([])
      setMessage('No se descargó la parte. Recarga y exporta el diario actualizado.')
    } finally { setBusy(false) }
  }
  function download(data: Blob, index: number) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(data)
    a.download = 'diario-' + new Date().toISOString().slice(0, 10) + '-' + index + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  async function save() {
    setBusy(true)
    setParts([])
    try {
      const entries = await fieldbook()
      const batches: Blob[] = []
      const exportedAt = new Date().toISOString()
      const pack = (entries: Keepsake[]) =>
        new Blob([JSON.stringify({ schema: 'travel/v1', exportedAt, entries })], { type: 'application/json' })
      let bytes = 0,
        batch: Keepsake[] = []
      for (const x of entries) {
        const n = new Blob([JSON.stringify(x)]).size + 1
        if (bytes + n > 30 * 1024 * 1024 && batch.length) {
          batches.push(pack(batch))
          batch = []
          bytes = 0
        }
        batch.push(x)
        bytes += n
      }
      batches.push(pack(batch))
      if (batches.length === 1) download(batches[0], 1)
      setParts(batches.length === 1 ? [] : batches)
      setMessage(
        batches.length === 1
          ? 'Guarda el archivo en un lugar privado.'
          : 'Descarga todas las partes de esta copia y restaura cada archivo por separado.',
      )
    } catch {
      setMessage('No se pudo exportar. Comprueba el espacio disponible.')
    } finally { setBusy(false) }
  }
  async function inspect(file: File) {
    setCopy(undefined)
    setBusy(true)
    setMessage('')
    try {
      if (file.size > limit) throw Error('La copia supera 64 MiB.')
      const snapshot = await fieldbook()
      const check = preview(await file.text(), snapshot)
      for (const x of check.entries)
        if (x.picture) {
          const image = new Image()
          image.src = x.picture.jpeg
          await image.decode()
          if (!image.naturalWidth || Math.max(image.naturalWidth, image.naturalHeight) > 960) throw Error()
        }
      setCopy({ ...check, snapshot })
    } catch {
      setMessage('Copia inválida o mayor de 64 MiB. El diario sigue intacto.')
    } finally {
      setBusy(false)
    }
  }
  async function apply(replace: boolean) {
    if (!copy || busy) return
    setBusy(true)
    try {
      update(await restore(copy.entries, copy.snapshot, replace))
      setMessage('Copia restaurada en este dispositivo.')
      setCopy(undefined)
    } catch {
      setMessage('No se importó nada. Revisa el espacio y vuelve a abrir la copia.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <details>
      <summary>Copias del diario</summary>
      <p>
        Incluye fotos y cápsulas en claro. Guarda antes tu borrador. Las visitas de la guía se conservan
        aparte.
      </p>
      <button className="secondary" disabled={busy} onClick={() => void save()}>
        Exportar diario
      </button>
      {parts.map((part, i) => (
        <button key={i} disabled={busy} onClick={() => void downloadPart(part, i + 1)}>
          Descargar parte {i + 1} de {parts.length}
        </button>
      ))}
      <label>
        Restaurar copia (hasta 64 MiB)
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void inspect(file)
            e.target.value = ''
          }}
        />
      </label>
      {busy && <p role="status">Comprobando copia…</p>}
      {message && <p role="status">{message}</p>}
      {copy && (
        <div>
          <p>
            {new Date(copy.exportedAt).toLocaleString('es-ES')} · {copy.entries.length} recuerdos ·{' '}
            {copy.photos} fotos · {copy.duplicates} repetidos por identificador
          </p>
          <button disabled={busy} onClick={() => void apply(false)}>
            Importar solo nuevos
          </button>
          {copy.duplicates > 0 && (
            <button className="secondary" disabled={busy} onClick={() => void apply(true)}>
              Importar y sustituir repetidos
            </button>
          )}
          <button className="link" disabled={busy} onClick={() => setCopy(undefined)}>
            Cancelar importación
          </button>
        </div>
      )}
    </details>
  )
}
