import { useEffect, useRef } from 'react'

export default function Waveform({ type, color }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const phaseRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const dpr = window.devicePixelRatio || 1
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    canvas.width  = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    const draw = () => {
      phaseRef.current += 0.025
      const phase = phaseRef.current
      ctx.clearRect(0, 0, W, H)

      ctx.save()
      ctx.strokeStyle = color
      ctx.lineWidth = 1.4
      ctx.shadowColor = color
      ctx.shadowBlur = 10
      ctx.globalAlpha = 0.8
      ctx.beginPath()

      if (type === 'nmr') {
        // FID: decaying sinusoid — classic NMR time-domain signal
        for (let x = 0; x < W; x++) {
          const t = x / W
          const envelope = Math.exp(-t * 5.5)
          const signal =
            envelope * (
              Math.sin(2 * Math.PI * 13 * t + phase) * 0.8 +
              Math.sin(2 * Math.PI * 17 * t + phase * 0.7) * 0.3 +
              Math.sin(2 * Math.PI * 5 * t + phase * 1.3) * 0.15
            )
          const y = H * 0.5 + signal * H * 0.38
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }

      } else if (type === 'xrd') {
        // XRD: Bragg peaks on near-zero baseline
        const peaks = [
          { pos: 0.18, h: 0.55, w: 0.012 },
          { pos: 0.27, h: 0.90, w: 0.010 },
          { pos: 0.38, h: 0.65, w: 0.011 },
          { pos: 0.51, h: 0.82, w: 0.009 },
          { pos: 0.63, h: 0.48, w: 0.013 },
          { pos: 0.74, h: 0.72, w: 0.010 },
          { pos: 0.86, h: 0.38, w: 0.014 },
        ]
        for (let x = 0; x < W; x++) {
          const t = x / W
          let y = H - 6
          for (const p of peaks) {
            const d = t - p.pos
            y -= p.h * (H - 10) * 0.85 * Math.exp(-(d * d) / (2 * p.w * p.w))
          }
          // noise baseline
          y += (Math.sin(x * 0.3 + phase * 3) * 1.5)
          x === 0 ? ctx.moveTo(x, Math.max(2, y)) : ctx.lineTo(x, Math.max(2, y))
        }

      } else if (type === 'eds') {
        // EDS: characteristic X-ray emission peaks
        const peaks = [
          { pos: 0.10, h: 0.35, w: 0.018 },
          { pos: 0.22, h: 0.68, w: 0.014 },
          { pos: 0.36, h: 0.85, w: 0.012 },
          { pos: 0.50, h: 0.45, w: 0.016 },
          { pos: 0.64, h: 0.90, w: 0.011 },
          { pos: 0.77, h: 0.52, w: 0.015 },
          { pos: 0.88, h: 0.30, w: 0.020 },
        ]
        for (let x = 0; x < W; x++) {
          const t = x / W
          let y = H - 5
          for (const p of peaks) {
            const d = t - p.pos
            y -= p.h * (H - 8) * 0.88 * Math.exp(-(d * d) / (2 * p.w * p.w))
          }
          y += Math.sin(x * 0.8 + phase * 2) * 1.2
          x === 0 ? ctx.moveTo(x, Math.max(2, y)) : ctx.lineTo(x, Math.max(2, y))
        }
      }

      ctx.stroke()
      ctx.restore()
      rafRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(rafRef.current)
  }, [type, color])

  return (
    <canvas
      ref={canvasRef}
      className="card-waveform-canvas"
      style={{ display: 'block' }}
    />
  )
}
