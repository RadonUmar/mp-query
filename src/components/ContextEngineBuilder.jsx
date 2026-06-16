import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const YAML_TOKENS = [
  { t:'k', v:'context_engine:' }, { t:'v', v:' ncbi_virus_query' },
  { t:'k', v:'\nversion:' }, { t:'s', v:' "1.0.2"' },
  { t:'k', v:'\ntarget:' },
  { t:'c', v:'\n  # Primary + fallback databases' },
  { t:'k', v:'\n  primary:' }, { t:'s', v:' "NCBI Virus"' },
  { t:'k', v:'\n  databases:' }, { t:'p', v:' [' }, { t:'s', v:'"GenBank"' }, { t:'p', v:', ' }, { t:'s', v:'"RefSeq"' }, { t:'p', v:', ' }, { t:'s', v:'"Pathoplexus"' }, { t:'p', v:', ' }, { t:'s', v:'"NCBI Datasets"' }, { t:'p', v:']' },
  { t:'k', v:'\n\nhandles:' },
  { t:'k', v:'\n  pagination:' },
  { t:'k', v:'\n    strategy:' }, { t:'v', v:' batch' },
  { t:'k', v:'\n    batch_size:' }, { t:'n', v:' 500' },
  { t:'k', v:'\n    max_retries:' }, { t:'n', v:' 3' },
  { t:'k', v:'\n    backoff:' }, { t:'v', v:' exponential' },
  { t:'k', v:'\n\n  identifier_reconciliation:' },
  { t:'k', v:'\n    ncbi_taxid:' }, { t:'b', v:' true' },
  { t:'k', v:'\n    cross_db_mapping:' },
  { t:'k', v:'\n      genbank_accession:' }, { t:'v', v:' refseq_accession' },
  { t:'k', v:'\n      pathoplexus_id:' }, { t:'v', v:' ncbi_taxid' },
  { t:'k', v:'\n\n  filter_translation:' },
  { t:'c', v:'\n    # Human-readable → API parameter mapping' },
  { t:'s', v:'\n    "host = human"' }, { t:'p', v:':' },
  { t:'k', v:'\n      api_param:' }, { t:'v', v:' host_lineage' }, { t:'p', v:': ' }, { t:'s', v:'"Homo sapiens"' },
  { t:'s', v:'\n    "location = Africa"' }, { t:'p', v:':' },
  { t:'k', v:'\n      api_param:' }, { t:'v', v:' geo_location_country' },
  { t:'k', v:'\n      values:' }, { t:'c', v:' # [list of 54 African nations]' },
  { t:'s', v:'\n    "min_length = 15200"' }, { t:'p', v:': ' }, { t:'v', v:'slen_min: 15200' },
  { t:'s', v:'\n    "exclude lab-passaged"' }, { t:'p', v:':' },
  { t:'k', v:'\n      isolate_not_contains:' },
  { t:'p', v:' [' }, { t:'s', v:'"passage"' }, { t:'p', v:', ' }, { t:'s', v:'"lab"' }, { t:'p', v:', ' }, { t:'s', v:'"cultured"' }, { t:'p', v:']' },
  { t:'k', v:'\n\n  output_schema:' }, { t:'v', v:' viral_sequence_canonical_v2' },
  { t:'k', v:'\n\nvalidated_against:' },
  { t:'k', v:'\n  benchmark_queries:' }, { t:'n', v:' 847' },
  { t:'k', v:'\n  accuracy:' }, { t:'s', v:' "99.7%"' },
  { t:'k', v:'\n  last_validated:' }, { t:'s', v:' "2026-06-01"' },
]

const COLOR = { k:'var(--accent-t)', v:'var(--text-p)', s:'var(--success)', n:'var(--warning)', b:'var(--accent-p)', c:'var(--text-m)', p:'var(--text-m)' }

const TEST_QUERIES = [
  {
    query:'ZEBOV, Africa, 2014, human host',
    before:['106','15','5'],
    after:['266','266','266'],
    expected:266,
  },
  {
    query:'SARS-CoV-2, Europe, 2020, complete genome',
    before:['1,204','847','1,891'],
    after:['1,847','1,847','1,847'],
    expected:1847,
  },
  {
    query:'Influenza A H5N1, Southeast Asia, avian host',
    before:['312','180','441'],
    after:['390','390','390'],
    expected:390,
  },
  {
    query:'Marburg virus, complete sequences, any host',
    before:['28','41','19'],
    after:['52','52','52'],
    expected:52,
  },
  {
    query:'Dengue serotype 2, Brazil, 2023',
    before:['892','1,204','603'],
    after:['1,047','1,047','1,047'],
    expected:1047,
  },
]

