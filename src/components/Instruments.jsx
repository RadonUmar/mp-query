import { motion } from 'framer-motion'
import InstrumentCard from './InstrumentCard'
import { INSTRUMENTS } from '../data/instruments'

const ANIM = {
  hidden: { opacity: 0, y: 32 },
  show:  (i) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }
  }),
}

export default function Instruments({ onSelect }) {
  return (
    <section className="section" id="instruments">
      <div className="container">
        <div className="instruments-header">
          <div>
            <div className="section-label">Connected Instruments</div>
            <h2 className="section-title">Live instrument grid</h2>
            <p className="section-desc">
              Every instrument exposes a standardized Axis MCP endpoint. Agents can query status,
              retrieve completed data, and submit new runs — no vendor SDK required.
            </p>
          </div>
          <div style={{
            fontFamily: 'var(--font-m)',
            fontSize: 12,
            color: 'var(--text-m)',
            border: '1px solid var(--border)',
            padding: '10px 16px',
            borderRadius: 'var(--r)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            alignSelf: 'flex-start',
            whiteSpace: 'nowrap',
          }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ color: 'var(--accent-p)', fontWeight: 500 }}>3</span>
              <span style={{ color: 'var(--text-m)' }}>running</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ color: 'var(--success)', fontWeight: 500 }}>4</span>
              <span style={{ color: 'var(--text-m)' }}>online / idle</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ color: 'var(--text-m)', fontWeight: 500 }}>1</span>
              <span style={{ color: 'var(--text-m)' }}>offline</span>
            </div>
          </div>
        </div>

        <motion.div
          className="instruments-grid"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {INSTRUMENTS.map((inst, i) => (
            <motion.div key={inst.id} custom={i} variants={ANIM}>
              <InstrumentCard instrument={inst} onClick={onSelect} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
