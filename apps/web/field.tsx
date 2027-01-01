import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  articleUrl,
  matchPhoto,
  missionPrompt,
  progress,
  quests,
  sriLanka,
  visible,
} from '../../packages/domain/field.ts'
import type { Clue, Keepsake, Picture, Quest, Reference } from '../../packages/domain/field.ts'
import { normalize } from '../../packages/domain/guide.ts'
import './bridge.js'
import { capsuleInstant, localMinute } from '../../packages/domain/capsule.ts'
import { Copies } from './backup.tsx'
import { fieldbook, draft } from './storage.ts'
import { Player } from './player.tsx'
import { reducePhoto } from './picture.ts'

type Page = 'Anotar' | 'Misiones' | 'Recuerdos'
type Props = {
  initialStop: string
  available: boolean
  vision: boolean
  setCredit: (credit: number | null) => void
}

const bridge = (
  window as Window &
    typeof globalThis & {
      WearablesBridge: {
        create(app: string): {
          available: boolean
          photo(context: string): Promise<{ asset: string; occurredAt: string }>
          cancel(): void
        }
      }
    }
).WearablesBridge.create('travel')

const stamp = (n: number) => new Date(n).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })
const catalogue = Object.keys(quests) as Quest[]

export function Field({ initialStop, available, vision, setCredit }: Props) {
  const [page, change] = useState<Page>('Anotar')
  const [stop, setStop] = useState(initialStop)
  const [note, setNote] = useState('')
  const [date, setDate] = useState('')
  const [unlock, setUnlock] = useState<number>()
  function chooseDate(value: string) {
    setDate(value)
    setUnlock(capsuleInstant(value))
  }
  const [quest, setQuest] = useState<Quest>()
  const [picture, setPicture] = useState<Picture>()
  const [wearTime, setWearTime] = useState<number>()
  const [items, setItems] = useState<Keepsake[]>([])
  const [similar, setSimilar] = useState<Keepsake | null>()
  const [clue, setClue] = useState<Clue | null>()
  const [term, setTerm] = useState('')
  const [reference, setReference] = useState<Reference>()
  const [links, setLinks] = useState<Reference[]>()
  const [message, say] = useState('')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [search, setSearch] = useState('')
  const [removeId, setRemoveId] = useState<string>()
  const turn = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const picker = useRef(-1)
  const input = useRef<HTMLInputElement>(null)
  const done = progress(items, stop)
  const matches = items.filter((item) =>
    normalize(item.stop + (visible(item, now) ? ' ' + item.note : '')).includes(normalize(search)),
  )
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [draftStatus, setDraftStatus] = useState('')
  const saved = useRef(true)
  const draftToken = useRef<string | undefined>(undefined)
  const queue = useRef(Promise.resolve())
  const revision = useRef(0)
  // Clear the previous acknowledgement before the new fields can be painted.
  // The actual IndexedDB write still runs asynchronously in the queue.
  useLayoutEffect(() => {
    if (!ready || saving) return
    if (saved.current) {
      saved.current = false
      setDraftStatus('')
      return
    }
    const value = {
      token: crypto.randomUUID(),
      stop,
      note,
      date,
      unlock,
      picture,
      quest,
      capturedAt: wearTime,
      reference,
      hypothesis: clue ?? undefined,
    }
    const serial = ++revision.current
    setDraftStatus('Guardando borrador…')
    queue.current = queue.current
      .then(async () => {
        if (serial !== revision.current) return
        const next = note || picture || quest || date || reference || stop ? value : null
        await draft(next, draftToken.current)
        draftToken.current = next?.token
        if (serial === revision.current) setDraftStatus('Borrador local al día')
      })
      .catch(() => {
        if (serial === revision.current)
          setDraftStatus('Borrador sin guardar. Revisa el espacio u otra pestaña antes de salir.')
      })
  }, [ready, stop, note, date, unlock, picture, quest, wearTime, reference, clue, saving])

  async function capture() {
    cancel()
    const active = turn.current
    setBusy(true)
    say('Esperando una foto de las gafas…')
    try {
      const photo = await bridge.photo('diario-' + active)
      if (turn.current === active && !document.hidden)
        await loadPhoto(photo.asset, Date.parse(photo.occurredAt))
    } catch (error) {
      if (turn.current === active) say(error instanceof Error ? error.message : 'Captura interrumpida.')
    } finally {
      if (turn.current === active) setBusy(false)
    }
  }

  function editStop(name: string) {
    cancel()
    say('')
    setStop(name)
  }

  function cancel() {
    turn.current++
    bridge.cancel()
    pending.current?.abort()
    pending.current = null
    setBusy(false)
  }
  function show(next: Page) {
    cancel()
    say('')
    setNow(Date.now())
    setRemoveId(undefined)
    change(next)
  }
  function clearPhoto() {
    cancel()
    setClue(undefined)
    setSimilar(undefined)
    setLinks(undefined)
    setReference(undefined)
    setTerm('')
    setPicture(undefined)
    setWearTime(undefined)
    if (input.current) input.current.value = ''
  }
  async function loadPhoto(file: File | string, capturedAt?: number) {
    cancel()
    say('')
    const active = turn.current
    setBusy(true)
    try {
      const photo = await reducePhoto(file)
      if (turn.current !== active) return
      clearPhoto()
      setPicture(photo)
      setWearTime(capturedAt)
    } catch {
      if (turn.current === active) say('No se pudo leer la foto. Usa JPG, PNG o WebP de hasta 18 MB.')
    } finally {
      if (turn.current === active) setBusy(false)
    }
  }

  useEffect(() => {
    let alive = true
    Promise.all([fieldbook(), draft()])
      .then(([list, previous]) => {
        if (!alive) return
        setItems(list)
        if (previous) {
          draftToken.current = previous.token
          setStop(previous.stop ?? initialStop)
          setNote(previous.note ?? '')
          if (previous.unlock !== undefined && Number.isFinite(previous.unlock)) {
            setUnlock(previous.unlock)
            setDate(localMinute(previous.unlock))
          } else chooseDate(previous.date ?? '')
          setPicture(previous.picture)
          setWearTime(previous.capturedAt)
          setQuest(previous.quest)
          setReference(previous.reference)
          setClue(previous.hypothesis)
          say('Borrador recuperado. Comprueba el lugar antes de guardar.')
        }
        setReady(true)
      })
      .catch(() => {
        setFailed(true)
        say('No se pudo leer el diario. Comprueba el almacenamiento.')
      })
    const update = () => setNow(Date.now())
    const timer = setInterval(update, 15_000)
    const hide = () => {
      if (document.hidden && pending.current) {
        cancel()
        say('Consulta interrumpida. Vuelve a solicitarla si te interesa.')
      }
      update()
    }
    const annotate = () => {
      if (location.hash === '#explorar') show('Anotar')
    }
    window.addEventListener('hashchange', annotate)
    document.addEventListener('visibilitychange', hide)
    return () => {
      alive = false
      cancel()
      clearInterval(timer)
      window.removeEventListener('hashchange', annotate)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  async function consult(route: 'recognize' | 'references') {
    cancel()
    const active = turn.current
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    say('')
    if (route === 'recognize') setClue(undefined)
    else setLinks(undefined)
    const timer = setTimeout(() => controller.abort(), 17_000)
    try {
      const payload = route === 'recognize' ? { jpeg: picture!.jpeg } : { term: term.trim() }
      const result = await fetch('/api/' + route, {
        method: 'POST',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({ ...payload, consent: true }),
      })
      const data = await result.json()
      if (turn.current !== active) return
      if (result.status === 401) setCredit(null)
      else if (typeof data.available === 'number') setCredit(data.available)
      if (!result.ok) {
        say(data.error)
        return
      }
      if (route === 'recognize') setClue(data.value)
      else setLinks(data.value)
    } catch {
      if (turn.current === active) say('No hay respuesta. Tus notas se pueden guardar sin red.')
    } finally {
      clearTimeout(timer)
      if (turn.current === active) cancel()
    }
  }
  async function save() {
    if (stop.trim().length > 150) return say('Acorta el lugar a 150 caracteres.')
    if (!stop.trim() || (!note.trim() && !picture)) return say('Añade un lugar y una nota o una foto.')
    if (unlock !== undefined && (!Number.isFinite(unlock) || unlock <= Date.now()))
      return say('Elige una fecha futura para abrir la cápsula.')
    if (quest && done.has(quest))
      return say('Ya has completado esta misión aquí. Elige otra o quita el reto.')
    setBusy(true)
    setSaving(true)
    try {
      await queue.current
      const list = await fieldbook(
        {
          id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
          savedAt: Date.now(),
          stop: stop.trim(),
          note: note.trim(),
          picture,
          quest,
          unlock,
          reference,
          hypothesis: clue ?? undefined,
          source: wearTime !== undefined ? 'wearable' : 'phone',
          capturedAt: wearTime,
        },
        draftToken.current,
      )
      draftToken.current = undefined
      saved.current = true
      setItems(list)
      chooseDate('')
      setQuest(undefined)
      setNote('')
      setSearch('')
      clearPhoto()
      show('Recuerdos')
      say('Guardado en este dispositivo.')
    } catch (error) {
      say(error instanceof DOMException && error.name === 'InvalidStateError'
        ? 'El borrador cambió o se borró en otra ventana. Copia tu nota y recarga para revisar.'
        : 'No se pudo guardar. Comprueba el espacio disponible y los permisos del navegador.')
    } finally {
      setBusy(false)
      setSaving(false)
    }
  }
  async function erase(id: string) {
    if (removeId !== id) return
    setRemoveId(undefined)
    try {
      const reviewed = items.find((item) => item.id === id)
      if (!reviewed) return
      setItems(await fieldbook({ remove: reviewed }))
      setSimilar(undefined)
      say('Recuerdo borrado.')
    } catch {
      say('No se borró nada. Recarga para comprobar si el recuerdo cambió en otra ventana.')
    }
  }

  if (failed)
    return (
      <div role="alert">
        {message}
        <button onClick={() => location.reload()}>Volver a abrir</button>
      </div>
    )
  if (!ready) return <p role="status">Abriendo el diario…</p>
  return (
    <fieldset className="field" disabled={saving}>
      <h1>Diario de viaje</h1>
      <div className="tabs" role="group" aria-label="Diario">
        {(['Anotar', 'Misiones', 'Recuerdos'] as const).map((tab) => (
          <button key={tab} className="toggle" aria-pressed={page === tab} onClick={() => show(tab)}>
            {tab}
          </button>
        ))}
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {page !== 'Recuerdos' && (
        <div>
          <div className="stop-heading">
            <label htmlFor="trip-stop">Lugar del viaje</label>
            <select aria-label="Paradas de Sri Lanka" value="" onChange={(e) => editStop(e.target.value)}>
              <option value="" disabled>
                Sri Lanka
              </option>
              {sriLanka.map(({ stop }) => (
                <option key={stop}>{stop}</option>
              ))}
            </select>
          </div>
          <div className="stops" aria-label="Accesos rápidos">
            {sriLanka.map(({ stop: name }) => (
              <button
                key={name}
                className="secondary"
                aria-pressed={name === stop}
                onClick={() => editStop(name)}
              >
                {name} · {progress(items, name).size}/{catalogue.length}
              </button>
            ))}
          </div>
          <input
            id="trip-stop"
            maxLength={150}
            value={stop}
            placeholder="Una plaza, una ciudad o una ruta"
            onChange={(e) => editStop(e.target.value)}
          />
        </div>
      )}
      {page === 'Misiones' && (
        <>
          <p>Completa un reto con una nota o una imagen. Cada lugar conserva sus propias misiones.</p>
          <progress aria-label="Misiones cumplidas" max={catalogue.length} value={done.size} />
          <small>
            {done.size} de {catalogue.length} completadas
          </small>
          {catalogue.map((id) => (
            <article key={id}>
              <span className="eyebrow">{quests[id][0]}</span>
              <p className="passage">{missionPrompt(stop, id)}</p>
              <button
                className="secondary"
                disabled={done.has(id)}
                onClick={() => {
                  if (!stop.trim()) return say('Escribe primero el lugar del viaje.')
                  setQuest(id)
                  show('Anotar')
                }}
              >
                {done.has(id) ? 'Completada' : 'Elegir misión de ' + quests[id][0].toLowerCase()}
              </button>
            </article>
          ))}
        </>
      )}
      {page === 'Anotar' && (
        <>
          {quest && (
            <div className="mission">
              <strong>{missionPrompt(stop, quest)}</strong>
              <button
                className="link"
                onClick={() => {
                  cancel()
                  setQuest(undefined)
                }}
              >
                Quitar misión
              </button>
            </div>
          )}
          <label>
            Nota del viaje
            <textarea
              maxLength={600}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="¿Qué quieres recordar de este lugar?"
            />
          </label>
          <input
            hidden
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Selecciona una imagen"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file && picker.current === turn.current) void loadPhoto(file)
            }}
          />
          <div className="row">
            <button
              className="secondary"
              disabled={busy}
              onClick={() => {
                cancel()
                picker.current = turn.current
                input.current?.click()
              }}
            >
              {picture ? 'Cambiar foto' : 'Añadir foto'}
            </button>
            {bridge.available && (
              <button className="secondary" disabled={busy} onClick={() => void capture()}>
                Foto con gafas
              </button>
            )}
          </div>
          {picture && (
            <>
              <img className="snapshot" src={picture.jpeg} alt="Vista previa de tu foto" />
              <button className="link" onClick={clearPhoto}>
                Quitar foto
              </button>
              <div className="mission">
                <span className="eyebrow">Identificación visual</span>
                <p>
                  Compara la composición y el color con tus fotos abiertas. Una semejanza es solo una pista.
                </p>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => setSimilar(matchPhoto(picture.signature, items, Date.now()) ?? null)}
                >
                  Buscar parecidos
                </button>
                {similar === null && (
                  <p role="status">No hay una coincidencia local clara. Prueba otra foto con más luz.</p>
                )}
                {similar && (
                  <div className="souvenir">
                    <img src={similar.picture!.jpeg} alt="Referencia del diario" />
                    <div>
                      <small>Posible parecido · {stamp(similar.savedAt)}</small>
                      <strong>{similar.stop}</strong>
                      <p>{similar.note}</p>
                    </div>
                  </div>
                )}
                {available && vision && (
                  <>
                    <p className="muted">
                      Comparte solo esta imagen con el servidor de Ollama configurado. Evita personas o
                      documentos.
                    </p>
                    <button disabled={busy} onClick={() => void consult('recognize')}>
                      Consultar Ollama · 1 ud.
                    </button>
                  </>
                )}
                {clue === null && <p role="status">El modelo no pudo identificar el objeto.</p>}
                {clue && (
                  <>
                    <p>
                      <strong>Hipótesis de Ollama · {clue.candidate}</strong>
                      <br />
                      {clue.detail}
                    </p>
                    <button
                      className="link"
                      onClick={() => {
                        setTerm(clue.candidate)
                        setLinks(undefined)
                      }}
                    >
                      Revisar el nombre antes de buscar
                    </button>
                  </>
                )}
              </div>
            </>
          )}
          {available && (
            <details open={!!clue}>
              <summary>Buscar referencias públicas</summary>
              <label>
                Tema a contrastar
                <input
                  value={term}
                  disabled={busy}
                  maxLength={100}
                  onChange={(e) => {
                    setTerm(e.target.value)
                    setLinks(undefined)
                  }}
                />
              </label>
              <p className="muted">
                Solo el tema se enviará a Wikipedia en español. Los enlaces son candidatos para tu revisión.
              </p>
              <button
                className="secondary"
                disabled={busy || !term.trim()}
                onClick={() => void consult('references')}
              >
                Buscar en Wikipedia · 1 ud.
              </button>
              {links && !links.length && <p>No se han encontrado artículos.</p>}
              {links?.map((hit) => (
                <div key={hit.page} className="citation">
                  <a href={articleUrl(hit.page)} target="_blank" rel="noopener noreferrer">
                    {hit.title} ↗
                  </a>
                  <button className="link" onClick={() => setReference(hit)}>
                    Adjuntar enlace
                  </button>
                </div>
              ))}
            </details>
          )}
          {reference && (
            <div className="mission">
              <small>Enlace que has elegido</small>
              <strong>{reference.title}</strong>
              <button className="link" onClick={() => setReference(undefined)}>
                Quitar enlace
              </button>
            </div>
          )}
          <details>
            <summary>
              {date ? Number.isFinite(unlock) ? 'Cápsula · ' + stamp(unlock!) : 'Revisa la hora de apertura'
                : 'Convertir en cápsula del tiempo'}
            </summary>
            <p className="muted">
              La hora elegida se adapta al cambiar de zona. La nota y la foto se ocultan en el diario, sin
              cifrado ni alarma.
            </p>
            <label>
              Abrir a partir de
              <input type="datetime-local" value={date} onChange={(e) => chooseDate(e.target.value)} />
            </label>
            {date && (
              <button className="link" onClick={() => chooseDate('')}>
                Quitar fecha
              </button>
            )}
          </details>
          <small>
            El diario guarda una copia reducida en este navegador. Las fotos y las notas no se suben al
            guardar.
          </small>
          <small role="status">{draftStatus}</small>
          {busy && !pending.current && (
            <button className="plain" onClick={cancel}>
              Cancelar captura
            </button>
          )}
          {busy && pending.current && (
            <button className="plain" onClick={cancel}>
              Cancelar consulta
            </button>
          )}
          <button disabled={busy} onClick={() => void save()}>
            {busy
              ? 'Procesando…'
              : date
                ? 'Guardar cápsula'
                : quest
                  ? 'Completar misión'
                  : 'Guardar recuerdo'}
          </button>
        </>
      )}
      {page === 'Recuerdos' && (
        <>
          <Copies
            items={items}
            update={(list) => {
              setItems(list)
              setSimilar(undefined)
              setSearch('')
              setRemoveId(undefined)
            }}
          />
          <label>
            Buscar recuerdos
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Lugar o texto de la nota"
            />
          </label>
          {!matches.length && (
            <p>
              {items.length
                ? 'Prueba con otro término.'
                : 'Todavía no hay recuerdos. Empieza con una foto o una nota.'}
            </p>
          )}
          {matches.map((item) => (
            <article key={item.id}>
              <span className="eyebrow">
                {item.quest ? quests[item.quest][0] + ' · Completada' : item.unlock ? 'Cápsula' : 'Recuerdo'}
              </span>
              <h2>{item.stop}</h2>
              <small>
                {stamp(item.capturedAt ?? item.savedAt)} ·{' '}
                {item.source === 'wearable' ? 'Gafas' : 'Este dispositivo'}
              </small>
              {visible(item, now) ? (
                <>
                  {item.picture && (
                    <img className="snapshot" src={item.picture.jpeg} alt={'Foto en ' + item.stop} />
                  )}
                  {item.hypothesis && (
                    <p>
                      Hipótesis de Ollama · {item.hypothesis.candidate} · {item.hypothesis.detail}
                    </p>
                  )}
                  {item.reference && (
                    <div>
                      <small>Enlace elegido al guardar</small>
                      {navigator.onLine && articleUrl(item.reference.page) ? (
                        <a href={articleUrl(item.reference.page)} rel="noopener noreferrer" target="_blank">
                          {item.reference.title} ↗
                        </a>
                      ) : (
                        <strong>{item.reference.title}</strong>
                      )}
                    </div>
                  )}
                  {item.note && (
                    <>
                      <p className="passage">{item.note}</p>
                      <Player lines={[item.note]} />
                    </>
                  )}
                </>
              ) : (
                <p className="notice">Se abrirá el {stamp(item.unlock!)}.</p>
              )}
              {removeId === item.id ? (
                <div className="notice">
                  ¿Borrar este recuerdo y su imagen del dispositivo?
                  <div className="row">
                    <button onClick={() => void erase(item.id)}>Confirmar borrado</button>
                    <button className="secondary" onClick={() => setRemoveId(undefined)}>
                      Conservar
                    </button>
                  </div>
                </div>
              ) : (
                <button className="link" onClick={() => setRemoveId(item.id)}>
                  Borrar recuerdo
                </button>
              )}
            </article>
          ))}
        </>
      )}
    </fieldset>
  )
}
