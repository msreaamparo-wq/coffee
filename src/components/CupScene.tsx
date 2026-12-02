import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

// A single ceramic cup, built from a few hundred triangles. No model download, no post-processing,
// and the render loop stops completely while the cup is off screen.

function lathe(points: [number, number][], segments = 64) {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  )
}

function latteTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const c = size / 2
  const base = ctx.createRadialGradient(c, c, 10, c, c, c)
  base.addColorStop(0, '#a8714c')
  base.addColorStop(0.8, '#7a4a30')
  base.addColorStop(1, '#4a2a1a')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  // A simple poured heart.
  ctx.fillStyle = '#f6eadb'
  ctx.beginPath()
  ctx.moveTo(c, c + 52)
  ctx.bezierCurveTo(c - 70, c + 5, c - 52, c - 58, c, c - 22)
  ctx.bezierCurveTo(c + 52, c - 58, c + 70, c + 5, c, c + 52)
  ctx.fill()
  ctx.strokeStyle = '#f6eadb'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(c, c - 70)
  ctx.lineTo(c, c + 52)
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function steamTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(32, 64, 2, 32, 64, 32)
  g.addColorStop(0, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 128)
  return new THREE.CanvasTexture(canvas)
}

function Steam() {
  const texture = useMemo(steamTexture, [])
  const puffs = useRef<THREE.Mesh[]>([])
  const camera = useThree((s) => s.camera)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    puffs.current.forEach((mesh, i) => {
      if (!mesh) return
      const phase = (t * 0.35 + i / 3) % 1
      mesh.position.set(Math.sin(t * 0.8 + i * 2) * 0.12, 1.25 + phase * 1.3, 0)
      mesh.scale.setScalar(0.5 + phase * 0.9)
      ;(mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(phase * Math.PI) * 0.7
      mesh.quaternion.copy(camera.quaternion)
    })
  })
  return (
    <>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m: THREE.Mesh | null) => void (m && (puffs.current[i] = m))}>
          <planeGeometry args={[0.6, 1.1]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
      ))}
    </>
  )
}

function Cup({ body, accent }: { body: string; accent: string }) {
  const group = useRef<THREE.Group>(null)
  const geometry = useMemo(
    () => ({
      cup: lathe([
        [0, 0.02],
        [0.62, 0.02],
        [0.7, 0.12],
        [0.86, 0.75],
        [0.95, 1.22],
        [0.98, 1.3],
        [0.92, 1.3],
        [0.88, 1.2],
        [0.8, 0.76],
        [0.64, 0.18],
        [0, 0.16],
      ]),
      saucer: lathe([
        [0, 0],
        [1.05, 0],
        [1.55, 0.1],
        [1.7, 0.2],
        [1.66, 0.24],
        [1.5, 0.16],
        [1.0, 0.09],
        [0, 0.09],
      ]),
      handle: new THREE.TorusGeometry(0.32, 0.075, 16, 40, Math.PI * 1.15),
    }),
    [],
  )
  const latte = useMemo(latteTexture, [])

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.18
  })

  return (
    <group ref={group} position={[0, -0.45, 0]}>
      <mesh geometry={geometry.saucer}>
        <meshStandardMaterial color={body} roughness={0.32} metalness={0.02} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.09, 0]}>
        <mesh geometry={geometry.cup}>
          <meshStandardMaterial color={body} roughness={0.3} metalness={0.02} side={THREE.DoubleSide} />
        </mesh>
        {/* glaze band */}
        <mesh position={[0, 1.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 0.98, 64]} />
          <meshStandardMaterial color={accent} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.87, 64]} />
          <meshStandardMaterial map={latte} roughness={0.55} />
        </mesh>
        <mesh geometry={geometry.handle} position={[0.92, 0.72, 0]} rotation={[0, 0, -Math.PI * 0.58]}>
          <meshStandardMaterial color={body} roughness={0.3} />
        </mesh>
        <Steam />
      </group>
      {/* soft fake shadow, much cheaper than real shadows */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 48]} />
        <meshBasicMaterial color="#17241d" transparent opacity={0.08} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function CupScene({ body = '#ffffff', accent = '#2f5d46' }: { body?: string; accent?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const visible = useRef(true)
  const invalidate = useRef<(() => void) | null>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      if (entry.isIntersecting) invalidate.current?.()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={host} className="h-full w-full touch-pan-y">
      <Canvas
        dpr={[1, 1.5]}
        frameloop="demand"
        camera={{ position: [0, 3.4, 9.6], fov: 28 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: true }}
        onCreated={({ invalidate: inv }: { invalidate: () => void }) => (invalidate.current = inv)}
      >
        <Ticker visible={visible} />
        <hemisphereLight args={['#ffffff', '#c9d6cc', 1.1]} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, 2, -2]} intensity={0.35} color="#f2c230" />
        <Cup body={body} accent={accent} />
        <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.7} maxPolarAngle={1.45} rotateSpeed={0.6} />
      </Canvas>
    </div>
  )
}

/** Drives frames only while the canvas is on screen and the tab is visible. */
function Ticker({ visible }: { visible: RefObject<boolean> }) {
  const invalidate = useThree((s) => s.invalidate)
  useFrame(() => {
    if (visible.current && document.visibilityState === 'visible') invalidate()
  })
  useEffect(() => {
    const wake = () => invalidate()
    document.addEventListener('visibilitychange', wake)
    return () => document.removeEventListener('visibilitychange', wake)
  }, [invalidate])
  return null
}
