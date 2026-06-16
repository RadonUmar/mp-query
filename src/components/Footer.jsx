const HexIcon = () => (
  <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
    <path d="M14 2L25.25 8.5V21.5L14 28L2.75 21.5V8.5L14 2Z" stroke="#8B6BE8" strokeWidth="1.2" />
    <path d="M14 7L20.5 10.75V18.25L14 22L7.5 18.25V10.75L14 7Z" stroke="#4AE8C8" strokeWidth="1" fill="rgba(139,107,232,0.08)" />
    <circle cx="14" cy="14" r="2" fill="#8B6BE8" />
  </svg>
)

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-inner">
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
              <HexIcon />
              <div className="footer-brand-name">Axis</div>
            </div>
            <div className="footer-tagline">Build the highways.</div>
            <div className="footer-status">
              <span className="footer-status-dot" />
              6 context engines · 5 domains
            </div>
          </div>

          <div style={{ display:'flex', gap:64 }}>
            {[
              { heading:'Platform', links:['Benchmark','Builder','Registry','Status'] },
              { heading:'Company', links:['Research','GitHub','Docs','Contact'] },
            ].map(col => (
              <div key={col.heading} style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div style={{ fontFamily:'var(--font-m)', fontSize:10.5, color:'var(--text-m)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>
                  {col.heading}
                </div>
                {col.links.map(l => (
                  <a key={l} href="#" style={{ fontSize:13, color:'var(--text-m)', transition:'color 0.15s' }}
                    onMouseEnter={e => e.target.style.color='var(--text-p)'}
                    onMouseLeave={e => e.target.style.color='var(--text-m)'}
                  >{l}</a>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)', lineHeight:1.7 }}>
            <div>Inspired by Anthropic's "Paving the way for agents in biology" — arXiv 2606.06749, June 2026</div>
            <div>Canonicalization framework — SciDataCopilot, arXiv 2602.09132, Feb 2026</div>
          </div>
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-m)' }}>
            © 2026 Axis Science, Inc. — Built on MCP (Model Context Protocol) by Anthropic
          </div>
        </div>
      </div>
    </footer>
  )
}
