import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { INITIAL_SOURCES } from '../data/sources'
import ThroughputChart from './ThroughputChart'
import ReconciliationPanel from './ReconciliationPanel'

function formatAgo(secs) {
  if (secs < 60) return `${secs}s ago`
  const m = Math.floor(secs / 60), s = secs % 60
  return s > 0 ? `${m}m ${s}s ago` : `${m}m ago`
}

function SyncDot({ status }) {
  if (status === 'drift') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--warning)' }}>
        <span style={{ fontSize: 13 }}>⚠</span>
      </span>
    )
  }
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 10, height: 10, flexShrink: 0 }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'var(--accent-s)' }} />
      <span style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '1px solid var(--accent-s)', opacity: 0, animation: 'sync-pulse 2.5s ease-out infinite' }} />
    </span>
  )
}

function SourceRow({ src, expanded, onToggle, isApproved }) {
  const isActuallyStable = src.status === 'stable' || (src.status === 'drift' && isApproved)
  const statusLabel = isActuallyStable
    ? `schema: stable`
    : 'schema: DRIFT DETECTED'

  return (
    <div>
      <motion.div
        className={`sync-row${src.status === 'drift' && !isApproved ? ' drift' : ''}${expanded ? ' expanded' : ''}`}
        onClick={onToggle}
        whileHover={{ backgroundColor: src.status === 'drift' && !isApproved ? 'rgba(232,180,74,0.05)' : 'rgba(255,255,255,0.02)' }}
        layout
      >
        {/* Dot */}
        <div style={{ width: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <SyncDot status={src.status === 'drift' && !isApproved ? 'drift' : 'stable'} />
        </div>

        {/* Host */}
        <div style={{ width: 200, flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--font-m)', fontSize: 12.5, color: 'var(--text-p)' }}>{src.host}</div>
        </div>

        {/* Instrument */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-b)', fontSize: 12.5, color: 'var(--text-m)' }}>{src.instrument}</div>
        </div>

        {/* Last sync */}
        <div style={{ width: 130, flexShrink: 0, fontFamily: 'var(--font-m)', fontSize: 11.5, color: 'var(--text-m)' }}>
          {src.status === 'drift' && !isApproved ? '—' : `last sync: ${formatAgo(src.lastSyncAgo)}`}
        </div>

        {/* Row count */}
        <div style={{ width: 90, flexShrink: 0, fontFamily: 'var(--font-m)', fontSize: 12.5, color: 'var(--text-p)', textAlign: 'right' }}>
          {src.rowCount != null ? (
            <motion.span key={src.rowCount} initial={{ color: '#4AE8C8' }} animate={{ color: '#F0EEE8' }} transition={{ duration: 1.2 }}>
              {src.rowCount.toLocaleString()}
            </motion.span>
          ) : '—'}
        </div>

        {/* Schema */}
        <div style={{ width: 180, flexShrink: 0, textAlign: 'right' }}>
          <span style={{
            fontFamily: 'var(--font-m)',
            fontSize: 11,
            padding: '2px 9px',
            borderRadius: 3,
            ...(src.status === 'drift' && !isApproved
              ? { color: 'var(--warning)', background: 'rgba(232,180,74,0.1)', border: '1px solid rgba(232,180,74,0.25)' }
              : { color: 'var(--success)', background: 'rgba(74,232,122,0.07)', border: '1px solid rgba(74,232,122,0.2)' }
            )
          }}>
            {statusLabel}
          </span>
        </div>

        {/* Expand */}
        <div style={{ width: 20, flexShrink: 0, textAlign: 'right', fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-m)', transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'none' }}>
          ∨
        </div>
      </motion.div>

      {/* Inline log panel */}
      <AnimatePresence>
        {expanded && src.status !== 'drift' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="sync-log">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Recent sync log — {src.canonicalSchema} {src.outputFormat}
                </span>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--accent-t)' }}>
                  {src.host}
                </span>
              </div>
              {src.recentLogs.map((log, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, fontFamily: 'var(--font-m)', fontSize: 11.5, paddingBottom: 6, borderBottom: i < src.recentLogs.length - 1 ? '1px solid var(--border)' : 'none', marginBottom: i < src.recentLogs.length - 1 ? 6 : 0 }}>
                  <span style={{ color: 'var(--text-m)', flexShrink: 0 }}>{log.ts}</span>
                  <span style={{ color: 'var(--text-p)' }}>{log.msg}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function LiveSyncDashboard() {
  const [sources, setSources] = useState(INITIAL_SOURCES)
  const [expandedId, setExpandedId] = useState(null)
  const [reconOpen, setReconOpen] = useState(false)
  const [dscApproved, setDscApproved] = useState(false)
  const tickRef = useRef(null)

  // Tick live counters every second
  useEffect(() => {
    tickRef.current = setInterval(() => {
      setSources(prev => prev.map(src => {
        if (src.status === 'drift' && !dscApproved) return src
        const newAgo = src.lastSyncAgo + 1
        if (newAgo >= src.syncInterval && src.syncInterval) {
          return { ...src, lastSyncAgo: 0, rowCount: src.rowCount + src.rowIncRate }
        }
        return { ...src, lastSyncAgo: newAgo }
      }))
    }, 1000)
    return () => clearInterval(tickRef.current)
  }, [dscApproved])

  const handleApprove = () => {
    setDscApproved(true)
    setReconOpen(false)
    setSources(prev => prev.map(src =>
      src.id === 'dsc-02'
        ? { ...src, status: 'stable', lastSyncAgo: 0, rowCount: 1247, syncInterval: 30, rowIncRate: 2 }
        : src
    ))
  }

  const driftSrc = sources.find(s => s.id === 'dsc-02')

  return (
    <section className="section" id="live-sync" style={{ paddingTop: 80 }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: 48 }}
        >
          <div className="section-label">Live Sync Layer</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2 className="section-title">Instrument sources, always streaming</h2>
              <p className="section-desc">
                Continuous CDC from instrument output directories and databases into a canonical
                HDF5 schema store. Click any row for the sync log — click the drift row to see
                agent reconciliation.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 20, flexShrink: 0 }}>
              {[
                { label: 'Sources', value: '5', color: 'var(--text-p)' },
                { label: 'Syncing', value: dscApproved ? '5' : '4', color: 'var(--accent-s)' },
                { label: 'Rows total', value: sources.reduce((a, s) => a + (s.rowCount || 0), 0).toLocaleString(), color: 'var(--text-p)' },
              ].map(item => (
                <div key={item.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-d)', fontSize: 24, fontWeight: 600, letterSpacing: '-0.03em', color: item.color }}>
                    {item.value}
                  </div>
                  <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Status table */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="sync-table">
            {/* Header */}
            <div className="sync-header">
              {['', 'Source', 'Instrument', 'Last Sync', 'Rows', 'Schema', ''].map((h, i) => (
                <div key={i} style={{
                  fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)',
                  textTransform: 'uppercase', letterSpacing: '0.1em',
                  ...(i === 0 ? { width: 24 } : i === 1 ? { width: 200 } : i === 2 ? { flex: 1 } :
                    i === 3 ? { width: 130 } : i === 4 ? { width: 90, textAlign: 'right' } :
                    i === 5 ? { width: 180, textAlign: 'right' } : { width: 20 })
                }}>
                  {h}
                </div>
              ))}
            </div>

            {/* Rows */}
            {sources.map(src => (
              <SourceRow
                key={src.id}
                src={src}
                expanded={expandedId === src.id}
                isApproved={src.id === 'dsc-02' && dscApproved}
                onToggle={() => {
                  if (src.id === 'dsc-02' && src.status === 'drift' && !dscApproved) {
                    setReconOpen(r => !r)
                    setExpandedId(null)
                  } else {
                    setExpandedId(prev => prev === src.id ? null : src.id)
                    setReconOpen(false)
                  }
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Reconciliation panel */}
        <AnimatePresence>
          {reconOpen && !dscApproved && (
            <ReconciliationPanel
              onApprove={handleApprove}
              onReject={() => setReconOpen(false)}
              onReset={() => {}}
            />
          )}
        </AnimatePresence>

        {/* Approval success flash */}
        <AnimatePresence>
          {dscApproved && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginTop: 16, fontFamily: 'var(--font-m)', fontSize: 12.5, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', background: 'rgba(74,232,122,0.06)', border: '1px solid rgba(74,232,122,0.2)', borderRadius: 'var(--r)' }}
            >
              <span>✓</span>
              dsc-02 mapping approved — enthalpy_J_g → specific_enthalpy_j_g live.
              1,247 buffered rows backfilled. Schema registry updated.
            </motion.div>
          )}
        </AnimatePresence>

        {/* Throughput chart */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{ marginTop: 48 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Live Throughput — rows / 3.5s window
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--accent-s)' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-s)', animation: 'sync-pulse 2s ease-out infinite', display: 'inline-block' }} />
              Live
            </div>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '20px 24px' }}>
            <ThroughputChart />
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes sync-pulse {
          0% { box-shadow: 0 0 0 0 rgba(74, 232, 200, 0.5); }
          70% { box-shadow: 0 0 0 8px rgba(74, 232, 200, 0); }
          100% { box-shadow: 0 0 0 0 rgba(74, 232, 200, 0); }
        }
      `}</style>
    </section>
  )
}
