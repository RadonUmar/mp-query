import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { TOOLS } from '../data/tools'

function highlightJSON(obj) {
  const str = JSON.stringify(obj, null, 2)
  return str
    .replace(/("(?:[^"\\]|\\.)*")\s*:/g, '<span class="j-key">$1</span>:')
    .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="j-str">$1</span>')
    .replace(/:\s*(-?\d+\.?\d*)/g, ': <span class="j-num">$1</span>')
    .replace(/:\s*(true|false)/g, ': <span class="j-bool">$1</span>')
    .replace(/:\s*(null)/g, ': <span class="j-null">$1</span>')
    .replace(/([{}[\]])/g, '<span class="j-punct">$1</span>')
}

export default function ToolsPanel() {
  const [query, setQuery] = useState('')
  const [activeTool, setActiveTool] = useState(TOOLS[0])

  const filtered = useMemo(() => {
    if (!query) return TOOLS
    const q = query.toLowerCase()
    return TOOLS.filter(t => t.name.includes(q) || t.description.toLowerCase().includes(q))
  }, [query])

  return (
    <section className="section" id="tools" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="section-label">MCP Tools</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 className="section-title">Available tool registry</h2>
              <p className="section-desc">
                {TOOLS.length} tools across 5 instrument categories. Each exposes a typed JSON schema — queryable
                by any MCP-compatible AI agent.
              </p>
            </div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--accent-t)', border: '1px solid rgba(139,107,232,0.3)', padding: '6px 14px', borderRadius: 'var(--r-sm)' }}>
              MCP Protocol v2025-03
            </div>
          </div>
        </motion.div>

        <motion.div
          className="tools-wrap"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Left: tool list */}
          <div className="tools-left">
            <div className="tools-search">
              <input
                type="text"
                placeholder="Search tools..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <div className="tool-list">
              {filtered.length === 0 && (
                <div style={{ padding: '16px 14px', fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-m)' }}>
                  No tools match "{query}"
                </div>
              )}
              {filtered.map(tool => (
                <div
                  key={tool.id}
                  className={`tool-item${activeTool?.id === tool.id ? ' active' : ''}`}
                  onClick={() => setActiveTool(tool)}
                >
                  <span className="tool-item-name">{tool.name}</span>
                  <span className={`tool-badge badge-${tool.category}`}>{tool.category}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: schema */}
          <div className="tools-right">
            {activeTool ? (
              <>
                <div className="schema-head">
                  <div>
                    <div className="schema-name">{activeTool.name}</div>
                    <div className="schema-desc">{activeTool.schema.description}</div>
                  </div>
                  <span className={`tool-badge badge-${activeTool.category}`} style={{ fontSize: 10, padding: '3px 9px' }}>
                    {activeTool.category.toUpperCase()}
                  </span>
                </div>
                <div className="schema-body">
                  <div
                    className="json-block"
                    dangerouslySetInnerHTML={{ __html: highlightJSON(activeTool.schema) }}
                  />
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-m)', fontFamily: 'var(--font-m)', fontSize: 12 }}>
                Select a tool to view its schema
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
