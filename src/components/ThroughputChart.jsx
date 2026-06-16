import { useEffect, useRef, useState, useMemo } from 'react'

const STABLE_SOURCES = [
  { id: 'xrd-01', color: '#4AE8C8', base: 3.5, variance: 2.5 },
  { id: 'nmr-02', color: '#E8614A', base: 1.2, variance: 1.0 },
  { id: 'sem-04', color: '#8B6BE8', base: 0.4, variance: 0.8 },
  { id: 'hplc-01', color: '#4AE87A', base: 1.0, variance: 0.8 },
]

const N_POINTS = 16
const INTERVAL_MS = 3500

function makeSeries() {
  return STABLE_SOURCES.map(s => ({
    ...s,
    pts: Array.from({ length: N_POINTS }, () =>
      Math.max(0.1, s.base + (Math.random() - 0.5) * s.variance * 2)
    ),
  }))
}

function smoothPath(pts, W, H, maxVal) {
  const xStep = W / (pts.length - 1)
  const coords = pts.map((v, i) => ({
    x: i * xStep,
    y: H - 8 - (v / maxVal) * (H - 20),
  }))
  let d = `M ${coords[0].x},${coords[0].y}`
  for (let i = 1; i < coords.length; i++) {
    const cpx = (coords[i - 1].x + coords[i].x) / 2
    d += ` C ${cpx},${coords[i - 1].y} ${cpx},${coords[i].y} ${coords[i].x},${coords[i].y}`
  }
  return { d, coords }
}

function areaPath(pts, W, H, maxVal) {
  const { d, coords } = smoothPath(pts, W, H, maxVal)
  return `${d} L ${coords[coords.length - 1].x},${H} L ${coords[0].x},${H} Z`
}

export default function ThroughputChart() {
  const [series, setSeries] = useState(makeSeries)
  const [tick, setTick] = useState(0)
  const svgRef = useRef(null)
  const [dims, setDims] = useState({ W: 800, H: 180 })

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      const { width } = entries[0].contentRect
      setDims({ W: width, H: 180 })
    })
    if (svgRef.current) obs.observe(svgRef.current.parentElement)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setSeries(prev => prev.map(s => ({
        ...s,
        pts: [...s.pts.slice(1), Math.max(0.05, s.base + (Math.random() - 0.5) * s.variance * 2)],
      })))
      setTick(t => t + 1)
    }, INTERVAL_MS)
    return () => clearInterval(id)
  }, [])

  const { W, H } = dims
  const globalMax = useMemo(
    () => Math.max(...series.flatMap(s => s.pts)) * 1.15,
    [series]
  )

  const timeLabels = Array.from({ length: 5 }, (_, i) => {
    const secsAgo = Math.round(((N_POINTS - 1 - i * ((N_POINTS - 1) / 4)) * INTERVAL_MS) / 1000)
    return secsAgo === 0 ? 'now' : `${secsAgo}s`
  })

  return (
    <div style={{ position: 'relative' }}>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 14, flexWrap: 'wrap' }}>
        {STABLE_SOURCES.map(s => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-m)', fontSize: 10.5, color: 'var(--text-m)' }}>
            <span style={{ width: 20, height: 2, background: s.color, borderRadius: 1 }} />
            {s.id}
          </div>
        ))}
        <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-m)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          rows / 3.5s
        </div>
      </div>

      {/* Chart */}
      <div ref={svgRef} style={{ position: 'relative', height: H }}>
        {/* Grid lines */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <defs>
            {series.map(s => (
              <linearGradient key={s.id} id={`grad-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.12" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal grid */}
          {[0.25, 0.5, 0.75, 1].map(f => {
            const y = H - 8 - f * (H - 20)
            return (
              <g key={f}>
                <line x1={0} y1={y} x2={W} y2={y} stroke="var(--border)" strokeWidth="1" />
                <text x={4} y={y - 4} fill="var(--text-m)" fontFamily="'JetBrains Mono', monospace" fontSize="9">
                  {(globalMax * f).toFixed(1)}
                </text>
              </g>
            )
          })}

          {/* Area fills */}
          {series.map(s => (
            <path
              key={`area-${s.id}`}
              d={areaPath(s.pts, W, H, globalMax)}
              fill={`url(#grad-${s.id})`}
              style={{ transition: 'd 0.5s ease' }}
            />
          ))}

          {/* Lines */}
          {series.map(s => (
            <path
              key={`line-${s.id}`}
              d={smoothPath(s.pts, W, H, globalMax).d}
              fill="none"
              stroke={s.color}
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ transition: 'd 0.5s ease', filter: `drop-shadow(0 0 4px ${s.color}40)` }}
            />
          ))}

          {/* Latest value dots */}
          {series.map(s => {
            const { coords } = smoothPath(s.pts, W, H, globalMax)
            const last = coords[coords.length - 1]
            return (
              <g key={`dot-${s.id}`}>
                <circle cx={last.x} cy={last.y} r="3.5" fill={s.color} />
                <circle cx={last.x} cy={last.y} r="7" fill={s.color} opacity="0.2">
                  <animate attributeName="r" values="5;10;5" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" />
                </circle>
              </g>
            )
          })}

          {/* Scan line */}
          <line
            x1={W} y1={0} x2={W} y2={H}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* X-axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
        {timeLabels.map((label, i) => (
          <span key={i} style={{ fontFamily: 'var(--font-m)', fontSize: 9.5, color: 'var(--text-m)' }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
