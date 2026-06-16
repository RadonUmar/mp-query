import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RECONCILIATION_STEPS } from '../data/sources'

const STATUS_COLORS = {
  detect: '#E8B44A',
  search: '#8B6BE8',
  validate: '#4AE8C8',
  propose: '#4AE87A',
  wait: '#F0EEE8',
}

function StepLine({ text, index }) {
  const [chars, setChars] = useState(0)
  useEffect(() => {
    const id = setInterval(() => {
      setChars(c => {
        if (c >= text.length) { clearInterval(id); return c }
        return c + 1
      })
    }, 14)
    return () => clearInterval(id)
  }, [text])
  return (
    <span style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-m)', fontSize: 12.5, lineHeight: 1.7, color: 'var(--text-m)' }}>
      {text.slice(0, chars)}
    </span>
  )
}

export default function ReconciliationPanel({ onApprove, onReject, onReset }) {
  const [visibleSteps, setVisibleSteps] = useState([])
  const [done, setDone] = useState(false)
  const [approved, setApproved] = useState(false)
  const [rejected, setRejected] = useState(false)
  const timerRef = useRef([])

  const startAnimation = () => {
    setVisibleSteps([])
    setDone(false)
    setApproved(false)
    setRejected(false)
    timerRef.current.forEach(clearTimeout)
    timerRef.current = []

    RECONCILIATION_STEPS.forEach((step, i) => {
      const id = setTimeout(() => {
        setVisibleSteps(prev => [...prev, i])
        if (i === RECONCILIATION_STEPS.length - 1) {
          setTimeout(() => setDone(true), 800)
        }
      }, step.t)
      timerRef.current.push(id)
    })
  }

  useEffect(() => {
    startAnimation()
    return () => timerRef.current.forEach(clearTimeout)
  }, [])

  const handleApprove = () => {
    setApproved(true)
    setTimeout(onApprove, 1400)
  }

  const handleReject = () => {
    setRejected(true)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="recon-panel"
    >
      {/* Panel header */}
      <div className="recon-panel-head">
        <div>
          <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 4 }}>
            Agent Reconciliation — dsc-02.lab.local
          </div>
          <div style={{ fontFamily: 'var(--font-d)', fontSize: 17, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Schema drift detected — awaiting mapping approval
          </div>
        </div>
        <button
          onClick={() => { startAnimation(); onReset && onReset() }}
          style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', border: '1px solid var(--border)', padding: '5px 12px', borderRadius: 'var(--r-sm)', transition: 'all 0.15s', cursor: 'pointer', background: 'none' }}
        >
          ↺ Replay
        </button>
      </div>

      <div className="recon-body">
        {/* Left: What changed */}
        <div className="recon-left">
          <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 16 }}>
            What Changed
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>New column detected</div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 15, color: 'var(--warning)', background: 'rgba(232,180,74,0.08)', border: '1px solid rgba(232,180,74,0.2)', padding: '10px 14px', borderRadius: 'var(--r-sm)' }}>
              'enthalpy_J_g'
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Previous schema</div>
            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', overflow: 'hidden' }}>
              {['heat_flow_mW', 'temperature_C', 'time_s', 'sample_mass_mg'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', borderBottom: '1px solid var(--border)', background: 'var(--surface-el)' }}>
                  <span style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-p)' }}>{f}</span>
                  <span style={{ fontFamily: 'var(--font-m)', fontSize: 9.5, color: 'var(--success)', background: 'rgba(74,232,122,0.08)', padding: '2px 7px', borderRadius: 2 }}>canonical</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', background: 'rgba(232,180,74,0.06)' }}>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--warning)' }}>enthalpy_J_g</span>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: 9.5, color: 'var(--warning)', background: 'rgba(232,180,74,0.12)', padding: '2px 7px', borderRadius: 2 }}>NEW</span>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Sample values</div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-p)', background: 'var(--surface-el)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: 'var(--r-sm)' }}>
              <div style={{ color: 'var(--text-m)', fontSize: 10.5, marginBottom: 6 }}>enthalpy_J_g (first 8 values):</div>
              [12.4, 18.7, 9.2, 31.5, 24.1, 16.8, 27.3, 11.9]
              <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                {[['Non-null', '1,247'], ['Min', '3.1 J/g'], ['Max', '84.2 J/g'], ['Mean', '21.8 J/g']].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-m)', fontSize: 10.5 }}>{k}</span>
                    <span style={{ color: 'var(--text-p)', fontSize: 10.5 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: 'var(--r-sm)', lineHeight: 1.7 }}>
            <div>Source: <span style={{ color: 'var(--text-p)' }}>dsc-02.lab.local</span></div>
            <div>File: <span style={{ color: 'var(--accent-t)' }}>./data/POLY-DSC-0219.csv</span></div>
            <div>Detected: <span style={{ color: 'var(--text-p)' }}>14:29:03 UTC</span></div>
            <div>Buffered rows: <span style={{ color: 'var(--warning)' }}>1,247</span></div>
          </div>
        </div>

        {/* Right: Agent reasoning trace */}
        <div className="recon-right">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Agent Reasoning Trace
            </div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--accent-t)', background: 'rgba(74,232,200,0.08)', border: '1px solid rgba(74,232,200,0.2)', padding: '3px 10px', borderRadius: 20 }}>
              ta_instruments_dsc250_manual.pdf
            </div>
          </div>

          <div className="reasoning-trace">
            <AnimatePresence>
              {RECONCILIATION_STEPS.map((step, i) => visibleSteps.includes(i) && (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ marginBottom: 20 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', minWidth: 36 }}>
                      [{(step.t / 1000).toFixed(1)}s]
                    </span>
                    <span style={{
                      fontFamily: 'var(--font-m)',
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: STATUS_COLORS[step.status],
                      letterSpacing: '0.02em',
                    }}>
                      ▸ {step.label}
                    </span>
                  </div>
                  <div style={{ paddingLeft: 44 }}>
                    <StepLine text={step.detail} index={i} />
                  </div>
                  {i < RECONCILIATION_STEPS.length - 1 && (
                    <div style={{ paddingLeft: 44, marginTop: 8 }}>
                      <div style={{ width: 1, height: 12, background: 'var(--border)', marginLeft: 4 }} />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {!done && visibleSteps.length < RECONCILIATION_STEPS.length && (
              <div style={{ paddingLeft: 44, display: 'flex', gap: 6 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--text-m)', animation: `dot-blink 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </div>
            )}
          </div>

          {/* Approve/Reject */}
          <AnimatePresence>
            {done && !approved && !rejected && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}
              >
                <button
                  className="btn-primary"
                  style={{ flex: 1, padding: '11px 0', fontSize: 13.5 }}
                  onClick={handleApprove}
                >
                  Approve Mapping →
                </button>
                <button
                  className="btn-secondary"
                  style={{ padding: '11px 20px', fontSize: 13.5 }}
                  onClick={handleReject}
                >
                  Reject
                </button>
              </motion.div>
            )}
            {approved && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', fontFamily: 'var(--font-m)', fontSize: 12.5, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <span style={{ fontSize: 16 }}>✓</span>
                Mapping approved — applying to 1,247 buffered rows and future ingestion...
              </motion.div>
            )}
            {rejected && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', fontFamily: 'var(--font-m)', fontSize: 12.5, color: 'var(--warning)', lineHeight: 1.6 }}
              >
                Mapping rejected — dsc-02 flagged for manual review. Sync remains paused.
                Buffered rows retained (1,247 rows).
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        @keyframes dot-blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </motion.div>
  )
}
