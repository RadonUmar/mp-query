import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import Waveform from './Waveform'

const ICONS = {
  NMR:  <circle cx="12" cy="12" r="8" strokeWidth="1.5" stroke="currentColor" fill="none" />,
  SEM:  <><circle cx="12" cy="12" r="5" strokeWidth="1.5" stroke="currentColor" fill="none" /><circle cx="12" cy="12" r="2" fill="currentColor" /></>,
  XRD:  <><path d="M4 12 L12 4 L20 12 L12 20 Z" strokeWidth="1.5" stroke="currentColor" fill="none" /></>,
  MS:   <><path d="M4 16 L7 8 L10 14 L13 6 L16 12 L20 16" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" /></>,
  AFM:  <><path d="M12 4 L12 14 M10 14 L14 14 M8 17 L16 17" strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" /></>,
  HPLC: <><rect x="6" y="6" width="4" height="12" rx="1" strokeWidth="1.5" stroke="currentColor" fill="none" /><rect x="14" y="9" width="4" height="9" rx="1" strokeWidth="1.5" stroke="currentColor" fill="none" /></>,
  EDS:  <><path d="M4 16 L8 8 L10 14 L12 10 L14 14 L16 8 L20 16" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" /></>,
  DSC:  <><path d="M4 16 C6 16 8 8 10 8 S14 16 16 16 S20 12 20 12" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" /></>,
}

function Sparkline({ status }) {
  const points = Array.from({ length: 20 }, (_, i) => {
    const base = status === 'offline' ? 4 : status === 'running' ? 3 + Math.random() * 14 : 2 + Math.random() * 8
    return base
  })
  const max = Math.max(...points)
  const W = 120, H = 24
  const pts = points.map((v, i) => `${(i / (points.length - 1)) * W},${H - (v / max) * (H - 2)}`).join(' ')

  return (
    <div className="card-sparkline">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <polyline
          points={pts}
          fill="none"
          stroke={status === 'running' ? 'var(--accent-p)' : status === 'offline' ? 'var(--border)' : 'var(--accent-s)'}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.6"
        />
      </svg>
    </div>
  )
}

function ElapsedTimer({ runStart }) {
  const [elapsed, setElapsed] = useState('')

  useEffect(() => {
    const update = () => {
      const ms = Date.now() - runStart
      const s = Math.floor(ms / 1000)
      const m = Math.floor(s / 60)
      const h = Math.floor(m / 60)
      setElapsed(`${String(h).padStart(2,'0')}:${String(m % 60).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [runStart])

  return <span style={{ color: 'var(--accent-p)' }}>{elapsed}</span>
}

export default function InstrumentCard({ instrument, onClick }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotX = useSpring(useTransform(y, [-80, 80], [4, -4]), { stiffness: 300, damping: 30 })
  const rotY = useSpring(useTransform(x, [-80, 80], [-4, 4]), { stiffness: 300, damping: 30 })

  const handleMove = e => {
    const rect = e.currentTarget.getBoundingClientRect()
    x.set(e.clientX - rect.left - rect.width / 2)
    y.set(e.clientY - rect.top - rect.height / 2)
  }
  const handleLeave = () => { x.set(0); y.set(0) }

  const { type, name, model, status, sample, endpoint, lastActivity, runStart, waveType, color } = instrument

  const badgeCls = status === 'running' ? 'badge-running' : status === 'online' ? 'badge-online' : 'badge-offline'
  const badgeLabel = status === 'running' ? 'Running' : status === 'online' ? 'Online' : 'Offline'

  return (
    <motion.div
      className={`instr-card${status === 'running' ? ' running' : ''}`}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', transformPerspective: 800 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={() => onClick(instrument)}
      whileHover={{ z: 6 }}
    >
      {/* Waveform background */}
      {waveType && status === 'running' && (
        <div className="card-waveform-wrap">
          <Waveform type={waveType} color={color} />
        </div>
      )}

      <div className="card-top">
        <div className="card-icon" style={{ color: status === 'offline' ? 'var(--text-m)' : color }}>
          <svg width="20" height="20" viewBox="0 0 24 24">
            {ICONS[type]}
          </svg>
        </div>
        <div className={`card-badge ${badgeCls}`}>
          <span className="badge-dot" />
          {badgeLabel}
        </div>
      </div>

      <div className="card-name">{name}</div>
      <div className="card-model">{model}</div>

      <div className="card-rows">
        {sample && (
          <div className="card-row">
            <span className="card-row-k">Sample</span>
            <span className="card-row-v" style={{ color: 'var(--accent-p)' }}>{sample}</span>
          </div>
        )}
        {status === 'running' && runStart && (
          <div className="card-row">
            <span className="card-row-k">Elapsed</span>
            <span className="card-row-v"><ElapsedTimer runStart={runStart} /></span>
          </div>
        )}
        <div className="card-row">
          <span className="card-row-k">Activity</span>
          <span className="card-row-v">{lastActivity}</span>
        </div>
      </div>

      <Sparkline status={status} />

      <div className="card-endpoint">{endpoint}</div>
      <div className="card-cta">View MCP Tools →</div>
    </motion.div>
  )
}
