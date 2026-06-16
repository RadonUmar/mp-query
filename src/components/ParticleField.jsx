import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ParticleField() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const W = mount.clientWidth
    const H = mount.clientHeight

    // Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100)
    camera.position.z = 14

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    // Particle positions — fibonacci sphere distribution
    const COUNT = 220
    const positions = new Float32Array(COUNT * 3)
    const sizes = new Float32Array(COUNT)

    for (let i = 0; i < COUNT; i++) {
      const phi   = Math.acos(-1 + (2 * i) / COUNT)
      const theta = Math.sqrt(COUNT * Math.PI) * phi
      const r = 5.5 + (Math.random() - 0.5) * 2.5

      positions[i * 3]     = r * Math.cos(theta) * Math.sin(phi)
      positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi)
      positions[i * 3 + 2] = r * Math.cos(phi)
      sizes[i] = Math.random() < 0.06 ? 3.5 : 1.2 + Math.random() * 1.2
    }

    // Line connections
    const lineVerts = []
    const lineAlphas = []
    const CONNECT_DIST = 2.4

    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = positions[i*3]   - positions[j*3]
        const dy = positions[i*3+1] - positions[j*3+1]
        const dz = positions[i*3+2] - positions[j*3+2]
        const d = Math.sqrt(dx*dx + dy*dy + dz*dz)
        if (d < CONNECT_DIST) {
          lineVerts.push(
            positions[i*3], positions[i*3+1], positions[i*3+2],
            positions[j*3], positions[j*3+1], positions[j*3+2]
          )
          const a = (1 - d / CONNECT_DIST) * 0.25
          lineAlphas.push(a, a)
        }
      }
    }

    // Vertex colors for lines
    const lineColors = new Float32Array(lineAlphas.length * 3)
    for (let i = 0; i < lineAlphas.length; i++) {
      lineColors[i * 3]     = 0.545  // #8B6BE8 r
      lineColors[i * 3 + 1] = 0.420  // g
      lineColors[i * 3 + 2] = 0.910  // b
    }

    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3))
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3))
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.18 })
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    scene.add(lines)

    // Points
    const pointGeo = new THREE.BufferGeometry()
    pointGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    pointGeo.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1))
    const pointMat = new THREE.PointsMaterial({
      color: 0x8B6BE8,
      size: 0.06,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true,
    })
    const points = new THREE.Points(pointGeo, pointMat)
    scene.add(points)

    // Accent nodes (teal, larger)
    const accentCount = 8
    const accentPositions = new Float32Array(accentCount * 3)
    for (let i = 0; i < accentCount; i++) {
      const phi   = Math.acos(-1 + (2 * i) / accentCount)
      const theta = Math.sqrt(accentCount * Math.PI) * phi
      const r = 5.8
      accentPositions[i * 3]     = r * Math.cos(theta) * Math.sin(phi)
      accentPositions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi)
      accentPositions[i * 3 + 2] = r * Math.cos(phi)
    }
    const accentGeo = new THREE.BufferGeometry()
    accentGeo.setAttribute('position', new THREE.Float32BufferAttribute(accentPositions, 3))
    const accentMat = new THREE.PointsMaterial({
      color: 0x4AE8C8,
      size: 0.12,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
    })
    const accents = new THREE.Points(accentGeo, accentMat)
    scene.add(accents)

    // Group all
    const group = new THREE.Group()
    group.add(lines, points, accents)
    scene.add(group)

    // Mouse parallax
    let targetX = 0, targetY = 0
    let currentX = 0, currentY = 0

    const onMouseMove = e => {
      const rect = mount.getBoundingClientRect()
      targetX = ((e.clientX - rect.left) / rect.width  - 0.5) * 0.6
      targetY = ((e.clientY - rect.top)  / rect.height - 0.5) * 0.4
    }
    window.addEventListener('mousemove', onMouseMove)

    // Animate
    let raf
    const clock = new THREE.Clock()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      currentX += (targetX - currentX) * 0.04
      currentY += (targetY - currentY) * 0.04

      group.rotation.y = t * 0.04 + currentX
      group.rotation.x = t * 0.015 + currentY

      // Pulsing opacity on accent nodes
      accentMat.opacity = 0.6 + 0.3 * Math.sin(t * 1.5)

      renderer.render(scene, camera)
    }
    animate()

    // Resize
    const onResize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={mountRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    />
  )
}
