import { wind } from './windController'

/* Each layer is two copies, half a cycle apart, drifting left and cross-fading,
   so there is never a visible jump back to the start. */
export function createDrift(copies: HTMLElement[], opacity: number, speed: number, start: number) {
  let travelled = start
  return (dt: number) => {
    travelled = (travelled + dt * speed * (0.5 + 1.6 * wind.at(0.7))) % 1
    copies.forEach((el, i) => {
      const p = (travelled + i / copies.length) % 1
      el.style.transform = `translate3d(${(0.5 - p) * 70}%, 0, 0)`
      el.style.opacity = String(opacity * Math.sin(Math.PI * p) ** 2 * 1.25)
    })
    return travelled
  }
}
