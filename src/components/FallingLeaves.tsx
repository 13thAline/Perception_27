import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { createLeaves } from '../animations/leafAnimation'
import { useWind } from '../hooks/useWind'
import { asset } from './asset'

export type LeafControl = { scatter(): void }

/** `enter`: leaves start queued off-screen and drift in (the intro). Otherwise they start scattered. */
export default function FallingLeaves({ enter = false, ref }: { enter?: boolean; ref?: Ref<LeafControl> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const system = useRef<ReturnType<typeof createLeaves> | null>(null)
  const queued = useRef(enter)

  useImperativeHandle(ref, () => ({
    scatter() {
      queued.current = false
      system.current?.fill('anywhere')
    },
  }), [])

  useEffect(() => {
    let alive = true
    const fit = () => {
      const s = system.current
      if (!s) return
      s.resize(window.innerWidth, canvas.current!.offsetHeight)
      s.setFires(
        [...document.querySelectorAll<HTMLElement>('.torch .flame')]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0)
          .map((r) => ({ x: r.left + r.width / 2, y: r.top })),
      )
    }
    const images = [1, 2, 3, 4].map((n) => {
      const img = new Image()
      img.src = asset(`particles/leaf-0${n}.webp`)
      return img
    })
    Promise.all(images.map((i) => i.decode())).then(() => {
      if (!alive) return
      system.current = createLeaves(canvas.current!, images)
      fit()
      if (queued.current) system.current.fill('queued')
    }).catch(() => {})
    window.addEventListener('resize', fit)
    return () => { alive = false; system.current = null; window.removeEventListener('resize', fit) }
  }, [])

  useWind((dt, time) => system.current?.frame(dt, time))

  return <canvas ref={canvas} className="layer leaves" />
}
