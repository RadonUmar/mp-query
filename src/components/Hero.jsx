import { motion } from 'framer-motion'
import HeroAnimation from './HeroAnimation'

const V = { hidden: { opacity:0, y:24 }, show: { opacity:1, y:0 } }
const S = { hidden:{}, show:{ transition:{ staggerChildren:0.1, delayChildren:0.2 } } }

export default function Hero() {
  return (
    <section id="hero" style={{
      minHeight: '100vh',
      paddingTop: 'calc(var(--ticker-h) + var(--nav-h))',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Animation — full width */}
      <div style={{ position: 'relative', width: '100%', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <HeroAnimation />
        {/* Overlay gradient at bottom */}
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:80, background:'linear-gradient(to top, var(--surface), transparent)', pointerEvents:'none' }} />
      </div>

      {/* Text — below animation */}
      <div style={{ flex:1, display:'flex', alignItems:'center', padding:'56px 0 72px' }}>
        <div className="container">
          <motion.div
            style={{ maxWidth:780, margin:'0 auto', textAlign:'center' }}
            variants={S} initial="hidden" animate="show"
          >
            <motion.div variants={V} style={{ fontFamily:'var(--font-m)', fontSize:10.5, color:'var(--accent-t)', textTransform:'uppercase', letterSpacing:'0.14em', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'center', gap:12 }}>
              <span style={{ width:24, height:1, background:'var(--accent-t)', display:'block' }} />
              Deterministic Retrieval Infrastructure for Scientific AI
              <span style={{ width:24, height:1, background:'var(--accent-t)', display:'block' }} />
            </motion.div>

            <motion.h1 variants={V} style={{ fontFamily:'var(--font-d)', fontSize:54, fontWeight:600, letterSpacing:'-0.04em', lineHeight:1.06, marginBottom:22 }}>
              Reliable agents start with{' '}
              <span style={{ background:'linear-gradient(120deg, var(--text-p) 0%, var(--accent-s) 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                reliable tools.
              </span>
            </motion.h1>

            <motion.p variants={V} style={{ fontSize:17, color:'var(--text-m)', lineHeight:1.78, marginBottom:36, maxWidth:640, margin:'0 auto 36px' }}>
              AI agents are wildly inconsistent navigating scientific databases — the same query
              can return 266 results, or 5. Axis is the framework for building deterministic
              retrieval layers that make agent results reproducible, auditable, and correct —
              for any scientific domain.
            </motion.p>

            <motion.div variants={V} style={{ display:'flex', justifyContent:'center', marginBottom:36 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, border:'1px solid rgba(139,107,232,0.3)', padding:'7px 16px', borderRadius:4, fontFamily:'var(--font-m)', fontSize:11.5, color:'var(--accent-t)', background:'rgba(139,107,232,0.06)' }}>
                <span style={{ width:5, height:5, borderRadius:'50%', background:'var(--accent-t)' }} />
                Validated in Anthropic's VirBench study — arXiv 2606.06749, June 2026
              </div>
            </motion.div>

            <motion.div variants={V} style={{ display:'flex', gap:14, justifyContent:'center' }}>
              <button className="btn-primary" style={{ fontSize:14, padding:'10px 24px' }}>
                Run Benchmark Demo
              </button>
              <button className="btn-secondary" style={{ fontSize:14, padding:'10px 24px' }}>
                Browse Registry →
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
