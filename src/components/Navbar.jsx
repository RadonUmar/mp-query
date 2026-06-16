import { motion } from 'framer-motion'

const HexIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
    <path d="M14 2L25.25 8.5V21.5L14 28L2.75 21.5V8.5L14 2Z" stroke="#8B6BE8" strokeWidth="1.2" />
    <path d="M14 7L20.5 10.75V18.25L14 22L7.5 18.25V10.75L14 7Z" stroke="#4AE8C8" strokeWidth="1" fill="rgba(139,107,232,0.08)" />
    <circle cx="14" cy="14" r="2" fill="#8B6BE8" />
  </svg>
)

export default function Navbar() {
  return (
    <nav className="navbar">
      <motion.a href="#" className="nav-logo"
        initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }}
        transition={{ duration:0.5, ease:[0.16,1,0.3,1] }}
      >
        <HexIcon />Axis
      </motion.a>

      <motion.ul className="nav-links"
        initial={{ opacity:0 }} animate={{ opacity:1 }}
        transition={{ duration:0.5, delay:0.1 }}
      >
        {['Benchmark','Builder','Registry','Docs'].map(l => (
          <li key={l}><a href="#">{l}</a></li>
        ))}
      </motion.ul>

      <motion.div className="nav-right"
        initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }}
        transition={{ duration:0.5, delay:0.15 }}
      >
        <div className="status-pill">
          <span className="pulse-dot" />6 engines deployed
        </div>
        <button className="btn-primary">Run Benchmark Demo</button>
      </motion.div>
    </nav>
  )
}
