import { safeSource } from '../../packages/domain/guide.ts'
import type { Keepsake } from '../../packages/domain/field.ts'
import type { Place, Passage } from '../../packages/domain/guide.ts'

export type Note = { key: string; place: Place; passages: Passage[]; savedAt: number }

function openNotebook() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('travel-companion', 3)
    open.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 3) open.result.createObjectStore('drafts')
      if (oldVersion < 1) open.result.createObjectStore('visits', { keyPath: 'key' })
      if (oldVersion < 2) open.result.createObjectStore('keepsakes', { keyPath: 'id' })
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      open.result.onversionchange = () => open.result.close()
      resolve(open.result)
    }
  })
}

export async function fieldbook(op?: Keepsake | { remove: Keepsake }, expectedDraft?: string) {
  const db = await openNotebook()
  try {
    return await new Promise<Keepsake[]>((resolve, reject) => {
      const tx = db.transaction(
        op && !('remove' in op) ? ['keepsakes', 'drafts'] : 'keepsakes',
        op ? 'readwrite' : 'readonly',
      )
      let result: Keepsake[]
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error ?? new DOMException('El diario cambió en otra ventana.', 'InvalidStateError'))
      const store = tx.objectStore('keepsakes')
      function list() {
        const all = store.getAll()
        all.onsuccess = () => { result = all.result.sort((a, b) => b.savedAt - a.savedAt) }
      }
      if (!op) return list()
      if ('remove' in op) {
        const reviewed = op.remove
        const current = store.get(reviewed.id)
        current.onsuccess = () => {
          if (JSON.stringify(current.result) !== JSON.stringify(reviewed)) return tx.abort()
          store.delete(reviewed.id)
          list()
        }
      } else {
        const drafts = tx.objectStore('drafts')
        const previous = drafts.get('current')
        previous.onsuccess = () => {
          // A replaced or cleared draft must never produce a stale new entry.
          if (previous.result?.token !== expectedDraft) return tx.abort()
          store.add(op)
          drafts.delete('current')
          list()
        }
      }
    })
  } finally {
    db.close()
  }
}

export async function notebook(action: 'list' | 'save' | 'clear', note?: Note): Promise<Note[]> {
  const db = await openNotebook()
  try {
    return await new Promise<Note[]>((resolve, reject) => {
      const tx = db.transaction(
        action === 'clear' ? ['visits', 'keepsakes', 'drafts'] : 'visits',
        action === 'list' ? 'readonly' : 'readwrite',
      )
      const store = tx.objectStore('visits')
      if (action === 'clear') {
        store.clear()
        tx.objectStore('keepsakes').clear()
        tx.objectStore('drafts').clear()
      }
      if (action === 'save' && note) store.put(note)
      const list = store.getAll()
      tx.oncomplete = () => {
        const usable = (list.result as Note[]).filter(
          (n) =>
            typeof n?.place?.name === 'string' &&
            typeof n?.place?.city === 'string' &&
            typeof n?.place?.country === 'string' &&
            Number.isFinite(n?.savedAt) &&
            Array.isArray(n.passages) &&
            n.passages.length &&
            n.passages.every(
              (p) =>
                p?.save &&
                typeof p.text === 'string' &&
                typeof p.title === 'string' &&
                Number.isFinite(p.checkedAt) &&
                Number.isFinite(p.expiresAt) &&
                safeSource(p.url),
            ),
        )
        resolve(usable.sort((a, b) => b.savedAt - a.savedAt))
      }
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

// Compare the exact preview snapshot inside the write transaction. A second
// tab cannot silently replace a record while the confirmation dialog is open.
export async function restore(entries: Keepsake[], snapshot: Keepsake[], replace: boolean) {
  const db = await openNotebook()
  try {
    return await new Promise<Keepsake[]>((resolve, reject) => {
      const tx = db.transaction('keepsakes', 'readwrite')
      const store = tx.objectStore('keepsakes')
      const current = store.getAll()
      const before = new Map(snapshot.map((x) => [x.id, JSON.stringify(x)]))
      let result: Keepsake[]
      tx.onabort = () => reject(tx.error ?? Error('El diario cambió. Vuelve a abrir la copia.'))
      tx.oncomplete = () => resolve(result)
      current.onsuccess = () => {
        try {
          if (
            current.result.length !== before.size ||
            current.result.some((x) => before.get(x.id) !== JSON.stringify(x))
          )
            return tx.abort()
          for (const x of entries) {
            if (!before.has(x.id)) store.add(x)
            else if (replace) store.put(x)
          }
          const all = store.getAll()
          all.onsuccess = () => {
            result = all.result.sort((a, b) => b.savedAt - a.savedAt)
          }
        } catch {
          tx.abort()
        }
      }
    })
  } finally {
    db.close()
  }
}

export type Draft = { token: string } & Partial<
  Pick<Keepsake, 'picture' | 'quest' | 'stop' | 'note' | 'capturedAt' | 'reference' | 'hypothesis'>
> & { date?: string; unlock?: number }
export async function draft(value?: Draft | null, expected?: string) {
  const db = await openNotebook()
  try {
    return await new Promise<Draft | undefined>((resolve, reject) => {
      // A user may close the browser as soon as the saved indicator appears.
      const tx = value === undefined
        ? db.transaction('drafts', 'readonly')
        : db.transaction('drafts', 'readwrite', { durability: 'strict' })
      const store = tx.objectStore('drafts')
      const req = store.get('current')
      req.onsuccess = () => {
        if (value === undefined) return
        if (req.result?.token !== expected) return tx.abort()
        if (value === null) store.delete('current')
        else store.put(value, 'current')
      }
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
