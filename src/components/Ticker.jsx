const ITEMS = [
  { dot:'running', text:'gget-virus v1.0.2 — 847 benchmark queries · 99.7% accuracy · production' },
  { dot:'online',  text:'materials-query v0.9.1 — Materials Project API v3.3 · 97.2% accuracy' },
  { dot:'running', text:'VirBench finding: Sonnet 4 without tool — 106 results, 15 results, 5 results (expected: 266)' },
  { dot:'online',  text:'xrd-phase-id v0.8.4 — ICDD PDF-5+ 2025 · 94.8% accuracy on benchmark suite' },
  { dot:'running', text:'Anthropic arXiv 2606.06749 — "cheap model + right tool > expensive model without it"' },
  { dot:'online',  text:'genbank-reconcile v0.7.2 — RefSeq ↔ GenBank ↔ Ensembl · 96.1% accuracy' },
  { dot:'online',  text:'climate-portal-query v0.5.1 — ERA5 + NOAA reanalysis · alpha · 95.5% accuracy' },
]
const doubled = [...ITEMS, ...ITEMS]

export default function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-label">REGISTRY</div>
      <div className="ticker-track">
        {doubled.map((item, i) => (
          <span key={i} className="ticker-item">
            <span className={`ticker-dot ${item.dot}`} />
            {item.text}
            <span className="ticker-sep">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
