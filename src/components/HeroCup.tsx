import { lazy, Suspense, useEffect, useState } from 'react'
import latte from '../assets/images/menu-signature-latte-640.webp'

const CupScene = lazy(() => import('./CupScene'))

/** Weak phones and data-saver mode get a photo instead of WebGL. */
function canRun3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 3) return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function HeroCup() {
  const [mode, setMode] = useState<'wait' | '3d' | 'photo'>('wait')

  useEffect(() => {
    // Let the page paint first, then load the 3D chunk.
    const id = window.setTimeout(() => setMode(canRun3D() ? '3d' : 'photo'), 250)
    return () => window.clearTimeout(id)
  }, [])

  const photo = (
    <img src={latte} alt="A latte with a poured heart" className="h-full w-full rounded-[var(--radius-panel)] object-cover" />
  )

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-panel)] bg-mist md:aspect-[4/5]">
      {mode === '3d' ? (
        <Suspense fallback={null}>
          <CupScene />
        </Suspense>
      ) : mode === 'photo' ? (
        photo
      ) : null}
      {mode === '3d' && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-ink-soft">
          Drag to turn the cup
        </p>
      )}
    </div>
  )
}
