import { useEffect, useRef } from 'react'

const CORAL  = '#E8614A'
const TEAL   = '#4AE8C8'
const PURPLE = '#8B6BE8'
const AMBER  = '#E8B44A'
const GREEN  = '#4AE87A'
const GRAY   = '#6B6A7A'
const TOTAL  = 19000

const ease    = t => t < 0.5 ? 2*t*t : -1+(4-2*t)*t
const easeOut = t => 1-(1-t)*(1-t)
const lerp    = (a, b, t) => a + (b-a)*t
const clamp   = (x,lo,hi) => Math.max(lo,Math.min(hi,x))

function bez(t, p0, p1, p2, p3) {
  const u = 1-t
  return {
    x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
    y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y,
  }
}

function hex(ctx, x, y, r, color, alpha=1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.shadowColor = color; ctx.shadowBlur = 18
  ctx.strokeStyle = color; ctx.lineWidth = 1.5
  ctx.fillStyle = color + '1A'
  ctx.beginPath()
  for (let i=0; i<6; i++) {
    const a = i*Math.PI/3 - Math.PI/6
    i===0 ? ctx.moveTo(x+r*Math.cos(a), y+r*Math.sin(a))
           : ctx.lineTo(x+r*Math.cos(a), y+r*Math.sin(a))
  }
  ctx.closePath(); ctx.fill(); ctx.stroke()
  ctx.restore()
}

function dot(ctx, x, y, r, color, alpha=1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.shadowColor = color; ctx.shadowBlur = 8
  ctx.strokeStyle = color; ctx.lineWidth = 1
  ctx.fillStyle = color + '14'
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2)
  ctx.fill(); ctx.stroke(); ctx.restore()
}

function particle(ctx, x, y, color, r=5) {
  ctx.save()
  ctx.shadowColor = color; ctx.shadowBlur = 22
  ctx.fillStyle = color
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill()
  ctx.shadowBlur = 4; ctx.fillStyle = '#fff'
  ctx.beginPath(); ctx.arc(x, y, r*0.38, 0, Math.PI*2); ctx.fill()
  ctx.restore()
}

function badge(ctx, x, y, text, color, alpha=1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.font = '11px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  const w = ctx.measureText(text).width + 16, h = 22
  ctx.fillStyle = color + '1C'; ctx.strokeStyle = color; ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(x - w/2, y - h/2, w, h, 4)
  ctx.fill(); ctx.stroke()
  ctx.fillStyle = color; ctx.fillText(text, x, y+4)
  ctx.restore()
}

function txt(ctx, x, y, text, color, size=10, align='center') {
  ctx.save()
  ctx.font = `${size}px "JetBrains Mono", monospace`
  ctx.fillStyle = color; ctx.textAlign = align
  ctx.fillText(text, x, y); ctx.restore()
}

function drawBezPath(ctx, p0,p1,p2,p3, prog, color, width=2, alpha=1) {
  if (prog<=0) return
  const steps = 60, lim = Math.floor(prog*steps)
  if (lim<1) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color; ctx.lineWidth = width
  ctx.shadowColor = color; ctx.shadowBlur = 8
  ctx.beginPath()
  for (let i=0; i<=lim; i++) {
    const t = i/steps
    const q = bez(t/prog < 1 ? t/prog : 1, p0,p1,p2,p3)
    i===0 ? ctx.moveTo(q.x,q.y) : ctx.lineTo(q.x,q.y)
  }
  ctx.stroke(); ctx.restore()
}

