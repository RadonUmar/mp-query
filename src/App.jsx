import { useEffect } from 'react'
import Lenis from 'lenis'
import MpQueryPage from './components/MpQueryPage'
import './styles/globals.css'

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true })
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    return () => lenis.destroy()
  }, [])

  return <MpQueryPage />
}
