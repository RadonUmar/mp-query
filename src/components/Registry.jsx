import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const ENGINES = [
  {
    id:'gget-virus',
    name:'gget-virus',
    domain:'Virology',
    accuracy:'99.7%',
    status:'Production',
    desc:'Original reference implementation. Handles NCBI Virus filter translation, pagination batching, cross-database reconciliation across GenBank/RefSeq/Pathoplexus.',
    color:'#E8614A',
    paper:'arXiv 2606.06749',
    schema:['host_lineage', 'geo_location', 'collection_date', 'slen_min', 'n_count_max', 'completeness', 'isolate_filter'],
  },
  {
    id:'materials-query',
    name:'materials-query',
    domain:'Materials Science',
    accuracy:'97.2%',
    status:'Beta',
    desc:'Crystal structure and property retrieval with mp-id ↔ ICSD ↔ COD cross-reference reconciliation. Handles deprecated Materials Project API field renames.',
    color:'#8B6BE8',
    paper:'Materials Project API v3.3',
    schema:['band_gap_min', 'e_above_hull', 'spacegroup', 'nsites', 'chemsys', 'icsd_ids'],
  },
  {
    id:'xrd-phase-id',
    name:'xrd-phase-id',
    domain:'Crystallography',
    accuracy:'94.8%',
    status:'Beta',
    desc:'Pattern matching against ICDD PDF-5+ with crystallite size and strain analysis. Handles instrumental broadening correction and preferred orientation artifacts.',
    color:'#4AE8C8',
    paper:'ICDD PDF-5+ 2025',
    schema:['two_theta_range', 'radiation', 'background_method', 'phase_threshold', 'rietveld'],
  },
  {
    id:'genbank-reconcile',
    name:'genbank-reconcile',
    domain:'Genomics',
    accuracy:'96.1%',
    status:'Beta',
    desc:'RefSeq ↔ GenBank ↔ Ensembl ↔ UniProt identifier mapping with version tracking. Handles retired accessions and organism name changes.',
    color:'#4AE87A',
    paper:'NCBI E-utilities 2024',
    schema:['accession_version', 'taxonomy_id', 'gene_id', 'protein_id', 'assembly_accession'],
  },
  {
    id:'climate-portal',
    name:'climate-portal-query',
    domain:'Climate Science',
    accuracy:'95.5%',
    status:'Alpha',
    desc:'ERA5/NOAA multi-source retrieval with unit harmonization and temporal interpolation. Handles CDS API rate limits, pressure level conventions, and grid remapping.',
    color:'#E8B44A',
    paper:'ECMWF CDS API v3',
    schema:['variable', 'pressure_level', 'grid_resolution', 'time_range', 'area', 'format'],
  },
  {
    id:'build-your-own',
    name:'+ Build your own',
    domain:null,
    accuracy:null,
    status:'CTA',
    desc:'Encode your domain\'s retrieval logic as a versioned, tested context engine. Ship it to the registry and every agent benefits immediately.',
    color:'#E8614A',
    paper:null,
    schema:[],
    cta:true,
  },
]

