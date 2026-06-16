import { motion } from 'framer-motion'

const INSTITUTIONS = [
  'MIT Materials Research Science and Engineering Center',
  'Stanford Precourt Institute for Energy',
  'Oak Ridge National Laboratory — CNMS',
  'Argonne National Laboratory — CNM',
  'Lawrence Berkeley National Lab — Molecular Foundry',
  'UNC Chapel Hill — ChemBio Hub',
  'University of Michigan — Battery Lab',
  'Caltech — Liquid Sunlight Alliance',
  'NIST Materials Measurement Lab',
  'Pacific Northwest National Laboratory',
  'Sandia National Laboratories',
  'Carnegie Mellon — MEMS Lab',
]

const doubled = [...INSTITUTIONS, ...INSTITUTIONS]

export default function Institutions() {
  return (
    <section className="section" style={{ paddingTop: 80, paddingBottom: 80 }}>
      <div className="container">
        <motion.div
          style={{ textAlign: 'center', marginBottom: 48 }}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label" style={{ justifyContent: 'center' }}>Research Institutions</div>
          <p style={{ fontSize: 15, color: 'var(--text-m)', maxWidth: 460, margin: '0 auto' }}>
            Used by materials science labs, battery startups, national labs, and pharma R&D teams.
          </p>
        </motion.div>
      </div>

      <div className="marquee-wrap">
        <div className="marquee-track">
          {doubled.map((name, i) => (
            <div key={i} className="marquee-item">{name}</div>
          ))}
        </div>
      </div>
    </section>
  )
}
