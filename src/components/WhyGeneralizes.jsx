import { motion } from 'framer-motion'

export default function WhyGeneralizes() {
  return (
    <section className="section" style={{ background:'var(--surface)', borderTop:'1px solid var(--border)' }}>
      <div className="container">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'start' }}>

          <motion.div initial={{ opacity:0, x:-24 }} whileInView={{ opacity:1, x:0 }}
            viewport={{ once:true, margin:'-80px' }} transition={{ duration:0.6 }}>
            <div className="section-label">Why This Generalizes</div>
            <h2 className="section-title" style={{ fontSize:30, marginBottom:24 }}>
              Every scientific domain has its own "NCBI Virus problem."
            </h2>
            <p style={{ fontSize:15, color:'var(--text-m)', lineHeight:1.85 }}>
              The virology case study is one instance of a universal pattern — every scientific
              domain has databases and instruments with idiosyncratic filtering logic, identifier
              systems, and conventions that live only in human-facing interfaces or institutional
              knowledge. Anthropic calls this "an old city built before cars": the database
              was designed for humans clicking through a GUI, not agents making structured queries.
              The "click tax" they describe for NCBI Virus exists equally for the Materials Project,
              ICDD crystallographic databases, HPLC instrument software, climate data portals,
              and chemical registries like PubChem.
            </p>
            <p style={{ fontSize:15, color:'var(--text-m)', lineHeight:1.85, marginTop:20 }}>
              None of these databases will be redesigned to accommodate AI agents. They have
              decades of institutional inertia, legacy API design decisions, and millions of
              existing users who rely on the current interfaces. The deterministic retrieval
              layer isn't a workaround — it's the permanent architecture. And critically,
              it only needs to be built once per database: one materials scientist encodes
              the Materials Project's quirks, and every AI agent in every lab benefits.
            </p>
          </motion.div>

          <motion.div initial={{ opacity:0, x:24 }} whileInView={{ opacity:1, x:0 }}
            viewport={{ once:true, margin:'-80px' }} transition={{ duration:0.6, delay:0.1 }}>
            <div className="section-label" style={{ opacity:0 }}>─</div>
            <h2 className="section-title" style={{ fontSize:30, marginBottom:24 }}>
              The strategic insight: model capability is not the bottleneck.
            </h2>
            <p style={{ fontSize:15, color:'var(--text-m)', lineHeight:1.85 }}>
              Anthropic's finding — "adding a deterministic retrieval layer made model choice
              much less important" — has a counterintuitive strategic implication. The path
              to better scientific AI isn't better models navigating messy portals. It's
              encoding the right knowledge about those portals into tools that any model
              can call. A two-year-old model with the right tool outperforms a cutting-edge
              model without it. The investment compounds: one well-built context engine
              serves every agent forever, getting more valuable as the number of agents
              calling it grows.
            </p>
            <p style={{ fontSize:15, color:'var(--text-m)', lineHeight:1.85, marginTop:20 }}>
              Axis's bet is on being the registry where these context engines get built
              once and reused everywhere. Today the bottleneck is virology databases and
              NCBI's filtering logic. Tomorrow it's materials databases, instrument APIs,
              physical science data portals, and clinical trial registries. The pattern is
              identical; only the domain expertise changes.
            </p>

            <div style={{ marginTop:32, padding:'20px 24px', background:'var(--surface-el)', border:'1px solid var(--border)', borderRadius:'var(--r)', borderLeft:'3px solid var(--accent-p)' }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--accent-p)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>
                Anthropic — arXiv 2606.06749
              </div>
              <p style={{ fontSize:13, color:'var(--text-m)', lineHeight:1.7, fontStyle:'italic' }}>
                "Even a perfectly capable agent navigating a confusing workflow is too expensive,
                too slow, too hard to audit, or too difficult to trust for routine scientific work.
                The solution isn't a smarter agent — it's a better tool."
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
