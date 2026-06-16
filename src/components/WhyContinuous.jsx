import { motion } from 'framer-motion'

export default function WhyContinuous() {
  return (
    <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>

          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-label">The Staleness Problem</div>
            <h2 className="section-title" style={{ fontSize: 30, marginBottom: 24 }}>
              Every manual export is a reproducibility failure waiting to happen.
            </h2>
            <p style={{ fontSize: 15, color: 'var(--text-m)', lineHeight: 1.85 }}>
              Researchers export instrument data periodically — at the end of a run, at end of
              day, when a collaborator asks. By the time that CSV reaches an ML pipeline, it
              carries no memory of when it was measured, what calibration was active, or what
              the instrument's environmental state was. Metadata is stripped. Units are
              ambiguous. Provenance is gone. The model trains on a shadow of the actual
              physical observation.
            </p>
            <p style={{ fontSize: 15, color: 'var(--text-m)', lineHeight: 1.85, marginTop: 20 }}>
              This isn't a data-quality problem that better tooling can bolt on later. It's
              structural: the moment data leaves an instrument's native format and enters a
              manually curated spreadsheet, the physical context that makes it scientifically
              meaningful starts degrading. Hours of run time, seconds of export. The asymmetry
              is the bug.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="section-label">Why the Agent Acts Only on Change</div>
            <h2 className="section-title" style={{ fontSize: 30, marginBottom: 24 }}>
              One approval. Permanent automation.
            </h2>
            <p style={{ fontSize: 15, color: 'var(--text-m)', lineHeight: 1.85 }}>
              The agent is not in the ingestion loop. It doesn't touch data. Every row of XRD
              output that arrives from xrd-01 is handled by a deterministic transform that was
              written once, validated once, and hasn't changed since. This is the correct
              architecture for physical science infrastructure: boring and reliable for the
              90% of cases that are routine, intelligent only for the 10% that aren't.
            </p>
            <p style={{ fontSize: 15, color: 'var(--text-m)', lineHeight: 1.85, marginTop: 20 }}>
              When dsc-02 adds a new firmware-derived column, the agent's job is a single
              task: read the instrument manual, check the dimensional consistency, propose a
              mapping with citations. A human approves once. From that point the mapping is
              deterministic — the agent is not consulted again. The audit trail shows exactly
              which document paragraph justified the decision. That's how physical science
              should be done: traceable, not magical.
            </p>

            <div style={{ marginTop: 32, padding: '20px 24px', background: 'var(--surface-el)', border: '1px solid var(--border)', borderRadius: 'var(--r)', borderLeft: `3px solid var(--accent-t)` }}>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--accent-t)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                SciDataCopilot — arXiv 2602.09132
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-m)', lineHeight: 1.7, fontStyle: 'italic' }}>
                "Scientific AI-Ready data requires that physical context — instrument parameters,
                calibration state, provenance, and unit definitions — be preserved as
                first-class metadata through the full pipeline from raw output to model input."
              </p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
