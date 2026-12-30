import { safeSource } from '../../packages/domain/guide.ts'
import type { Place, Passage } from '../../packages/domain/guide.ts'

export type Note = { key: string; place: Place; passages: Passage[]; savedAt: number }

export async function notebook(action: 'list' | 'save' | 'clear', note?: Note): Promise<Note[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('travel-companion', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('visits', { keyPath: 'key' })
    open.onerror = () => reject(open.error)
    open.onsuccess = () => resolve(open.result)
  })
  try {
    return await new Promise<Note[]>((resolve, reject) => {
      const tx = db.transaction('visits', action === 'list' ? 'readonly' : 'readwrite')
      const store = tx.objectStore('visits')
      if (action === 'clear') store.clear()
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
