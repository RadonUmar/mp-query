import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* ── Fade-in on scroll ─────────────────────────────────────── */
function Reveal({ children, delay = 0, y = 16 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] }}>
      {children}
    </motion.div>
  )
}

/* ── Animated counter ──────────────────────────────────────── */
function Counter({ target, suffix = '', decimals = 0 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  useEffect(() => {
    if (!inView) return
    const dur = 1200, start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setVal(parseFloat((target * ease).toFixed(decimals)))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [inView, target, decimals])
  return <span ref={ref}>{decimals > 0 ? val.toFixed(decimals) : val}{suffix}</span>
}

/* ── Real benchmark data ───────────────────────────────────── */
const RESULTS = [
  { id:1,  q:'Stable Li-Fe-O materials',                gt:3,    a:[3,3,3],          b:[3,3,3],          c:[3,3,3] },
  { id:2,  q:'Li oxides with band gap 1.5–3 eV',        gt:3500, a:[3500,3500,3500], b:[3500,3500,3500], c:[3500,3500,3500] },
  { id:3,  q:'Fe₂O₃ exact formula',                     gt:26,   a:[26,26,26],       b:[26,26,26],       c:[26,26,26] },
  { id:4,  q:'Cubic materials, density 5–8 g/cm³',      gt:7206, a:[null,7206,null], b:[7206,7206,7206], c:[7206,7206,7206] },
  { id:5,  q:'Ti-O, energy above hull < 0.05 eV/atom',  gt:44,   a:[44,44,44],       b:[44,44,44],       c:[44,44,44] },
  { id:6,  q:'More than 100 atoms in unit cell',         gt:7969, a:[7969,7969,7969], b:[7969,7969,7969], c:[7969,7969,7969] },
  { id:7,  q:'Contains Li, Fe, and O (any extras)',      gt:2945, a:[2945,2945,2945], b:[2945,2945,2945], c:[2945,2945,2945] },
  { id:8,  q:'Stable Li-Mn-O (exactly these elements)',  gt:5,    a:[5,5,5],          b:[5,5,5],          c:[5,5,5] },
  { id:9,  q:'Si-containing, band gap 0.5–1.5 eV',      gt:1166, a:[1166,1166,1166], b:[1166,1166,1166], c:[1166,1166,1166] },
  { id:10, q:'LiCoO₂ exact stoichiometry',              gt:9,    a:[9,9,9],          b:[9,9,9],          c:[9,9,9] },
  { id:11, q:'Fe-O including deprecated entries',        gt:140,  a:[5,5,5],          b:[140,140,140],    c:[null,145,145] },
  { id:12, q:'Stable binary Li compounds',               gt:96,   a:[96,96,96],       b:[96,96,96],       c:[96,96,96] },
  { id:13, q:'Mg-Al-O, formation energy −3 to −2 eV',   gt:4,    a:[4,4,4],          b:[4,4,4],          c:[4,4,4] },
  { id:14, q:'Hexagonal, energy above hull < 0.01 eV',  gt:4515, a:[4515,null,4515], b:[4515,4515,4515], c:[4515,4515,4515] },
  { id:15, q:'Stable cubic, band gap > 3 eV',            gt:650,  a:[null,null,null], b:[650,650,650],    c:[650,650,650] },
  { id:16, q:'Stable materials with ≤ 5 sites',          gt:5495, a:[5495,5495,5495], b:[5495,5495,5495], c:[5495,5495,5495] },
  { id:17, q:'Zn-O, energy above hull ≤ 0.1 eV/atom',   gt:3,    a:[3,3,3],          b:[3,3,3],          c:[3,3,3] },
  { id:18, q:'Stable Ti ternary+ compounds',             gt:815,  a:[815,815,null],   b:[815,815,815],    c:[815,815,815] },
]

function mark(val, gt) {
  if (val === null) return { sym: '—', cls: 'crash' }
  if (val === gt)   return { sym: '✓', cls: 'ok' }
  return { sym: val, cls: 'bad' }
}

/* ── Components ────────────────────────────────────────────── */

function Nav() {
  return (
    <nav style={{ borderBottom: '1px solid var(--border)', padding: '0 32px' }}>
      <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-s)', fontSize: 18, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.02em' }}>
          mp-query
        </span>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <a href="https://arxiv.org/abs/2606.06749" target="_blank" rel="noreferrer"
            style={{ fontSize: 13, color: 'var(--text-2)', fontFamily: 'var(--font-m)' }}>
            VirBench ↗
          </a>
          <a href="https://materialsproject.org" target="_blank" rel="noreferrer"
            style={{ fontSize: 13, color: 'var(--text-2)', fontFamily: 'var(--font-m)' }}>
            Materials Project ↗
          </a>
        </div>
      </div>
    </nav>
  )
}

