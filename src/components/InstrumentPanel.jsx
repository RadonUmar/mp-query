import { AnimatePresence, motion } from 'framer-motion'
import { TOOLS } from '../data/tools'

export default function InstrumentPanel({ instrument, onClose }) {
  const inst = instrument

  return (
    <AnimatePresence>
      {inst && (
        <>
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="instr-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="panel-head">
              <div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                  {inst.type} — {inst.location}
                </div>
                <div style={{ fontFamily: 'var(--font-d)', fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 4 }}>
                  {inst.name}
                </div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: 11.5, color: 'var(--text-m)' }}>
                  {inst.model}
                </div>
                <div style={{ marginTop: 10 }}>
                  <span className={`card-badge ${inst.status === 'running' ? 'badge-running' : inst.status === 'online' ? 'badge-online' : 'badge-offline'}`} style={{ display: 'inline-flex' }}>
                    <span className="badge-dot" />
                    {inst.status === 'running' ? 'Running' : inst.status === 'online' ? 'Online / Idle' : 'Offline'}
                  </span>
                </div>
              </div>
              <button className="panel-close" onClick={onClose}>✕</button>
            </div>

            <div className="panel-body">
              {/* MCP Endpoint */}
              <div className="panel-section">
                <div className="panel-section-title">MCP Endpoint</div>
                <div style={{
                  fontFamily: 'var(--font-m)', fontSize: 12,
                  color: 'var(--accent-t)',
                  background: 'var(--surface-el)',
                  border: '1px solid var(--border)',
                  padding: '10px 14px',
                  borderRadius: 'var(--r-sm)',
                }}>
                  {inst.endpoint}
                </div>
              </div>

              {/* Specs */}
              <div className="panel-section">
                <div className="panel-section-title">Instrument Specifications</div>
                <div className="spec-grid">
                  {Object.entries(inst.specs).map(([k, v]) => (
                    <div key={k} className="spec-cell">
                      <div className="spec-k">{k}</div>
                      <div className="spec-v">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent runs */}
              <div className="panel-section">
                <div className="panel-section-title">Recent Runs</div>
                <div className="run-list">
                  {inst.recentRuns.map((run) => (
                    <div key={run.id} className="run-item">
                      <div>
                        <div className="run-id">{run.id}</div>
                        <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', marginTop: 2 }}>{run.sample}</div>
                      </div>
                      <div className="run-meta">
                        <div className="run-time">{run.time}</div>
                        <div className={`run-badge ${run.status}`}>{run.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Available MCP tools */}
              <div className="panel-section">
                <div className="panel-section-title">Available MCP Tools ({inst.tools.length})</div>
                <div className="panel-tool-list">
                  {inst.tools.map(t => (
                    <div key={t} className="panel-tool">{t}</div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
