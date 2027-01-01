import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { identity, safeSource } from '../../packages/domain/guide.ts'
import type { Place, Visit, Finding, Passage, Topic } from '../../packages/domain/guide.ts'
import { approximate } from '../../packages/places/search.ts'
import { notebook } from './storage.ts'
import type { Note } from './storage.ts'
import { Field } from './field.tsx'
import { Player } from './player.tsx'
import './style.css'

const bundled =
  location.pathname.endsWith('/explorar.html') || !!document.querySelector('meta[name=field-only]')
const launchField = bundled || location.hash === '#explorar'

type Screen =
  | 'search'
  | 'manual'
  | 'choose'
  | 'confirm'
  | 'story'
  | 'question'
  | 'saved'
  | 'copy'
  | 'permission'
  | 'field'
const label = (p: Place) => p.city + ' · ' + p.country
const stamp = (time: number) =>
  new Date(time).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })

function GuideApp() {
  const [screen, setScreen] = useState<Screen>(launchField ? 'field' : 'search')
  const [vision, setVision] = useState(false)
  const [fieldStop, setFieldStop] = useState('')
  const [credit, setCredit] = useState<number | null>(null)
  const [example, setExample] = useState('')
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<Place[]>([])
  const [selected, select] = useState<Place>()
  const [result, setResult] = useState<Finding>()
  const [original, setOriginal] = useState<Finding>()
  const [topic, setTopic] = useState<Topic>('detalle')
  const [notes, setNotes] = useState<Note[]>([])
  const [copy, setCopy] = useState<Note>()
  const [message, setMessage] = useState('')
  const [task, setTask] = useState('Abriendo la guía')
  const [online, setOnline] = useState(navigator.onLine)
  const [question, setQuestion] = useState('')
  const pending = useRef<AbortController | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const current = screen === 'copy' ? copy : result
  const passages = current?.passages ?? []
  const ordered = [...passages].sort((a, b) => Number(b.topic === topic) - Number(a.topic === topic))
  const place = screen === 'copy' ? copy?.place : (result?.visit.place ?? selected)
  const locked = credit == null && screen === 'search' && online

  function cancel() {
    pending.current?.abort()
    pending.current = null
    setTask('')
  }
  function go(next: Screen) {
    cancel()
    setScreen(next)
    setMessage('')
  }
  function restart() {
    go('search')
    setQuery('')
    setOptions([])
    select(undefined)
    setResult(undefined)
    setOriginal(undefined)
    setCopy(undefined)
    setQuestion('')
    setTopic('detalle')
  }
  async function run(title: string, work: (signal: AbortSignal) => Promise<void>) {
    cancel()
    const control = new AbortController()
    pending.current = control
    setTask(title)
    setMessage('')
    const timer = setTimeout(() => {
      if (pending.current === control) {
        cancel()
        setMessage('La consulta tarda demasiado. Vuelve a intentarlo.')
      }
    }, 18000)
    try {
      await work(control.signal)
    } catch (e) {
      if (!control.signal.aborted)
        setMessage(
          e instanceof Error && !(e instanceof TypeError)
            ? e.message
            : 'No se pudo conectar. Puedes abrir el cuaderno.',
        )
    } finally {
      clearTimeout(timer)
      if (pending.current === control) {
        setTask('')
        pending.current = null
      }
    }
  }
  async function api<T>(route: string, body: object, signal: AbortSignal): Promise<T> {
    const response = await fetch('/api/' + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
      signal,
      body: JSON.stringify(body),
      cache: 'no-store',
    })
    const data = await response.json()
    signal.throwIfAborted()
    if (response.status === 401) {
      setCredit(null)
      setScreen('search')
      setResult(undefined)
      setOriginal(undefined)
    }
    if (!response.ok) {
      if (typeof data.available === 'number') setCredit(data.available)
      if (route === 'research' && response.status === 409 && selected) {
        setResult(undefined)
        setOriginal(undefined)
        setScreen('confirm')
      }
      throw new Error(data.error)
    }
    setCredit(data.available)
    if (route === 'status') setVision(data.vision === true)
    if (route === 'status') setExample(data.example ?? '')
    return data.value
  }
  function refresh() {
    return run('Abriendo la guía', (s) => api<void>('status', {}, s))
  }
  useEffect(() => {
    notebook('list')
      .then(setNotes)
      .catch(() => setMessage('No se pudo abrir el cuaderno de este dispositivo.'))
    if (navigator.onLine && !bundled) void refresh()
    else setTask('')
    const disconnect = () => {
      cancel()
      setOnline(false)
    }
    const connect = () => {
      setOnline(true)
      if (!bundled) void refresh()
    }
    const hide = () => {
      if (document.hidden && pending.current) {
        cancel()
        setMessage('Consulta interrumpida. Puedes repetirla.')
      }
    }
    const route = () => {
      if (!bundled && location.hash === '#explorar') {
        setScreen('field')
        if (navigator.onLine) void refresh()
      }
    }
    window.addEventListener('hashchange', route)
    window.addEventListener('offline', disconnect)
    window.addEventListener('online', connect)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('hashchange', route)
      window.removeEventListener('offline', disconnect)
      window.removeEventListener('online', connect)
      document.removeEventListener('visibilitychange', hide)
      cancel()
    }
  }, [])
  useEffect(() => {
    heading.current?.focus()
  }, [screen, task])
  function find(near = false) {
    void run(near ? 'Buscando cerca de ti' : 'Buscando el lugar', async (signal) => {
      let input: object = { query }
      if (near) {
        if (!navigator.geolocation) throw new Error('Este dispositivo no ofrece ubicación. Escribe el lugar.')
        const sample = await new Promise<GeolocationPosition>((ok, fail) =>
          navigator.geolocation.getCurrentPosition(
            ok,
            () => fail(new Error('Ubicación no disponible. Escribe el lugar.')),
            { maximumAge: 0, timeout: 9000 },
          ),
        )
        signal.throwIfAborted()
        input = { area: approximate(sample.coords) }
      }
      const places = await api<Place[]>('places', input, signal)
      select(undefined)
      setOptions(places)
      if (!places.length) {
        setScreen('manual')
        setMessage('Sin coincidencias en el archivo. Prueba con la identidad completa.')
      } else if (places.length === 1) {
        select(places[0])
        setScreen('confirm')
      } else setScreen('choose')
    })
  }
  function research(follow = false) {
    void run('Buscando fuentes', async (signal) => {
      const visit = follow ? result!.visit : await api<Visit>('visits', { place: selected }, signal)
      setTask('Comprobando los datos')
      const data = await api<Finding>(
        'research',
        { id: visit.id, generation: visit.generation, question: follow ? question : undefined },
        signal,
      )
      if (!follow) setOriginal(data)
      setResult(data)
      setTopic('detalle')
      setScreen('story')
    })
  }
  function save() {
    void run('Guardando', async (signal) => {
      const note = { key: identity(place!), place: place!, passages, savedAt: Date.now() }
      const next = await notebook('save', note)
      signal.throwIfAborted()
      setNotes(next)
      setMessage('Visita guardada en este dispositivo.')
    })
  }
  async function erase() {
    if (
      !window.confirm(
        '¿Borrar todas las visitas y el diario de viaje, incluidas las fotos, misiones y cápsulas?',
      )
    )
      return
    try {
      setNotes(await notebook('clear'))
    } catch {
      return setMessage('No se pudo completar el borrado. Vuelve a intentarlo.')
    }
    // The local transaction has committed. A failed session cleanup must
    // never prompt the traveller to erase the notebook a second time.
    restart()
    setMessage('Cuaderno borrado.')
    if (!online || credit === null) return
    const control = new AbortController()
    pending.current = control
    const timeout = setTimeout(() => control.abort(), 4000)
    try {
      const response = await fetch('/api/end', {
        method: 'POST',
        body: '{}',
        signal: control.signal,
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
      })
      if (!response.ok) throw Error()
    } catch {
      if (pending.current === control)
        setMessage('Cuaderno borrado en este dispositivo. No se pudo confirmar el cierre de la visita en el servidor.')
    } finally {
      clearTimeout(timeout)
      if (pending.current === control) pending.current = null
    }
  }

  function passage(p: Passage) {
    return (
      <article key={p.text}>
        <div className="eyebrow">{p.topic === 'detalle' ? 'Levanta la vista' : 'Historia'}</div>
        <p className="passage">{p.text}</p>
        {online && safeSource(p.url) ? (
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            {p.title}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 13 13 3M5 3h8v8" stroke="currentColor" fill="none" strokeWidth="1.5" />
            </svg>
          </a>
        ) : (
          <strong>{p.title}</strong>
        )}
        <small>
          Consultado el {stamp(p.checkedAt)}
          {p.expiresAt <= Date.now() ? ' · Referencia caducada' : ''}
        </small>
      </article>
    )
  }

  function openField(stop = '') {
    setFieldStop(stop)
    go('field')
  }

  function content() {
    if (screen === 'field')
      return (
        <Field
          initialStop={fieldStop}
          available={online && credit !== null}
          vision={vision}
          setCredit={setCredit}
        />
      )
    if (task)
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            {task}…
          </h1>
          <button
            className="secondary"
            onClick={() => {
              cancel()
              setMessage('Operación interrumpida.')
            }}
          >
            Cancelar
          </button>
        </>
      )
    if (locked)
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            Abre tu paseo
          </h1>
          <p>Usa el pase de un solo uso que aparece en la terminal. Dura 24 horas.</p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const code = new FormData(event.currentTarget).get('code')
              void run('Abriendo el paseo', (s) => api<void>('passes/redeem', { code }, s))
            }}
          >
            <label>
              Pase de acceso
              <input name="code" type="password" autoComplete="off" maxLength={70} required />
            </label>
            <button>Entrar</button>
          </form>
          <button className="plain" onClick={() => void refresh()}>
            Comprobar conexión
          </button>
        </>
      )
    if (screen === 'search')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            ¿Dónde estás?
          </h1>
          <p>Escribe un lugar y una ciudad. Confirma la parada antes de escuchar su historia.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              find()
            }}
          >
            <label>
              Lugar y localidad
              <input
                name="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nombre, ciudad, país"
                required
                maxLength={300}
              />
            </label>
            {example && (
              <button className="link" type="button" onClick={() => setQuery(example)}>
                Prueba con «{example}»
              </button>
            )}
            <button disabled={!online}>
              Buscar lugar <span>→</span>
            </button>
          </form>
          <button className="plain" disabled={!online} onClick={() => go('permission')}>
            Usar mi ubicación
          </button>
          <button
            className="plain"
            disabled={!online}
            onClick={() => {
              select(undefined)
              setOptions([])
              go('manual')
            }}
          >
            Introducir a mano
          </button>
        </>
      )
    if (screen === 'permission')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            Lugares cercanos
          </h1>
          <p>
            Usaremos una muestra en primer plano. Solo enviaremos al servidor local una zona redondeada a tres
            decimales para buscar hasta 300 m. Puede revelar tu ubicación.
          </p>
          <button onClick={() => find(true)}>Permitir una consulta</button>
          <button className="plain" onClick={() => go('search')}>
            Escribir el lugar
          </button>
        </>
      )
    if (screen === 'manual')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            Identifica la parada
          </h1>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              select({
                name: String(data.get('name')),
                city: String(data.get('city')),
                country: String(data.get('country')),
              })
              go('confirm')
            }}
          >
            <label>
              Nombre
              <input
                name="name"
                required
                maxLength={100}
                defaultValue={selected?.name ?? query.split(',')[0]}
              />
            </label>
            <label>
              Ciudad
              <input
                name="city"
                required
                maxLength={100}
                defaultValue={selected?.city ?? query.split(',')[1]}
              />
            </label>
            <label>
              País
              <input
                name="country"
                required
                maxLength={100}
                defaultValue={selected?.country ?? query.split(',')[2]}
              />
            </label>
            <button>Revisar lugar</button>
          </form>
          <button className="plain" onClick={() => go('search')}>
            Volver
          </button>
        </>
      )
    if (screen === 'choose')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            ¿Cuál de estos?
          </h1>
          <p>Candidatos del archivo de simulación.</p>
          {options.map((p) => (
            <button
              className="entry"
              key={identity(p)}
              onClick={() => {
                select(p)
                go('confirm')
              }}
            >
              {p.name}
              <small>{label(p)}</small>
            </button>
          ))}
          <button className="plain" onClick={() => go('manual')}>
            Ninguno de estos
          </button>
          <button className="plain" onClick={() => go('search')}>
            Volver
          </button>
        </>
      )
    if (screen === 'confirm' && selected)
      return (
        <>
          <div className="eyebrow">¿Es este el lugar?</div>
          <h1 ref={heading} tabIndex={-1}>
            {selected.name}
          </h1>
          <p>{label(selected)}</p>
          <p className="muted">La investigación usa el archivo de simulación. No se consultará la web.</p>
          <button disabled={!online} onClick={() => research()}>
            Confirmar lugar
          </button>
          <button className="plain" onClick={() => go('manual')}>
            Cambiar
          </button>
          <button className="plain" onClick={() => go(options.length > 1 ? 'choose' : 'search')}>
            Volver
          </button>
        </>
      )
    if (screen === 'saved')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            Mi cuaderno
          </h1>
          <button className="secondary" onClick={() => openField()}>
            Abrir diario de viaje
          </button>
          {notes.length ? (
            notes.map((n) => (
              <button
                key={n.key}
                className="entry"
                onClick={() => {
                  setCopy(n)
                  setTopic('detalle')
                  go('copy')
                }}
              >
                {n.place.name}
                <small>
                  {label(n.place)} · {stamp(n.savedAt)}
                </small>
              </button>
            ))
          ) : (
            <p>Aún no has guardado ninguna visita.</p>
          )}
          <button className="plain" onClick={restart}>
            Volver a la guía
          </button>
          <button className="link" onClick={erase}>
            Borrar paseo
          </button>
        </>
      )
    if (screen === 'question')
      return (
        <>
          <h1 ref={heading} tabIndex={-1}>
            ¿Qué quieres saber?
          </h1>
          <p>{place!.name}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              research(true)
            }}
          >
            <label>
              Pregunta
              <input
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={240}
                placeholder="¿En qué año se construyó?"
              />
            </label>
            <button disabled={!online}>Consultar fuentes</button>
          </form>
          <button className="plain" onClick={() => go('story')}>
            Volver al relato
          </button>
        </>
      )
    return (
      <>
        <div className="eyebrow">
          {screen === 'copy'
            ? 'Copia local · ' + stamp(copy!.savedAt)
            : result?.cached
              ? 'Archivo · Reutilizado'
              : 'Archivo de simulación'}
        </div>
        <h1 ref={heading} tabIndex={-1}>
          {place!.name}
        </h1>
        <p>{label(place!)}</p>
        {!passages.length && (
          <p role="status">
            Faltan fuentes para responder con seguridad. Puedes corregir el lugar o probar otra pregunta.
          </p>
        )}
        {screen === 'story' && result?.status === 'partial' && (
          <p>Hay datos que no hemos podido confirmar.</p>
        )}
        {new Set(passages.map((p) => p.topic)).size > 1 && (
          <div className="row">
            {(['detalle', 'historia'] as const).map((t) => (
              <button className="toggle" key={t} aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t === 'detalle' ? 'Explorar' : 'Historia'}
              </button>
            ))}
          </div>
        )}
        {ordered.map(passage)}
        {ordered.length > 0 && (
          <Player
            key={JSON.stringify([topic, ...ordered.map((p) => p.text)])}
            lines={ordered.map((p) => p.text)}
          />
        )}
        {screen === 'copy' ? (
          <button className="secondary" onClick={() => go('saved')}>
            Volver al cuaderno
          </button>
        ) : (
          <>
            <div className="row">
              <button
                onClick={() => {
                  setQuestion('')
                  go('question')
                }}
                disabled={!online}
              >
                Preguntar
              </button>
              {result === original && passages.length > 0 && passages.every((p) => p.save) && (
                <button className="secondary" onClick={save}>
                  Guardar
                </button>
              )}
            </div>
            {result !== original && (
              <button
                className="plain"
                onClick={() => {
                  setResult(original)
                  setTopic('detalle')
                  go('story')
                }}
              >
                Volver al relato
              </button>
            )}
            {!passages.length && (
              <button className="plain" onClick={() => go('manual')}>
                Corregir lugar
              </button>
            )}
          </>
        )}
        <button
          className="secondary"
          onClick={() => openField([place!.name, place!.city, place!.country].join(', '))}
        >
          Anotar en esta parada
        </button>
        <button className="plain" onClick={restart}>
          Otro lugar
        </button>
      </>
    )
  }

  return (
    <>
      <header>
        <button className="brand" disabled={bundled} onClick={restart}>
          <img src="./compass.svg" alt="" width="42" height="42" />
          Travel Companion
        </button>
        {!bundled && (
          <button className="counter" onClick={() => go('saved')}>
            Cuaderno · {notes.length}
          </button>
        )}
      </header>
      <main>
        <aside aria-hidden="true">
          <div className="kicker">
            Guía de bolsillo <span>✦</span> A pie
          </div>
          <div className="illustration"></div>
          <div className="caption">Una historia en cada parada.</div>
        </aside>
        <section>
          <div className="overline">
            <span>{screen === 'field' ? 'De paseo' : 'Simulación local'}</span>
            {screen !== 'field' && (
              <button className="diary-link" onClick={() => openField()}>
                Diario de viaje ↗
              </button>
            )}
            {screen === 'field' && !bundled && (
              <button className="diary-link" onClick={restart}>
                Volver a la guía
              </button>
            )}
            {credit !== null && (
              <span className={credit < 4 ? 'warning' : ''}>
                {credit < 4 ? 'Saldo bajo' : 'Saldo'} · {credit} uds.
              </span>
            )}
          </div>
          {!online && (
            <p className="notice" role="status">
              Sin conexión. Puedes leer tus visitas guardadas.
            </p>
          )}
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
          {content()}
        </section>
      </main>
      <footer>Sin llamadas de pago. El cuaderno se guarda en este navegador.</footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<GuideApp />)
if (!bundled && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
if (bundled && location.origin === 'http://127.0.0.1:8871' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/offline.js').catch(() => {
    const warning = document.createElement('p')
    warning.setAttribute('role','alert')
    warning.textContent = 'No se pudo preparar la copia sin conexión.'
    document.body.prepend(warning)
  })
