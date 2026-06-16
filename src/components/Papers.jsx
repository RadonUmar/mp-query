import { motion } from 'framer-motion'

const PAPERS = [
  {
    title:'Paving the Way for Agents in Biology',
    institution:'Anthropic',
    arxiv:'2606.06749',
    date:'June 2026',
    quote:'"Adding a deterministic retrieval layer made model choice much less important — cheap models with the right tool outperformed expensive models without it. Accuracy jumped from 16.9–91.3% to 90–99.7% across all agents."',
    href:'https://arxiv.org/abs/2606.06749',
    tag:'CORE PAPER',
  },
  {
    title:'SciDataCopilot',
    institution:'Tsinghua / MIT / Caltech',
    arxiv:'2602.09132',
    date:'Feb 2026',
    quote:'"Scientific AI-Ready data requires that physical context — instrument parameters, calibration state, provenance, and unit definitions — be preserved as first-class metadata through the full pipeline from raw output to model input."',
    href:'https://arxiv.org/abs/2602.09132',
    tag:'DATA STANDARDS',
  },
  {
    title:'From Prompts to Protocols',
    institution:'UNC Chapel Hill',
    arxiv:'2605.16552',
    date:'May 2026',
    quote:'"40+ instrument tools exposed through MCP — but canonical, reproducible storage of agent outputs remains the unsolved downstream challenge. Deterministic retrieval and deterministic storage must develop in parallel."',
    href:'https://arxiv.org/abs/2605.16552',
    tag:'INSTRUMENT MCP',
  },
]

export default function Papers() {
  return (
    <section className="section" style={{ borderTop:'1px solid var(--border)' }}>
      <div className="container">
        <motion.div initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }} style={{ marginBottom:40 }}>
          <div className="section-label">Research Foundation</div>
          <h2 className="section-title">Built on peer-reviewed work</h2>
          <p className="section-desc">
            The case for deterministic retrieval layers comes directly from Anthropic's own
            biology agents research — with specific, reproducible numbers.
          </p>
        </motion.div>

        <div className="papers-grid">
          {PAPERS.map((paper, i) => (
            <motion.div key={paper.arxiv} className="paper-card"
              initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }}
              viewport={{ once:true }} transition={{ duration:0.5, delay:i*0.1 }}
              onClick={() => window.open(paper.href,'_blank')}>
              <div className="paper-meta">
                <span className="paper-arxiv">arXiv:{paper.arxiv}</span>
                <span style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--accent-t)', background:'rgba(139,107,232,0.1)', padding:'2px 8px', borderRadius:3, letterSpacing:'0.06em' }}>
                  {paper.tag}
                </span>
              </div>
              <div className="paper-title">{paper.title}</div>
              <div className="paper-inst">{paper.institution} — {paper.date}</div>
              <div className="paper-quote">{paper.quote}</div>
              <a className="paper-link" href={paper.href} target="_blank" rel="noreferrer"
                onClick={e => e.stopPropagation()}>
                Read Paper →
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
