import { useRef } from 'react'
import { createDrift } from '../animations/cloudAnimation'
import { useWind } from '../hooks/useWind'
import { asset } from './asset'

type Props = { file: string; className: string; opacity: number; speed: number; start: number }

export default function Clouds({ file, className, opacity, speed, start }: Props) {
  const a = useRef<HTMLImageElement>(null)
  const b = useRef<HTMLImageElement>(null)
  const drift = useRef<ReturnType<typeof createDrift> | null>(null)

  useWind((dt) => {
    drift.current ??= createDrift([a.current!, b.current!], opacity, speed, start)
    drift.current(dt)
  })

  const src = asset(`environment/${file}`)
  return (
    <>
      <img ref={a} src={src} alt="" className={`layer ${className}`} />
      <img ref={b} src={src} alt="" className={`layer ${className}`} style={{ opacity: 0 }} />
    </>
  )
}
