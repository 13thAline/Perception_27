import gsap from 'gsap'

/* One wind for the whole scene. It blows right to left: a gust reaches x = 1
   (right edge) first and x = 0 about TRAVEL seconds later. */

const TRAVEL = 1.3
const ATTACK = 1.5
const rise = gsap.parseEase('sine.inOut')
const fall = gsap.parseEase('power2.out')
const rand = gsap.utils.random

type Gust = { start: number; peak: number; hold: number; release: number }
type Listener = (dt: number, time: number) => void

let time = 0
let gusts: Gust[] = []
let nextGust = 3
const listeners = new Set<Listener>()

const makeGust = (start: number): Gust => ({
  start, peak: rand(0.55, 0.9), hold: rand(0.4, 1.2), release: rand(2.6, 4),
})

function envelope(g: Gust, t: number) {
  const a = t - g.start
  if (a <= 0) return 0
  if (a < ATTACK) return g.peak * rise(a / ATTACK)
  if (a < ATTACK + g.hold) return g.peak
  const r = (a - ATTACK - g.hold) / g.release
  return r >= 1 ? 0 : g.peak * (1 - fall(r))
}

/* Incommensurate frequencies, so the breeze never visibly repeats. */
const breeze = (t: number) =>
  0.24 + 0.08 * Math.sin(t * 0.43) + 0.05 * Math.sin(t * 1.13 + 2) + 0.03 * Math.sin(t * 2.71 + 5)

export const wind = {
  /** Overall strength multiplier, 0..1. The intro raises it from near calm. */
  gain: 1,
  /** Wind strength (about 0.1 calm to 1.2 full gust) at horizontal position x in 0..1. */
  at(x: number) {
    const t = time - (1 - x) * TRAVEL
    let s = breeze(t)
    for (const g of gusts) s += envelope(g, t)
    return s * wind.gain
  },
  /** Start a gust now (optionally with a set peak); the next one follows 8-12 s later. */
  gust(peak?: number) {
    gusts.push({ ...makeGust(time), ...(peak && { peak }) })
    nextGust = time + rand(8, 12)
  },
  /** No gusts until gust() or resumeGusts() is called. */
  holdGusts() {
    nextGust = Infinity
  },
  resumeGusts() {
    if (nextGust === Infinity) nextGust = time + rand(2, 4)
  },
  subscribe(fn: Listener) {
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  },
  step(dt: number) {
    time += dt
    if (time >= nextGust) {
      gusts.push(makeGust(time))
      nextGust = time + rand(8, 12)
      gusts = gusts.filter((g) => time - g.start < 12)
    }
    listeners.forEach((fn) => fn(dt, time))
  },
}

const tick = (_: number, ms: number) => wind.step(Math.min(ms / 1000, 0.05))

export function startWind() {
  gsap.ticker.add(tick)
  return () => gsap.ticker.remove(tick)
}

/* Development only: lets a script advance time frame by frame to record previews. */
if (import.meta.env.DEV) {
  Object.assign(window, { __wind: wind, __stopWind: () => gsap.ticker.remove(tick) })
}
