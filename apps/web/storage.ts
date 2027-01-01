import { safeSource } from '../../packages/domain/guide.ts'
import type { Keepsake } from '../../packages/domain/field.ts'
import type { Place, Passage } from '../../packages/domain/guide.ts'

export type Note = { key: string; place: Place; passages: Passage[]; savedAt: number }

function openNotebook() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('travel-companion', 2)
    open.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 1) open.result.createObjectStore('visits', { keyPath: 'key' })
      if (oldVersion < 2) open.result.createObjectStore('keepsakes', { keyPath: 'id' })
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => resolve(open.result)
  })
}

export async function fieldbook(op?: Keepsake | string): Promise<Keepsake[]> {
  const db = await openNotebook()
  try {
    return await new Promise<Keepsake[]>((resolve, reject) => {
      const tx = db.transaction('keepsakes', op ? 'readwrite' : 'readonly')
      const store = tx.objectStore('keepsakes')
      if (typeof op === 'string') store.delete(op)
      else if (op) store.add(op)
      const list = store.getAll()
      tx.oncomplete = () => resolve((list.result as Keepsake[]).sort((a, b) => b.savedAt - a.savedAt))
      tx.onabort = () => reject(tx.error)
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
        action === 'clear' ? ['visits', 'keepsakes'] : 'visits',
        action === 'list' ? 'readonly' : 'readwrite',
      )
      const store = tx.objectStore('visits')
      if (action === 'clear') {
        store.clear()
        tx.objectStore('keepsakes').clear()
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
