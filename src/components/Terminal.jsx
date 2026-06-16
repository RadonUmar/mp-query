import { useEffect, useRef, useState } from 'react'

const FRAMES = [
  { delay: 0,    type: 'prompt', text: '> agent.call("axis://bruker-nmr-01/acquire")' },
  { delay: 1200, type: 'tree',   text: '  ├─ instrument: Bruker AVANCE III 400 MHz', cls: 'j-key' },
  { delay: 1700, type: 'tree',   text: '  ├─ sample:     LIB-2024-0847', cls: 'j-key' },
  { delay: 2200, type: 'tree',   text: '  ├─ status:     running', cls: 'j-key', valCls: 't-val-s', val: 'running' },
  { delay: 2700, type: 'tree',   text: '  └─ output:     streaming spectrum data...', cls: 'j-key', valCls: 't-val-t', val: 'streaming spectrum data...' },
  { delay: 4000, type: 'blank' },
  { delay: 4200, type: 'prompt', text: '> nmr.get_spectrum(run_id="run_xK9mP2n4")' },
  { delay: 5400, type: 'tree',   text: '  ├─ peaks:      1,847 detected' },
  { delay: 5800, type: 'tree',   text: '  ├─ format:     JCAMP-DX / JSON' },
  { delay: 6200, type: 'tree',   text: '  └─ status:     complete', valCls: 't-val-t', val: 'complete' },
]

function useElapsed(runStart) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setElapsed(Date.now() - runStart), 1000)
    return () => clearInterval(id)
  }, [runStart])
  const s = Math.floor(elapsed / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  return `${String(h).padStart(2,'0')}:${String(m % 60).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`
}

export default function Terminal({ runStart }) {
  const elapsed = useElapsed(runStart)
  const [visible, setVisible] = useState([])
  const [typing, setTyping] = useState({ idx: 0, chars: 0 })
  const timerRef = useRef(null)
  const startRef = useRef(Date.now())

  const schedule = () => {
    startRef.current = Date.now()
    setVisible([])
    setTyping({ idx: 0, chars: 0 })

    FRAMES.forEach((frame, i) => {
      timerRef.current = setTimeout(() => {
        setVisible(v => [...v, i])
        if (frame.type !== 'blank') {
          typeFrame(i, frame.text || '')
        }
      }, frame.delay)
    })

    // Loop
    const total = FRAMES[FRAMES.length - 1].delay + 2500
    timerRef.current = setTimeout(schedule, total)
  }

  const typeFrame = (idx, text) => {
    let chars = 0
    const speed = 22
    const id = setInterval(() => {
      chars++
      setTyping({ idx, chars })
      if (chars >= text.length) clearInterval(id)
    }, speed)
  }

  useEffect(() => {
    schedule()
    return () => clearTimeout(timerRef.current)
  }, [])

  const renderLine = (frame, i) => {
    if (!visible.includes(i)) return null
    const rawText = frame.text || ''
    const chars = typing.idx === i ? typing.chars : rawText.length
    const shown = rawText.slice(0, chars)
    const isTyping = typing.idx === i && chars < rawText.length

    if (frame.type === 'blank') return <div key={i} style={{ height: '0.5em' }} />

    return (
      <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 0 }}>
        {frame.type === 'prompt' ? (
          <>
            <span className="t-prompt">&gt;&nbsp;</span>
            <span className="t-cmd">{shown}</span>
            {isTyping && <span className="cursor" />}
          </>
        ) : (
          <span style={{ color: 'var(--text-m)', fontFamily: 'var(--font-m)' }}>
            {shown}
            {isTyping && <span className="cursor" />}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="terminal-wrap">
      <div className="terminal-bar">
        <span className="term-btn term-btn-r" />
        <span className="term-btn term-btn-y" />
        <span className="term-btn term-btn-g" />
        <span className="terminal-title">axis-agent — bash — 80×24</span>
      </div>
      <div className="terminal-body">
        <div style={{ marginBottom: '12px', fontFamily: 'var(--font-m)', fontSize: '11px', color: 'var(--text-m)' }}>
          <span style={{ color: 'var(--accent-s)' }}>axis</span>
          <span style={{ color: 'var(--border)' }}> @ </span>
          <span style={{ color: 'var(--text-m)' }}>mit-mrsec-2024</span>
          <span style={{ color: 'var(--border)' }}> — </span>
          <span style={{ color: 'var(--accent-t)' }}>3 instruments online</span>
        </div>
        {FRAMES.map((frame, i) => renderLine(frame, i))}
        <div style={{ marginTop: '16px', fontFamily: 'var(--font-m)', fontSize: '11px', color: 'var(--text-m)' }}>
          <span style={{ color: 'var(--text-m)' }}>elapsed: </span>
          <span style={{ color: 'var(--accent-p)' }}>{elapsed}</span>
        </div>
      </div>
    </div>
  )
}
