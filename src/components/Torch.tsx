import { useRef } from 'react'
import { flicker } from '../animations/torchAnimation'
import { useWind } from '../hooks/useWind'
import { asset } from './asset'

export default function Torch({ className, x, seed }: { className: string; x: number; seed: number }) {
  const glow = useRef<HTMLSpanElement>(null)
  const flame = useRef<HTMLSpanElement>(null)
  useWind((_, time) => flicker(glow.current!, flame.current!, x, time, seed))

  return (
    <div className={`layer torch ${className}`}>
      <span className="light">
        <span ref={glow} className="glow" />
        <span ref={flame} className="flame" />
      </span>
      <img src={asset('lighting/lantern.webp')} alt="" />
    </div>
  )
}