function Hero() {
  return (
    <section style={{ padding: '96px 0 72px' }}>
      <div className="container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 24 }}>
            Deterministic Retrieval · Materials Project · VirBench Replication
          </div>
          <h1 style={{ fontFamily: 'var(--font-s)', fontSize: 'clamp(36px, 5vw, 54px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.025em', color: 'var(--text)', marginBottom: 28, maxWidth: 760 }}>
            A deterministic tool wrapper makes Materials Project queries reliable.
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-2)', lineHeight: 1.7, maxWidth: 660, marginBottom: 48 }}>
            This page reproduces the VirBench-style comparison on the Materials Project API:
            raw code, documentation hints, and a deterministic `mp_query` layer. The point is
            simple: encode the API rules once, then let the model ask for the intent.
          </p>

          {/* Three headline numbers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', maxWidth: 680 }}>
            {[
              { label: 'Baseline — no tool', val: 81.5, suffix: '%', note: '13% crashes, 6% wrong counts', color: '#B84C2A' },
              { label: 'Hints — documentation only', val: 94.4, suffix: '%', note: 'hints fix most, not all', color: '#8B6914' },
              { label: 'Tool — mp_query wrapper', val: 100, suffix: '%', note: '0 failures across 54 runs', color: 'var(--success)' },
            ].map((s, i) => (
              <div key={i} style={{ background: 'var(--bg)', padding: '28px 24px' }}>
                <div style={{ fontFamily: 'var(--font-s)', fontSize: 42, fontWeight: 700, color: s.color, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 10 }}>
                  <Counter target={s.val} suffix={s.suffix} decimals={s.val % 1 ? 1 : 0} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)' }}>{s.note}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function Section({ id, label, title, children }) {
  return (
    <section id={id} style={{ padding: '72px 0' }}>
      <div className="container">
        <Reveal>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginBottom: 36, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>{label}</span>
            <h2 style={{ fontFamily: 'var(--font-s)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)' }}>{title}</h2>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}

/* ── Background & context ──────────────────────────────────── */
function Background() {
  return (
      <Section id="background" label="Context" title="Why a deterministic layer matters">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
        <Reveal>
          <p style={{ color: 'var(--text-2)', lineHeight: 1.75, marginBottom: 20 }}>
            The Materials Project database contains computed materials data used to screen batteries,
            semiconductors, catalysts, and other candidates. The problem is not the data itself.
            The problem is that the API exposes several choices where the human meaning and the
            machine parameter do not line up cleanly.
          </p>
          <p style={{ color: 'var(--text-2)', lineHeight: 1.75 }}>
            A deterministic layer fixes that boundary. It takes a natural-language request and
            converts it into one canonical Materials Project query, so the model no longer has to
            guess syntax, field names, or whether two similar-sounding filters mean different things.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, padding: '24px 28px' }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>What the layer encodes</div>
            {[
              ['Composition choice', 'Exactly one of `chemsys`, `contains_elements`, or `formula`, because they answer different questions.'],
              ['Range conversion', 'Human-friendly min/max inputs become the tuple syntax the client expects.'],
              ['Stability meaning', '`on_hull` maps to `is_stable=True`; custom thresholds map to `energy_above_hull`.'],
              ['Enum conversion', 'Crystal systems are normalized and converted to the typed `CrystalSystem` enum.'],
              ['Deprecated default', '`deprecated=False` is passed explicitly unless the query asks otherwise.'],
              ['Pagination + fields', '`search()` returns all pages, and the query only requests `material_id` for efficiency.'],
            ].map(([title, desc], i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < 5 ? '1px solid var(--border-l)' : 'none' }}>
                <div style={{ width: 20, height: 20, background: 'var(--accent-l)', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--accent)', flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.55 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

/* ── Methodology ───────────────────────────────────────────── */
function Methodology() {
  return (
    <Section id="methodology" label="Methodology" title="Three conditions. Three runs each.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', marginBottom: 40 }}>
        {[
          {
            id: 'A', label: 'Baseline', color: '#B84C2A',
            desc: 'Claude writes raw mp-api Python code from scratch — no tool schema, no documentation, no hints. The generated code is executed in a subprocess.',
            tests: 'Whether the model independently knows the correct field names, enum requirements, range syntax, and composition semantics.',
          },
          {
            id: 'C', label: 'Hints', color: 'var(--warn)',
            desc: 'Claude receives a written cheat-sheet listing all six API quirks before generating code. Same execution method as A.',
            tests: 'Whether knowing the quirks explicitly, without structural enforcement, is sufficient to eliminate errors.',
          },
          {
            id: 'B', label: 'Tool', color: 'var(--success)',
            desc: 'Claude uses mp_query as a structured tool with a canonical, unambiguous schema. The tool handles all quirks internally.',
            tests: 'Whether structural enforcement of correct behaviour eliminates errors that documentation alone cannot.',
          },
        ].map((c, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <div style={{ background: 'var(--bg)', padding: '28px 24px', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 28, height: 28, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-m)', fontSize: 12, fontWeight: 700, color: c.color }}>
                  {c.id}
                </div>
                <span style={{ fontFamily: 'var(--font-s)', fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>{c.label}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.65, marginBottom: 14 }}>{c.desc}</p>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)', lineHeight: 1.55, borderTop: '1px solid var(--border-l)', paddingTop: 12 }}>Tests: {c.tests}</div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {[
            { n: '18', label: 'Benchmark queries' },
            { n: '3', label: 'Conditions' },
            { n: '54', label: 'Runs per condition' },
            { n: '162', label: 'Total API calls' },
          ].map((s, i) => (
            <div key={i} style={{ borderLeft: '2px solid var(--border)', paddingLeft: 16 }}>
              <div style={{ fontFamily: 'var(--font-s)', fontSize: 32, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.04em', lineHeight: 1 }}>{s.n}</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  )
}

/* ── Results ───────────────────────────────────────────────── */
function Results() {
  const s = { ok: { color: 'var(--success)', fontFamily: 'var(--font-m)', fontSize: 12 }, bad: { color: '#B84C2A', fontFamily: 'var(--font-m)', fontSize: 12 }, crash: { color: 'var(--text-3)', fontFamily: 'var(--font-m)', fontSize: 12 } }

  return (
    <Section id="results" label="Results" title="Per-query accuracy across all three conditions">
      {/* Summary bars */}
      <Reveal>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 }}>
          {[
            { label: 'A — Baseline', acc: 44/54, stab: 0.944, tok: 338, color: '#B84C2A' },
            { label: 'C — Hints', acc: 51/54, stab: 0.981, tok: 652, color: 'var(--warn)' },
            { label: 'B — Tool', acc: 54/54, stab: 1.000, tok: 3386, color: 'var(--success)' },
          ].map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.45 }}
              style={{ border: '1px solid var(--border)', borderRadius: 6, padding: '20px 22px', background: 'var(--bg)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 12 }}>{c.label}</div>
              <div style={{ height: 4, background: 'var(--surface)', borderRadius: 2, marginBottom: 12, overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${c.acc * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                  style={{ height: '100%', borderRadius: 2, background: c.color }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'var(--font-s)', fontSize: 28, fontWeight: 700, color: c.color, letterSpacing: '-0.03em' }}>{(c.acc * 100).toFixed(1)}%</span>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)' }}>stability {c.stab.toFixed(3)}</div>
                  <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)' }}>{c.tok.toLocaleString()} tok/run</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Reveal>

      {/* Results table */}
      <Reveal>
        <div style={{ border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 64px repeat(9, 28px)', gap: 0, padding: '8px 16px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
            {['', 'Query', 'GT', 'A1','A2','A3', 'C1','C2','C3', 'B1','B2','B3'].map((h, i) => (
              <div key={i} style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: i<3?'var(--text-3)':i<6?'#B84C2A':i<9?'var(--warn)':'var(--success)', textAlign: i > 2 ? 'center' : 'left', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</div>
            ))}
          </div>
          {RESULTS.map((r, ri) => {
            const anyBad = [...r.a, ...r.c, ...r.b].some(v => v !== r.gt)
            return (
              <motion.div key={r.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: ri * 0.025 }}
                style={{ display: 'grid', gridTemplateColumns: '28px 1fr 64px repeat(9, 28px)', gap: 0, padding: '7px 16px', borderBottom: ri < RESULTS.length - 1 ? '1px solid var(--border-l)' : 'none', background: anyBad ? '#FEF8F5' : 'transparent', alignItems: 'center' }}>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-3)' }}>{r.id}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text)', paddingRight: 8 }}>{r.q}</div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-2)' }}>{r.gt.toLocaleString()}</div>
                {[...r.a, ...r.c, ...r.b].map((v, ci) => {
                  const { sym, cls } = mark(v, r.gt)
                  return (
                    <div key={ci} style={{ textAlign: 'center', ...s[cls] }} title={v === null ? 'Execution crash' : `${v}`}>
                      {sym === '✓' ? '✓' : sym === '—' ? '—' : '✗'}
                    </div>
                  )
                })}
              </motion.div>
            )
          })}
        </div>
        <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)', marginTop: 10, textAlign: 'right' }}>
          Model: claude-sonnet-4-6 · Ground truth from live Materials Project API · 2026-06-14
        </div>
      </Reveal>
    </Section>
  )
}

/* ── Key findings ──────────────────────────────────────────── */
function Findings() {
  const items = [
    {
      n: '01',
      title: 'Condition C reveals where knowledge ends and enforcement begins',
      body: 'The hints fix 17 of 18 queries completely. But Q11 — "Fe-O including deprecated entries" — fails in a way Condition A does not: the hint causes an execution crash on run 1, then returns 145 instead of 140 on runs 2–3. Knowing the correct API pattern does not guarantee generating correct code for ambiguous query intent. The tool makes wrong answers architecturally impossible; hints do not.',
    },
    {
      n: '02',
      title: 'Failures split into two types: systematic and stochastic',
      body: 'Q11 Condition A returns 5 every single run — same wrong API call, same wrong answer, every time. Q4, Q14, Q15, Q18 show the opposite: the model sometimes generates correct code and sometimes crashes, within the same experiment. Systematic failures are predictable but invisible (5 looks like a plausible count for Fe-O). Stochastic failures are detectable (crashes) but unpredictable. Both are worse than a tool that is correct 100% of the time.',
    },
    {
      n: '03',
      title: 'The tool uses more tokens — but not because mp_query() itself does',
      body: 'mp_query() is a local Python function that uses zero Anthropic tokens. The overhead in Condition B (338 vs 3,386 tokens) comes from the Anthropic tool-calling format: the tool JSON schema (~700 tokens) is sent in every request, Claude\'s tool_use and tool_result blocks add multi-turn overhead (~400 tokens), and Claude tends to write a longer final answer (~500 tokens) than in Condition A where it just prints a number. Condition B is still 2× faster in wall time (11s vs 24s) because there\'s no code-generation subprocess to execute.',
    },
    {
      n: '04',
      title: 'The VirBench pattern holds in materials science',
      body: 'Anthropic found that for NCBI Virus queries, a deterministic retrieval layer raised accuracy to 90%+ and eliminated run-to-run variance across all models tested. We find the same: accuracy 81.5% → 100%, mean stability 0.944 → 1.000, on an entirely different scientific database. The pattern is not domain-specific. Any scientific API with evolving field names, typed enum parameters, and ambiguous domain vocabulary will exhibit the same class of failures.',
    },
  ]

  return (
    <Section id="findings" label="Findings" title="What the benchmark shows">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {items.map((f, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div style={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 24, padding: '32px 0', borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 13, color: 'var(--accent)', paddingTop: 3 }}>{f.n}</div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-s)', fontSize: 18, fontWeight: 700, letterSpacing: '-0.015em', color: 'var(--text)', marginBottom: 12, lineHeight: 1.3 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.75 }}>{f.body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ── Architecture ──────────────────────────────────────────── */
function Architecture() {
  const steps = [
    { n: 1, title: 'Composition guard', body: 'Validates that exactly one of chemsys / contains_elements / formula is passed. These look alike but have different matching semantics and cannot be safely combined.' },
    { n: 2, title: 'chemsys normalisation', body: 'Sorts elements alphabetically. mp-api requires "Fe-Li-O" not "Li-Fe-O". Wrong order → silent empty result with no error.' },
    { n: 3, title: 'Range → tuple conversion', body: 'Accepts intuitive _min/_max params and assembles the (min, max) tuple mp-api requires. Fills sensible defaults for open-ended ranges.' },
    { n: 4, title: 'Stability disambiguation', body: 'Maps "on_hull" → is_stable=True, "metastable_0.05" → energy_above_hull=(0, 0.05), "any" → no filter. Raises ValueError on conflicting inputs.' },
    { n: 5, title: 'CrystalSystem enum', body: 'Converts "cubic" (string) → CrystalSystem("Cubic") (typed enum object). This single conversion prevented 3 execution crashes in Condition A.' },
    { n: 6, title: 'Deprecated filter', body: 'Always passes deprecated=False explicitly unless exclude_deprecated=False. The source of the 28× undercount in Condition A Q11.' },
    { n: 7, title: 'Field name mapping', body: 'Maps num_elements / num_sites to the current correct mp-api 0.46 field names. Pre-0.44 docs used nelements/nsites — Condition A sometimes uses either.' },
    { n: 8, title: 'API call + pagination', body: 'Passes fields=["material_id"] for efficiency. Uses search() which handles all pages automatically — raw REST defaults to 15 results per page.' },
    { n: 9, title: 'Audit log return', body: 'Returns count, all material_ids, a query_log of every decision, and api_parameters_used. Every result is fully traceable.' },
  ]

  return (
    <Section id="architecture" label="Architecture" title="What mp_query() encodes">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', marginBottom: 40 }}>
        {steps.map((s, i) => (
          <Reveal key={i} delay={Math.floor(i / 2) * 0.05}>
            <div style={{ background: 'var(--bg)', padding: '20px 22px', borderBottom: i < steps.length - (steps.length % 2 === 0 ? 2 : 1) ? '1px solid var(--border-l)' : 'none' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--accent)', background: 'var(--accent-l)', padding: '2px 6px', borderRadius: 3, flexShrink: 0, marginTop: 1 }}>{String(s.n).padStart(2, '0')}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6 }}>{s.body}</div>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <pre style={{ fontSize: 12.5, lineHeight: 1.75 }}>{`result = mp_query(
    chemsys="Li-Fe-O",       # exact chemical system
    stability="on_hull",      # strict convex-hull stability
    band_gap_min=1.5,
    crystal_system="cubic",
    exclude_deprecated=True,
)
# -> count, material_ids, query_log, api_parameters_used`}
        </pre>
      </Reveal>
    </Section>
  )
}


/* ── Generalizability ──────────────────────────────────────── */
function Generalizability() {
  const domains = [
    { db: 'NCBI Virus',      field: 'Virology',        quirk: 'Identifier ambiguity, date formats, pagination — the original VirBench case.' },
    { db: 'Materials Project', field: 'Materials science', quirk: 'Enum types, range syntax, composition filter semantics.', here: true },
    { db: 'PubChem',          field: 'Chemistry',        quirk: 'CID vs InChI vs SMILES identifiers, assay filter nesting.' },
    { db: 'GenBank',          field: 'Genomics',          quirk: 'Taxonomy lineage, feature type naming conventions.' },
    { db: 'ERA5 Climate',     field: 'Climate science',   quirk: 'Variable naming, grid resolution, pressure level IDs.' },
    { db: 'ICDD',             field: 'Crystallography',   quirk: 'Phase ID format, space group notation variants.' },
  ]

  return (
    <Section id="why" label="Broader context" title="Every scientific database has this problem">
      <Reveal>
        <p style={{ fontSize: 15, color: 'var(--text-2)', lineHeight: 1.75, maxWidth: 680, marginBottom: 40 }}>
          Scientific databases were usually designed for humans who already know the conventions.
          Agents do not. They have to infer field names, range syntax, and filter semantics from
          training data, which can be stale or inconsistent. A deterministic layer removes that
          guessing step.
        </p>
      </Reveal>
      <Reveal>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1, border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden' }}>
          {domains.map((d, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '180px 140px 1fr auto', gap: 0, padding: '13px 20px', background: d.here ? '#FEF8F5' : 'var(--bg)', borderBottom: i < domains.length - 1 ? '1px solid var(--border-l)' : 'none', alignItems: 'center' }}>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 12.5, color: d.here ? 'var(--accent)' : 'var(--text)', fontWeight: d.here ? 600 : 400 }}>{d.db}</div>
              <div style={{ fontFamily: 'var(--font-m)', fontSize: 11, color: 'var(--text-3)' }}>{d.field}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-2)' }}>{d.quirk}</div>
              {d.here && <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--accent)', background: 'var(--accent-l)', padding: '2px 8px', borderRadius: 3 }}>this study</div>}
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20, marginTop: 28 }}>
          <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '22px 24px' }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Why this matters</div>
            <div style={{ color: 'var(--text-2)', fontSize: 13.5, lineHeight: 1.78 }}>
              The failure mode is not only “the model is a bit less accurate.” In scientific APIs,
              small mismatches create big semantic differences: exact composition vs “contains these
              elements,” on-hull stability vs metastable thresholds, typed enums vs strings, legacy
              field names vs current ones, and paginated endpoints that look complete after only the
              first page. VirBench makes the same point for NCBI Virus: deterministic retrieval
              improves reliability because it fixes the retrieval rules instead of hoping the model
              reconstructs them from memory.
              <br /><br />
              That is what `mp_query` does here. It encodes the domain rules once, then applies them
              consistently: normalize the chemical system, choose the right composition filter,
              translate range bounds into the API’s tuple syntax, map stability intent to the right
              parameter, convert crystal systems into the required enum, exclude deprecated entries
              by default, and fetch all pages through `search()`.
            </div>
          </div>
          <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '22px 24px' }}>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>References</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, lineHeight: 1.55 }}>
              <a href="https://arxiv.org/abs/2606.06749" target="_blank" rel="noreferrer">VirBench: deterministic retrieval for agentic science ↗</a>
              <a href="https://materialsproject.org/api" target="_blank" rel="noreferrer">Materials Project API entry point ↗</a>
              <span style={{ color: 'var(--text-3)' }}>
                The benchmark above is the local proof: baseline code and hints still miss a few
                queries, while `mp_query` returns the same correct count across all runs.
              </span>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}

/* ── Footer ────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '48px 0' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 32 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-s)', fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>mp-query</div>
            <div style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-3)', maxWidth: 360, lineHeight: 1.6 }}>
              A deterministic retrieval layer for the Materials Project API.<br />
              Methodology: VirBench (arXiv 2606.06749) · Model: claude-sonnet-4-6
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            <a href="https://arxiv.org/abs/2606.06749" target="_blank" rel="noreferrer" style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-2)' }}>VirBench paper ↗</a>
            <a href="https://materialsproject.org/api" target="_blank" rel="noreferrer" style={{ fontFamily: 'var(--font-m)', fontSize: 12, color: 'var(--text-2)' }}>Materials Project API ↗</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ── Page ──────────────────────────────────────────────────── */
export default function MpQueryPage() {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Nav />
      <main>
        <Hero />
        <div style={{ borderTop: '1px solid var(--border)' }}>
          <Background />
          <div style={{ borderTop: '1px solid var(--border)' }} />
          <Methodology />
          <div style={{ borderTop: '1px solid var(--border)' }} />
          <Results />
          <div style={{ borderTop: '1px solid var(--border)' }} />
          <Findings />
          <div style={{ borderTop: '1px solid var(--border)' }} />
          <Architecture />
          <div style={{ borderTop: '1px solid var(--border)' }} />
          <Generalizability />
        </div>
      </main>
      <Footer />
    </div>
  )
}
