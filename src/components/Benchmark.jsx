import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const MODELS = [
  { label:'Biomni OSS',             pct:16.9, varStr:'52× across runs', color:'#E8614A', highlight:false },
  { label:'Claude Sonnet 4',        pct:44.0, varStr:'high variance',   color:'#E8B44A', highlight:false },
  { label:'GPT-5.2-pro',            pct:68.5, varStr:'medium variance', color:'#E8B44A', highlight:false },
  { label:'GPT-5.5',                pct:85.4, varStr:'low variance',    color:'#6B6A7A', highlight:false },
  { label:'Best model (no tool)',   pct:91.3, varStr:'still variable',  color:'#6B6A7A', highlight:false },
  { label:'Any model + Context Engine', pct:99.7, varStr:'near-zero variance', color:'#4AE8C8', highlight:true },
]

export default function Benchmark() {
  const ref = useRef(null)
  const inView = useInView(ref, { once:true, margin:'-80px' })
  const [go, setGo] = useState(false)

  useEffect(() => { if (inView) setTimeout(() => setGo(true), 150) }, [inView])

  return (
    <section className="section" id="benchmark" ref={ref}
      style={{ background:'var(--surface)', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)' }}>
      <div className="container">

        <motion.div initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }} style={{ marginBottom:48 }}>
          <div className="section-label">VirBench — arXiv 2606.06749</div>
          <h2 className="section-title">Same query. Three runs. Wildly different results.</h2>
          <p className="section-desc">
            Anthropic's June 2026 study queried 8 AI agents — unaided and with a
            deterministic retrieval layer. The same Ebola query returned 266, then 106,
            then 15, then 5 across runs. With the context engine: 266 every time.
          </p>
        </motion.div>

        {/* Query box */}
        <motion.div initial={{ opacity:0 }} whileInView={{ opacity:1 }} viewport={{ once:true }}
          transition={{ duration:0.5, delay:0.1 }}
          style={{ background:'var(--surface-el)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'20px 24px', marginBottom:44, borderLeft:'3px solid var(--accent-t)' }}>
          <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--accent-t)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:12 }}>
            Benchmark Query — ZEBOV (Orthoebolavirus zairense)
          </div>
          <div style={{ fontFamily:'var(--font-m)', fontSize:12.5, color:'var(--text-p)', lineHeight:1.85 }}>
            <span style={{ color:'var(--text-m)' }}>host</span>{' = human  ·  '}
            <span style={{ color:'var(--text-m)' }}>location</span>{' = Africa  ·  '}
            <span style={{ color:'var(--text-m)' }}>collected</span>{' 2014-01-01 → 2014-06-20'}
            <br />
            <span style={{ color:'var(--text-m)' }}>min_length</span>{' 15,200 bp  ·  '}
            <span style={{ color:'var(--text-m)' }}>max_N</span>{' 1,900  ·  '}
            <span style={{ color:'var(--text-m)' }}>exclude</span>{' lab-passaged samples'}
          </div>
          <div style={{ marginTop:14, display:'flex', gap:24 }}>
            <div>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', marginBottom:4 }}>EXPECTED</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--success)' }}>266</div>
            </div>
            <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:24 }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', marginBottom:4 }}>SONNET 4 · RUN 1</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--accent-p)' }}>106</div>
            </div>
            <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:24 }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', marginBottom:4 }}>SONNET 4 · RUN 2</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--warning)' }}>15</div>
            </div>
            <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:24 }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', marginBottom:4 }}>SONNET 4 · RUN 3</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--warning)' }}>5</div>
            </div>
            <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:24 }}>
              <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', marginBottom:4 }}>+ CONTEXT ENGINE</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--accent-s)' }}>266</div>
            </div>
          </div>
        </motion.div>

        {/* Bar chart */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'24px 28px' }}>
          <div style={{ display:'flex', alignItems:'center', marginBottom:16 }}>
            <div style={{ width:220, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.1em' }}>Model</div>
            <div style={{ flex:1, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.1em', paddingLeft:4 }}>Accuracy (% of expected sequences retrieved)</div>
            <div style={{ width:62, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', textAlign:'right', textTransform:'uppercase', letterSpacing:'0.1em' }}>Acc.</div>
            <div style={{ width:120, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-m)', textAlign:'right', textTransform:'uppercase', letterSpacing:'0.1em' }}>Variance</div>
          </div>

          {MODELS.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity:0, x:-16 }}
              animate={go ? { opacity:1, x:0 } : {}}
              transition={{ duration:0.4, delay:i*0.09, ease:[0.16,1,0.3,1] }}
              style={{
                display:'flex', alignItems:'center', gap:14,
                padding:'11px 0',
                borderBottom: i < MODELS.length-1 ? '1px solid var(--border)' : 'none',
                background: m.highlight ? 'rgba(74,232,200,0.03)' : 'transparent',
              }}
            >
              <div style={{ width:220, flexShrink:0 }}>
                <div style={{ fontFamily:'var(--font-m)', fontSize:12, color: m.highlight ? 'var(--accent-s)' : 'var(--text-m)' }}>
                  {m.label}
                </div>
                {m.highlight && (
                  <div style={{ fontFamily:'var(--font-m)', fontSize:9.5, color:'var(--success)', marginTop:2 }}>
                    ← model-agnostic: cheap + right tool &gt; expensive + wrong
                  </div>
                )}
              </div>

              <div style={{ flex:1, height:28, position:'relative' }}>
                <div style={{ position:'absolute', top:8, bottom:8, left:0, right:0, background:'var(--surface-el)', borderRadius:2 }} />
                <div style={{
                  position:'absolute', top:6, bottom:6, left:0,
                  width: go ? `${m.pct}%` : '0%',
                  borderRadius:2,
                  background: m.highlight
                    ? 'linear-gradient(to right, #4AE8C8, #2AD4B8)'
                    : m.color + (m.highlight ? '' : '99'),
                  boxShadow: m.highlight ? '0 0 16px rgba(74,232,200,0.35)' : 'none',
                  transition: go
                    ? `width ${m.highlight ? '1s cubic-bezier(0.34,1.56,0.64,1)' : '0.65s cubic-bezier(0.16,1,0.3,1)'} ${i*0.09}s`
                    : 'none',
                }} />
              </div>

              <div style={{ width:62, textAlign:'right', fontFamily:'var(--font-m)', fontSize:13, fontWeight: m.highlight ? 600 : 400, color: m.highlight ? 'var(--accent-s)' : 'var(--text-p)', flexShrink:0 }}>
                {m.pct}%
              </div>
              <div style={{ width:120, textAlign:'right', fontFamily:'var(--font-m)', fontSize:10.5, color: m.highlight ? 'var(--success)' : 'var(--text-m)', flexShrink:0 }}>
                {m.varStr}
              </div>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop:18, fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)', textAlign:'center' }}>
          Source: Anthropic, "Paving the way for agents in biology" (arXiv 2606.06749, June 2026) —
          accuracy = sequences retrieved / ground-truth expected count
        </div>
      </div>
    </section>
  )
}
