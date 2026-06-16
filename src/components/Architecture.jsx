import { motion } from 'framer-motion'

const NODES = [
  { label:'Agent\n(any model)', sub:'Claude · GPT · Gemini\nBiomni · Edison' },
  { label:'MCP', sub:'Model Context\nProtocol' },
  { label:'Context Engine\nRegistry', sub:'Versioned · tested\nautited by domain experts' },
  { label:'Deterministic\nTool', sub:'Encoding expert knowledge\nof pagination, IDs, filters' },
  { label:'Database /\nInstrument', sub:'NCBI · Materials Project\nXRD · ERA5 · GenBank' },
]

const NW=148, NH=72, GAP=40, SVG_H=160

function Node({ x, y, label, sub, accent=false }) {
  return (
    <g>
      <rect x={x} y={y} width={NW} height={NH} rx="5"
        fill={accent ? 'rgba(74,232,200,0.07)' : '#1A1A24'}
        stroke={accent ? '#4AE8C8' : '#2E2E3E'} strokeWidth={accent ? 1.5 : 1} />
      {label.split('\n').map((line,li,arr) => (
        <text key={li} x={x+NW/2} y={y + NH/2 - (arr.length-1)*7 + li*14 - 8}
          textAnchor="middle" dominantBaseline="middle"
          fill={accent ? '#4AE8C8' : '#F0EEE8'}
          fontFamily="'JetBrains Mono', monospace" fontSize="11">
          {line}
        </text>
      ))}
      {sub.split('\n').map((line,li) => (
        <text key={li} x={x+NW/2} y={y+NH-18+li*11}
          textAnchor="middle" dominantBaseline="middle"
          fill="#6B6A7A" fontFamily="'Inter', sans-serif" fontSize="9">
          {line}
        </text>
      ))}
    </g>
  )
}

function Dot({ path, dur, begin, color='#4AE8C8' }) {
  return (
    <>
      <circle r="4.5" fill={color} opacity="0.95">
        <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} calcMode="linear" />
      </circle>
      <circle r="9" fill={color} opacity="0.1">
        <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} calcMode="linear" />
      </circle>
    </>
  )
}

export default function Architecture() {
  const W = 5*NW + 4*GAP
  const y = (SVG_H - NH)/2

  const segs = NODES.slice(0,-1).map((_,i) => ({
    x1: i*(NW+GAP)+NW, x2: (i+1)*(NW+GAP), y: y+NH/2,
  }))

  const annotY = y + NH + 38

  return (
    <section className="section" id="architecture">
      <div className="container">
        <motion.div initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
          viewport={{ once:true, margin:'-80px' }} transition={{ duration:0.6 }} style={{ marginBottom:56 }}>
          <div className="section-label">Architecture</div>
          <h2 className="section-title">Model-agnostic by design</h2>
          <p className="section-desc">
            The context engine lives between the agent and the database. The agent doesn't change.
            The database doesn't change. The tool does all the work — once, correctly, for every agent.
          </p>
        </motion.div>

        <motion.div initial={{ opacity:0 }} whileInView={{ opacity:1 }}
          viewport={{ once:true }} transition={{ duration:0.8, delay:0.2 }}>
          <div style={{ overflowX:'auto', paddingBottom:8 }}>
            <svg viewBox={`0 0 ${W} ${annotY+32}`} style={{ width:'100%', minWidth:W, height:annotY+32, display:'block', overflow:'visible' }}>
              {/* Nodes */}
              {NODES.map((n,i) => (
                <Node key={i} x={i*(NW+GAP)} y={y} label={n.label} sub={n.sub} accent={i===2} />
              ))}

              {/* Connection lines + dots */}
              {segs.map((seg,i) => {
                const pth = `M ${seg.x1} ${seg.y} L ${seg.x2} ${seg.y}`
                return (
                  <g key={i}>
                    <line x1={seg.x1} y1={seg.y} x2={seg.x2} y2={seg.y}
                      stroke="#4AE8C8" strokeWidth="1" strokeDasharray="5 5" opacity="0.3" />
                    <polygon points={`${seg.x2},${seg.y} ${seg.x2-6},${seg.y-4} ${seg.x2-6},${seg.y+4}`}
                      fill="#4AE8C8" opacity="0.5" />
                    <Dot path={pth} dur="1.8s" begin={`${i*0.4}s`} />
                  </g>
                )
              })}

              {/* Annotation under agent: "cheap + right tool > expensive + wrong" */}
              <text x={NW/2} y={annotY} textAnchor="middle" fill="#8B6BE8"
                fontFamily="'JetBrains Mono', monospace" fontSize="9.5">
                "cheap model + right tool
              </text>
              <text x={NW/2} y={annotY+13} textAnchor="middle" fill="#8B6BE8"
                fontFamily="'JetBrains Mono', monospace" fontSize="9.5">
                &gt; expensive model without it"
              </text>
              <text x={NW/2} y={annotY+26} textAnchor="middle" fill="#5A5A6A"
                fontFamily="'Inter', sans-serif" fontSize="9">
                — Anthropic, arXiv 2606.06749
              </text>

              {/* Annotation under context engine */}
              <text x={2*(NW+GAP)+NW/2} y={annotY} textAnchor="middle" fill="#4AE8C8"
                fontFamily="'Inter', sans-serif" fontSize="9.5">
                versioned · benchmarked · auditable
              </text>
              <text x={2*(NW+GAP)+NW/2} y={annotY+13} textAnchor="middle" fill="#4AE8C8"
                fontFamily="'Inter', sans-serif" fontSize="9.5">
                encodes domain expert knowledge
              </text>
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