function EngineCard({ engine }) {
  const [hovered, setHovered] = useState(false)

  if (engine.cta) {
    return (
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background:'var(--surface)',
          border:`1.5px dashed ${hovered ? 'var(--accent-p)' : 'var(--border)'}`,
          borderRadius:'var(--r)',
          padding:24,
          cursor:'pointer',
          transition:'border-color 0.2s',
          display:'flex',
          flexDirection:'column',
          alignItems:'center',
          justifyContent:'center',
          minHeight:180,
          textAlign:'center',
          gap:14,
        }}
      >
        <div style={{ fontFamily:'var(--font-d)', fontSize:22, fontWeight:600, color: hovered ? 'var(--accent-p)' : 'var(--text-m)', letterSpacing:'-0.02em', transition:'color 0.2s' }}>
          {engine.name}
        </div>
        <div style={{ fontSize:13, color:'var(--text-m)', lineHeight:1.6 }}>{engine.desc}</div>
        <div style={{ fontFamily:'var(--font-m)', fontSize:12, color:'var(--accent-p)', opacity: hovered ? 1 : 0.7, transition:'opacity 0.2s' }}>
          Start building →
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:'var(--surface)',
        border:`1px solid ${hovered ? engine.color+'44' : 'var(--border)'}`,
        borderRadius:'var(--r)',
        padding:24,
        cursor:'pointer',
        transition:'border-color 0.2s, background 0.2s',
        background: hovered ? '#13131C' : 'var(--surface)',
      }}
    >
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12 }}>
        <div style={{
          fontFamily:'var(--font-m)', fontSize:10.5,
          color:engine.color,
          background:engine.color+'14',
          border:`1px solid ${engine.color}30`,
          padding:'3px 10px', borderRadius:3,
          textTransform:'uppercase', letterSpacing:'0.06em',
        }}>
          {engine.domain}
        </div>
        <div style={{
          fontFamily:'var(--font-m)', fontSize:10,
          color: engine.status === 'Production' ? 'var(--success)' : engine.status === 'Beta' ? 'var(--accent-t)' : 'var(--text-m)',
          background: engine.status === 'Production' ? 'rgba(74,232,122,0.08)' : 'rgba(74,232,200,0.08)',
          border:`1px solid ${engine.status === 'Production' ? 'rgba(74,232,122,0.2)' : engine.status === 'Beta' ? 'rgba(74,232,200,0.2)' : 'var(--border)'}`,
          padding:'2px 8px', borderRadius:3,
        }}>
          {engine.status}
        </div>
      </div>

      <div style={{ fontFamily:'var(--font-m)', fontSize:16, color:'var(--text-p)', marginBottom:4, letterSpacing:'-0.01em' }}>
        {engine.name}
      </div>

      {engine.accuracy && (
        <div style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:600, letterSpacing:'-0.03em', color:engine.color, marginBottom:10 }}>
          {engine.accuracy}
        </div>
      )}

      <div style={{ fontSize:12.5, color:'var(--text-m)', lineHeight:1.65, marginBottom:14 }}>
        {engine.desc}
      </div>

      <AnimatePresence>
        {hovered && engine.schema.length > 0 && (
          <motion.div
            initial={{ opacity:0, height:0 }}
            animate={{ opacity:1, height:'auto' }}
            exit={{ opacity:0, height:0 }}
            style={{ overflow:'hidden' }}
          >
            <div style={{ borderTop:'1px solid var(--border)', paddingTop:12, marginTop:4 }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:9.5, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:7 }}>
                Key schema parameters
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                {engine.schema.map(s => (
                  <span key={s} style={{ fontFamily:'var(--font-m)', fontSize:10.5, color:'var(--text-m)', background:'var(--surface-el)', border:'1px solid var(--border)', padding:'2px 8px', borderRadius:3 }}>
                    {s}
                  </span>
                ))}
              </div>
              {engine.paper && (
                <div style={{ marginTop:10, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)' }}>
                  Source: {engine.paper}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ fontFamily:'var(--font-m)', fontSize:11.5, color:engine.color, marginTop:14, opacity: hovered ? 1 : 0.7, transition:'opacity 0.2s' }}>
        View schema →
      </div>
    </motion.div>
  )
}

export default function Registry() {
  return (
    <section className="section" id="registry" style={{ background:'var(--surface)', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)' }}>
      <div className="container">
        <motion.div initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
          viewport={{ once:true, margin:'-80px' }} transition={{ duration:0.6 }} style={{ marginBottom:48 }}>
          <div className="section-label">Context Engine Registry</div>
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:20 }}>
            <div>
              <h2 className="section-title">Build once. Used by every agent.</h2>
              <p className="section-desc">
                Every engine in the registry is versioned, benchmarked, and callable via MCP.
                A materials scientist who builds the right database connector for their domain
                ships it here — and every Claude instance using that database gets 99%+ accuracy
                for free.
              </p>
            </div>
            <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--accent-t)', border:'1px solid rgba(139,107,232,0.3)', padding:'6px 14px', borderRadius:'var(--r-sm)', whiteSpace:'nowrap' }}>
              6 engines · 5 domains · MCP v2025-03
            </div>
          </div>
        </motion.div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16 }}>
          {ENGINES.map((engine, i) => (
            <motion.div
              key={engine.id}
              initial={{ opacity:0, y:20 }}
              whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true, margin:'-40px' }}
              transition={{ duration:0.45, delay:i*0.08 }}
            >
              <EngineCard engine={engine} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
