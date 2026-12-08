import { useEffect, useRef } from 'react'
import { createWarp, type WarpKind } from '../animations/clothWarp'
import { wind } from '../animations/windController'
import { reducedMotion, useWind } from '../hooks/useWind'

/** An image that bends in the wind. Falls back to the still image without WebGL. */
export default function Warp({ src, kind, className = '' }: { src: string; kind: WarpKind; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const still = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const state = useRef({ warp: null as ReturnType<typeof createWarp>, phase: Math.random() * 20, x: 0, w: 0 })

  useEffect(() => {
    const el = box.current!, img = still.current!, cv = canvas.current!
    if (reducedMotion()) return
    let observer: ResizeObserver | undefined
    let alive = true
    const fit = () => {
      const s = state.current
      const rect = el.getBoundingClientRect()
      if (!s.warp || !rect.width) return
      s.x = rect.left / window.innerWidth
      s.w = rect.width / window.innerWidth
      s.warp.resize(el.offsetWidth, el.offsetHeight)
      s.warp.draw(s.phase, wind.at(s.x), wind.at(s.x + s.w / 2), wind.at(s.x + s.w))
      img.style.visibility = 'hidden'
    }
    const lost = () => { state.current.warp = null; img.style.visibility = '' }
    cv.addEventListener('webglcontextlost', lost)
    img.decode().then(() => {
      if (!alive) return
      state.current.warp = createWarp(cv, img, kind)
      observer = new ResizeObserver(fit)
      observer.observe(el)
      window.addEventListener('resize', fit)
    }).catch(() => {})
    return () => {
      alive = false
      observer?.disconnect()
      window.removeEventListener('resize', fit)
      cv.removeEventListener('webglcontextlost', lost)
    }
  }, [kind])

  useWind((dt) => {
    const s = state.current
    if (!s.warp) return
    const mid = wind.at(s.x + s.w / 2)
    s.phase += dt * (kind === 'cloak' ? 2.6 + 4.2 * mid : 1.5 + 2.2 * mid)
    s.warp.draw(s.phase, wind.at(s.x), mid, wind.at(s.x + s.w))
  })

  return (
    <div ref={box} className={`warp ${className}`}>
      <img ref={still} src={src} alt="" />
      <canvas ref={canvas} />
    </div>
  )
}
