import { useState, useRef, useEffect } from 'react'

let owner: { id: object; pause: () => void } | undefined

export function Player({ lines }: { lines: string[] }) {
  const synth = window.speechSynthesis
  const getVoice = () => synth?.getVoices().find((v) => v.localService && /^es(-|$)/i.test(v.lang))
  const [voice, setVoice] = useState(getVoice)
  const [status, setStatus] = useState<'idle' | 'reading' | 'paused' | 'error'>('idle')
  const id = useRef({})
  const index = useRef(0)
  const version = useRef(0)
  const [active, setActive] = useState(0)
  function stop() {
    version.current++
    if (owner?.id === id.current) {
      owner = undefined
      synth?.cancel()
    }
  }
  function pause() {
    stop()
    setStatus('paused')
  }
  useEffect(() => {
    const voices = () => setVoice(getVoice())
    const hide = () => {
      if (document.hidden && owner?.id === id.current) pause()
    }
    synth?.addEventListener('voiceschanged', voices)
    document.addEventListener('visibilitychange', hide)
    return () => {
      stop()
      synth?.removeEventListener('voiceschanged', voices)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  function start(reset = false) {
    if (!voice || document.hidden) return
    stop()
    owner?.pause()
    owner = { id: id.current, pause }
    const turn = version.current
    if (reset) index.current = 0
    const read = () => {
      if (turn !== version.current) return
      if (index.current === lines.length) {
        owner = undefined
        index.current = 0
        setActive(0)
        return setStatus('idle')
      }
      setActive(index.current + 1)
      const utterance = new SpeechSynthesisUtterance(lines[index.current])
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.onend = () => {
        if (turn === version.current) {
          index.current++
          read()
        }
      }
      utterance.onerror = () => {
        if (turn === version.current) {
          owner = undefined
          setStatus('error')
        }
      }
      setStatus('reading')
      synth.speak(utterance)
    }
    read()
  }
  if (!voice || !window.SpeechSynthesisUtterance)
    return <p className="muted">No hay una voz local en español. Puedes leer el relato.</p>
  return (
    <div>
      <div className="row">
        <button className="secondary" onClick={() => (status === 'reading' ? pause() : start())}>
          {status === 'reading' ? 'Pausar' : status === 'paused' ? 'Continuar relato' : 'Escuchar'}
        </button>
        <button className="plain" onClick={() => start(true)}>
          Repetir
        </button>
      </div>
      {active > 0 && <progress aria-label="Pasaje actual" max={lines.length} value={active} />}
      {status === 'error' && <p role="status">No se pudo leer este pasaje.</p>}
    </div>
  )
}