export default function ContextEngineBuilder() {
  const [activeQuery, setActiveQuery] = useState(0)

  return (
    <section className="section" id="builder">
      <div className="container">
        <motion.div initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
          viewport={{ once:true, margin:'-80px' }} transition={{ duration:0.6 }} style={{ marginBottom:48 }}>
          <div className="section-label">Context Engine Builder</div>
          <h2 className="section-title">Encode domain expertise once. Run deterministically forever.</h2>
          <p className="section-desc">
            A context engine is a versioned config that encodes everything an expert knows about
            a database: pagination logic, identifier reconciliation, filter translations, edge cases.
            Write it once — every agent call is then a simple function call with guaranteed behavior.
          </p>
        </motion.div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1, background:'var(--border)', border:'1px solid var(--border)', borderRadius:'var(--r)', overflow:'hidden' }}>

          {/* Left: YAML config */}
          <div style={{ background:'var(--surface)', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'12px 20px', background:'var(--surface-el)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)' }}>ncbi_virus_query.axis.yaml</span>
              <span style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--accent-s)', background:'rgba(74,232,200,0.08)', border:'1px solid rgba(74,232,200,0.2)', padding:'2px 8px', borderRadius:3 }}>v1.0.2</span>
            </div>
            <div style={{ padding:'20px 24px', fontFamily:'var(--font-m)', fontSize:12.5, lineHeight:1.7, overflowY:'auto', flex:1 }}>
              {YAML_TOKENS.map((tok, i) => (
                <span key={i} style={{ color: COLOR[tok.t] || 'var(--text-p)', whiteSpace:'pre' }}>
                  {tok.v}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Test results */}
          <div style={{ background:'var(--surface)', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'12px 20px', background:'var(--surface-el)', borderBottom:'1px solid var(--border)' }}>
              <span style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)' }}>Benchmark results — 5 sample queries</span>
            </div>

            <div style={{ flex:1, overflowY:'auto' }}>
              {TEST_QUERIES.map((q, i) => (
                <div
                  key={i}
                  onClick={() => setActiveQuery(i)}
                  style={{
                    padding:'14px 20px',
                    borderBottom:'1px solid var(--border)',
                    cursor:'pointer',
                    background: activeQuery===i ? 'rgba(74,232,200,0.04)' : 'transparent',
                    transition:'background 0.15s',
                  }}
                >
                  <div style={{ fontFamily:'var(--font-m)', fontSize:11.5, color: activeQuery===i ? 'var(--text-p)' : 'var(--text-m)', marginBottom:8 }}>
                    {q.query}
                  </div>
                  <div style={{ display:'flex', gap:16, alignItems:'center' }}>
                    <div>
                      <div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>Without tool (3 runs)</div>
                      <div style={{ display:'flex', gap:6 }}>
                        {q.before.map((v,ri) => (
                          <span key={ri} style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--warning)', background:'rgba(232,180,74,0.1)', border:'1px solid rgba(232,180,74,0.2)', padding:'2px 8px', borderRadius:3 }}>
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span style={{ color:'var(--border)', fontSize:16 }}>→</span>
                    <div>
                      <div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:4 }}>With tool (3 runs)</div>
                      <div style={{ display:'flex', gap:6 }}>
                        {q.after.map((v,ri) => (
                          <span key={ri} style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--success)', background:'rgba(74,232,122,0.08)', border:'1px solid rgba(74,232,122,0.2)', padding:'2px 8px', borderRadius:3 }}>
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginLeft:'auto', fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)' }}>
                      expected: <span style={{ color:'var(--text-p)' }}>{q.expected.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding:'14px 20px', borderTop:'1px solid var(--border)', background:'var(--surface-el)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)' }}>847 benchmark queries validated</span>
              <span style={{ fontFamily:'var(--font-m)', fontSize:12, color:'var(--accent-s)', fontWeight:600 }}>99.7% accuracy</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
