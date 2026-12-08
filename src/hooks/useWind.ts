import { useEffect, useRef } from 'react'
import { wind } from '../animations/windController'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Run a callback on every wind tick. Does nothing for reduced-motion visitors. */
export function useWind(fn: (dt: number, time: number) => void) {
  const latest = useRef(fn)
  latest.current = fn
  useEffect(() => {
    if (reducedMotion()) return
    return wind.subscribe((dt, time) => latest.current(dt, time))
  }, [])
}