export default function HeroAnimation() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio||1, 2)
    let W=0, H=480, rafId, t0=null

    const resize = () => {
      W = canvas.parentElement.offsetWidth || 800
      canvas.width  = W*dpr; canvas.height = H*dpr
      canvas.style.width = W+'px'; canvas.style.height = H+'px'
    }
    resize()

    // Node layout (fractions of W, H)
    const N = {
      agent:    [0.09, 0.50],
      engine:   [0.48, 0.50],
      genbank:  [0.80, 0.20],
      refseq:   [0.76, 0.40],
      eutil:    [0.91, 0.50],
      datasets: [0.76, 0.62],
      patho:    [0.90, 0.29],
      rest:     [0.88, 0.73],
    }

    const px = (f) => ({ x: f[0]*W, y: f[1]*H })

    // Tangled edges (quadratic bezier: [a, b, cp] all fractions)
    const tangles = [
      [N.genbank, N.refseq,   [0.80, 0.27]],
      [N.refseq,  N.eutil,    [0.86, 0.42]],
      [N.eutil,   N.datasets, [0.89, 0.58]],
      [N.genbank, N.patho,    [0.88, 0.22]],
      [N.patho,   N.eutil,    [0.93, 0.38]],
      [N.patho,   N.refseq,   [0.84, 0.33]],
      [N.datasets,N.rest,     [0.80, 0.70]],
      [N.refseq,  N.datasets, [0.72, 0.52]],
      [N.genbank, N.eutil,    [0.90, 0.30]],
      [N.eutil,   N.rest,     [0.94, 0.63]],
    ]

    const cluster = [
      { f: N.genbank,  label: 'GenBank'  },
      { f: N.refseq,   label: 'RefSeq'   },
      { f: N.eutil,    label: 'E-utils'  },
      { f: N.datasets, label: 'Datasets' },
      { f: N.patho,    label: 'Patho.'   },
      { f: N.rest,     label: 'REST'     },
    ]

    // Before-paths: [P0, CP1, CP2, P3] as fraction arrays
    const bPaths = [
      [N.agent, [0.22,0.16], [0.58,0.08], N.genbank],
      [N.agent, [0.28,0.78], [0.52,0.26], N.refseq ],
      [N.agent, [0.20,0.84], [0.64,0.88], N.rest   ],
    ]
    const bResults = ['106 results','15 results','5 results']
    const bDests   = [N.genbank, N.refseq, N.rest]

    // After-path two segments
    const aPath1 = [N.agent, [0.25,0.50], [0.38,0.50], N.engine]
    const aPath2 = [N.engine,[0.62,0.50], [0.80,0.50], N.eutil ]

    // Particle timing
    const bParticles = [
      { launch:300,  dur:1900 },
      { launch:1900, dur:1900 },
      { launch:3500, dur:1900 },
    ]
    const aParticles = [
      { launch:8200,  dur:3600 },
      { launch:9800,  dur:3600 },
      { launch:11400, dur:3600 },
    ]

    const pfrac = (fa) => ({
      x: fa[0]*W, y: fa[1]*H,
    })

    function bezFrac(t, f0,f1,f2,f3) {
      return bez(t, pfrac(f0), pfrac(f1), pfrac(f2), pfrac(f3))
    }

    function drawFrame(now) {
      if (!t0) t0 = now
      const el = (now - t0) % TOTAL

      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.clearRect(0,0,W,H)

      // Phase boundaries
      const P1E=6200, P2E=8200, P3E=14600, P4E=18600

      // Opacity of tangled vs highway
      let tAlpha=1, hAlpha=0, eAlpha=0
      if (el >= P1E && el < P2E) {
        const t = (el-P1E)/(P2E-P1E)
        tAlpha = lerp(1, 0.18, ease(t))
        hAlpha = easeOut(t)
        eAlpha = easeOut(clamp((t-0.25)/0.75, 0,1))
      } else if (el >= P2E) {
        tAlpha = 0.18; hAlpha = 1; eAlpha = 1
      }

      // ── Tangled cluster ──
      if (tAlpha > 0.01) {
        tangles.forEach(([a,b,cp]) => {
          const pa=pfrac(a), pb=pfrac(b), pc=pfrac(cp)
          ctx.save()
          ctx.globalAlpha = tAlpha*0.28
          ctx.strokeStyle = GRAY; ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(pa.x,pa.y)
          ctx.quadraticCurveTo(pc.x,pc.y,pb.x,pb.y)
          ctx.stroke(); ctx.restore()
        })
        cluster.forEach(n => {
          const {x,y} = pfrac(n.f)
          dot(ctx, x, y, 13, GRAY, tAlpha)
          txt(ctx, x, y+24, n.label, GRAY+'99', 9)
        })
        txt(ctx, pfrac([0.83,0.87]).x, pfrac([0.83,0.87]).y, 'NCBI Virus (6 endpoints)', GRAY+'55', 9)
      }

      // ── Highway ──
      if (hAlpha > 0.01) {
        let h1p=1, h2p=1
        if (el < P2E) {
          const pt = (el-P1E)/(P2E-P1E)
          h1p = clamp(pt*2,0,1)
          h2p = clamp((pt-0.5)*2,0,1)
        }
        const [f0,f1,f2,f3] = aPath1
        drawBezPath(ctx, pfrac(f0),pfrac(f1),pfrac(f2),pfrac(f3), h1p, TEAL, 2.5, hAlpha)
        if (h1p>=1) {
          const [g0,g1,g2,g3] = aPath2
          drawBezPath(ctx, pfrac(g0),pfrac(g1),pfrac(g2),pfrac(g3), h2p, TEAL, 2.5, hAlpha)
        }
      }

      // ── Agent node ──
      const pulse = 1 + 0.12*Math.sin(el*0.0038)
      const ag = pfrac(N.agent)
      hex(ctx, ag.x, ag.y, 22*pulse, PURPLE)
      txt(ctx, ag.x, ag.y+36, 'AGENT', PURPLE, 9.5)
      txt(ctx, ag.x, ag.y+48, '(Claude)', GRAY, 9)

      // ── Context engine node ──
      if (eAlpha > 0.01) {
        const en = pfrac(N.engine)
        hex(ctx, en.x, en.y, 22, TEAL, eAlpha)
        txt(ctx, en.x, en.y+36, 'CONTEXT', TEAL+'CC', 9, 'center')
        txt(ctx, en.x, en.y+47, 'ENGINE', TEAL+'CC', 9, 'center')
      }

      // ── Before particles (phase 1) ──
      if (el < P2E) {
        const fade = el > P1E ? 1-ease((el-P1E)/(P2E-P1E)) : 1

        bParticles.forEach((bp, i) => {
          const t = el - bp.launch
          if (t < 0) return
          const prog = Math.min(t/bp.dur, 1)
          const ep = ease(prog)
          const [f0,f1,f2,f3] = bPaths[i]
          const pt = bezFrac(ep,f0,f1,f2,f3)

          // Trail
          for (let ti=1; ti<=6; ti++) {
            const tp = Math.max(0, ep - ti*0.035)
            const ttp = bezFrac(tp,f0,f1,f2,f3)
            ctx.save()
            ctx.globalAlpha = ((6-ti)/6)*0.3*fade
            ctx.fillStyle = CORAL; ctx.shadowColor = CORAL; ctx.shadowBlur = 8
            ctx.beginPath(); ctx.arc(ttp.x,ttp.y, 4.5-ti*0.4, 0, Math.PI*2); ctx.fill()
            ctx.restore()
          }

          ctx.save(); ctx.globalAlpha = fade
          particle(ctx, pt.x, pt.y, CORAL)
          ctx.restore()

          if (prog >= 1) {
            const dest = pfrac(bDests[i])
            const bA = Math.min((t-bp.dur)/400, 1)*fade
            badge(ctx, dest.x, dest.y-28, bResults[i], AMBER, bA)
          }
        })

        // ✗ inconsistent label
        const lastArrive = bParticles[2].launch + bParticles[2].dur
        if (el > lastArrive+400) {
          const la = Math.min((el-lastArrive-400)/600,1)*fade
          badge(ctx, pfrac([0.83,0.06]).x, pfrac([0.83,0.06]).y, '✗  inconsistent results', AMBER, la)
        }
      }

      // ── After particles (phase 3) ──
      if (el >= P2E) {
        const arriveCounts = [0,0,0]

        aParticles.forEach((ap, i) => {
          const t = el - ap.launch
          if (t < 0) return
          const prog = Math.min(t/ap.dur, 1)
          const half = 0.5

          let pt
          if (prog < half) {
            const [f0,f1,f2,f3] = aPath1
            pt = bezFrac(ease(prog/half), f0,f1,f2,f3)
          } else {
            const [f0,f1,f2,f3] = aPath2
            pt = bezFrac(ease((prog-half)/half), f0,f1,f2,f3)
          }

          for (let ti=1; ti<=6; ti++) {
            const tp2 = Math.max(0, prog - ti*0.025)
            let ttp
            if (tp2 < half) {
              const [f0,f1,f2,f3] = aPath1
              ttp = bezFrac(ease(tp2/half),f0,f1,f2,f3)
            } else {
              const [f0,f1,f2,f3] = aPath2
              ttp = bezFrac(ease((tp2-half)/half),f0,f1,f2,f3)
            }
            ctx.save()
            ctx.globalAlpha = ((6-ti)/6)*0.38
            ctx.fillStyle = TEAL; ctx.shadowColor = TEAL; ctx.shadowBlur = 10
            ctx.beginPath(); ctx.arc(ttp.x,ttp.y, 4.5-ti*0.35, 0, Math.PI*2); ctx.fill()
            ctx.restore()
          }

          particle(ctx, pt.x, pt.y, TEAL)

          if (prog >= 1) {
            arriveCounts[i] = 1
            const dest = pfrac(N.eutil)
            const bA = Math.min((t-ap.dur)/400,1)
            // Stack the badges slightly
            badge(ctx, dest.x, dest.y - 28 - i*28, '266 results', GREEN, bA)
          }
        })

        // ✓ consistent label
        const lastArrive3 = aParticles[2].launch + aParticles[2].dur
        if (el > lastArrive3+400) {
          const la = Math.min((el-lastArrive3-400)/600,1)
          badge(ctx, pfrac([0.91,0.10]).x, pfrac([0.91,0.10]).y, '✓  consistent · deterministic', GREEN, la)
        }
      }

      // ── Phase 4 summary ──
      if (el > P3E) {
        const t4 = Math.min((el-P3E)/1000, 1)
        const fa = ease(t4)

        const lx = pfrac([0.30, 0.90]).x, ly = pfrac([0.30, 0.90]).y
        ctx.save(); ctx.globalAlpha = fa
        txt(ctx, lx, ly,   'without context engine', AMBER, 10.5)
        txt(ctx, lx, ly+15,'16.9–91.3% accuracy · high variance', AMBER+'88', 9.5)
        ctx.restore()

        const rx = pfrac([0.72, 0.90]).x, ry = pfrac([0.72, 0.90]).y
        ctx.save(); ctx.globalAlpha = fa
        txt(ctx, rx, ry,   'with context engine', TEAL, 10.5)
        txt(ctx, rx, ry+15,'90–99.7% accuracy · near-zero variance', TEAL+'88', 9.5)
        ctx.restore()
      }

      // eutil node green glow when after particles arrive
      if (el >= aParticles[0].launch + aParticles[0].dur) {
        const eu = pfrac(N.eutil)
        const ga = Math.min((el - aParticles[0].launch - aParticles[0].dur)/400,1)
        dot(ctx, eu.x, eu.y, 16, GREEN, ga*eAlpha)
        txt(ctx, eu.x, eu.y+30, 'NCBI Virus', GREEN+'99', 9)
      }

      rafId = requestAnimationFrame(drawFrame)
    }

    rafId = requestAnimationFrame(drawFrame)

    const onResize = () => { resize() }
    window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', onResize) }
  }, [])

  return <canvas ref={ref} style={{ display:'block', width:'100%', height:'480px' }} />
}
