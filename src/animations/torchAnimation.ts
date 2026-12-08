import { wind } from './windController'

/* Flicker plus a lean to the left when the wind picks up. */
export function flicker(glow: HTMLElement, flame: HTMLElement, x: number, time: number, seed: number) {
  const t = time + seed
  const n = Math.sin(t * 11.3) * 0.5 + Math.sin(t * 17.9 + 2) * 0.3 + Math.sin(t * 4.7 + 1) * 0.2
  const s = wind.at(x)
  glow.style.opacity = String(0.82 + n * 0.14 - s * 0.08)
  glow.style.transform = `scale(${1 + n * 0.035})`
  flame.style.transform = `skewX(${s * 20 + n * 5}deg) scaleY(${1 + n * 0.12})`
}
