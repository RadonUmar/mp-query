import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CODE_EXAMPLES } from '../data/codeExamples'

function CodeLine({ tokens, lineNum }) {
  return (
    <div className="code-line">
      <span className="ln">{lineNum}</span>
      <span>
        {tokens.map((tok, i) => (
          <span key={i} className={tok.t || undefined}>{tok.v}</span>
        ))}
      </span>
    </div>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button className={`copy-btn${copied ? ' copied' : ''}`} onClick={copy}>
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

export default function CodeExamples() {
  const [active, setActive] = useState('claude')
  const tabs = Object.keys(CODE_EXAMPLES)
  const current = CODE_EXAMPLES[active]

  return (
    <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>

          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="section-label">Agent Integration</div>
            <h2 className="section-title">Connect in minutes</h2>
            <p className="section-desc" style={{ marginBottom: 32 }}>
              Drop Axis into any MCP-compatible agent runtime. One config block gives your agent
              access to the full instrument registry — no per-instrument setup.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { icon: '→', title: 'Zero vendor code', desc: 'No Bruker SDK, no JEOL libraries. One Axis client.' },
                { icon: '→', title: 'Typed tool schemas', desc: 'Every parameter validated before it reaches hardware.' },
                { icon: '→', title: 'Async by default', desc: 'Long-running acquisitions don\'t block your agent.' },
              ].map(item => (
                <div key={item.title} style={{ display: 'flex', gap: 14 }}>
                  <span style={{ fontFamily: 'var(--font-m)', fontSize: 13, color: 'var(--accent-s)', flexShrink: 0, marginTop: 1 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-d)', fontSize: 14, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 3 }}>{item.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-m)', lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="code-wrap">
              <div className="code-tabs">
                {tabs.map(key => (
                  <button
                    key={key}
                    className={`code-tab${active === key ? ' active' : ''}`}
                    onClick={() => setActive(key)}
                  >
                    {CODE_EXAMPLES[key].label}
                  </button>
                ))}
              </div>

              <div className="code-header">
                <span className="code-lang">{current.lang}</span>
                <CopyButton text={current.raw} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  className="code-pane active"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  {current.lines.map((line, i) => (
                    <CodeLine key={i} tokens={line.tokens} lineNum={i + 1} />
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
