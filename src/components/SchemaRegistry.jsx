import { Fragment, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SCHEMA_STANDARDS } from '../data/sources'

function SchemaCard({ schema }) {
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      className="schema-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      layout
      style={{ borderColor: hovered ? schema.color + '40' : 'var(--border)', transition: 'border-color 0.2s' }}
    >
      {/* Top */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{
          fontFamily: 'var(--font-m)', fontSize: 10.5, fontWeight: 500,
          color: schema.color,
          background: schema.color + '14',
          border: `1px solid ${schema.color}30`,
          padding: '3px 10px', borderRadius: 3,
          textTransform: 'uppercase', letterSpacing: '0.06em'
        }}>
          {schema.instrument}
        </div>
        <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', textAlign: 'right' }}>
          {schema.standard.split(' ')[0]}
        </div>
      </div>

      <div style={{ fontFamily: 'var(--font-d)', fontSize: 16, fontWeight: 600, letterSpacing: '-0.025em', marginBottom: 6, color: 'var(--text-p)' }}>
        {schema.name}
      </div>

      <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: schema.color, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color: 'var(--text-m)' }}>{schema.sourceFormat}</span>
        <span style={{ color: 'var(--border)' }}>→</span>
        <span>{schema.targetFormat}</span>
      </div>

      {/* Fields */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: 'var(--font-m)', fontSize: 9.5, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 7 }}>
          Canonical fields
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {schema.canonicalFields.slice(0, hovered ? undefined : 4).map(f => (
            <span key={f} style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', background: 'var(--surface-el)', border: '1px solid var(--border)', padding: '2px 8px', borderRadius: 3 }}>
              {f}
            </span>
          ))}
          {!hovered && schema.canonicalFields.length > 4 && (
            <span style={{ fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)', padding: '2px 8px' }}>
              +{schema.canonicalFields.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Physical context */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 9.5, color: 'var(--text-m)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                Physical context preserved
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-m)', lineHeight: 1.6 }}>
                {schema.physicalContext}
              </div>
              <div style={{ marginTop: 10, fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                {schema.standard}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function SchemaRegistry() {
  return (
    <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          style={{ marginBottom: 48 }}
        >
          <div className="section-label">Schema Registry</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2 className="section-title">Canonical schemas Axis knows</h2>
              <p className="section-desc">
                Every instrument type maps to a real scientific data standard — NeXus, NMR*, AnIML,
                mzML. Physical context (units, calibration, geometry) is preserved through the
                conversion pipeline. Hover any card to expand.
              </p>
            </div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--accent-t)', border: '1px solid rgba(139,107,232,0.3)', padding: '6px 14px', borderRadius: 'var(--r-sm)', whiteSpace: 'nowrap' }}>
              Target: HDF5 + OME-NGFF
            </div>
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {SCHEMA_STANDARDS.map((schema, i) => (
            <motion.div
              key={schema.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
            >
              <SchemaCard schema={schema} />
            </motion.div>
          ))}
        </div>

        {/* Pipeline note */}
        <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {['Raw instrument output', 'Intermediate OData', 'Canonical schema (NeXus/AnIML/mzML)', 'HDF5 store', 'ML pipeline'].map((step, i, arr) => (
            <Fragment key={step}>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 11.5, color: i === 0 || i === arr.length - 1 ? 'var(--text-m)' : 'var(--text-p)', padding: '6px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', whiteSpace: 'nowrap' }}>
                {step}
              </div>
              {i < arr.length - 1 && (
                <span style={{ color: 'var(--border)', fontSize: 14 }}>→</span>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
