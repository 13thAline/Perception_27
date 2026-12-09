import gsap from 'gsap'
import { wind } from './windController'

/* The opening sequence, about 7 s, once per page load.

   Every reveal is a from-tween, so the scene's CSS stays the final frame. When the
   intro ends (or is skipped) the timeline is reverted, which removes its inline
   styles and leaves exactly that CSS. The wind keeps running throughout, held near
   calm until the intro raises it. */

const CALM = 0.12
const WIND_AT = 2.6 // the wind rises and the first gust starts at the right edge
const GUST_HITS = WIND_AT + 0.6 // ...and reaches the samurai, part way up its rise
const LEAVES_IN = 3.6 // skipped before this, the leaves are scattered instead of queued
const LOAD_LIMIT = 3000 // never hold the dark screen longer than this while loading

type Options = {
  skipButton: HTMLElement
  /** Called when the intro is skipped before the leaves have drifted in. */
  scatterLeaves: () => void
}

const sceneReady = (root: HTMLElement) =>
  Promise.race([
    Promise.allSettled([
      ...[...root.querySelectorAll('img')].map((img) => img.decode()),
      document.fonts.ready,
    ]),
    new Promise((done) => setTimeout(done, LOAD_LIMIT)),
  ])

export function playIntro(root: HTMLElement, { skipButton, scatterLeaves }: Options) {
  const q = gsap.utils.selector(root)
  let done = false

  const finish = (skipped: boolean) => {
    if (done) return
    done = true
    removeListeners()
    if (skipped && tl.time() < LEAVES_IN) scatterLeaves()
    tl.revert()
    wind.gain = 1
    wind.resumeGusts()
    skipButton.classList.add('is-gone')
  }

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' }, onComplete: () => finish(false) })
  const fade = (selector: string, at: number, duration: number, stagger = 0) =>
    tl.from(q(selector), { opacity: 0, duration, stagger }, at)

  wind.holdGusts()
  wind.gain = CALM

  // 1. dark, then moon and mountains, with a slow camera push toward the samurai
  //    (the foreground grass and branch are outside .stage, so they don't zoom: depth).
  //    Zooming from near the moon's height keeps it in frame on ultra-wide screens.
  fade('.sky', 0.4, 1.6)
  fade('.land', 0.4, 2)
  tl.from(q('.stage'), { scale: 1.09, transformOrigin: '68% 25%', duration: 5.4, ease: 'power2.out' }, 0.4)
  fade('.near', 0.9, 1.6)
  fade('.torch', 1.2, 1.4)
  // 2. the samurai, first as a black silhouette half hidden in mist
  fade('.perch', 1.2, 1.2)
  // 3. the first, strongest gust tears the mist away right to left; moonlight catches him
  tl.call(() => wind.gust(0.95), undefined, WIND_AT)
  tl.to(wind, { gain: 1, duration: 1.2 }, WIND_AT)
  //    (fromTo renders its start state immediately, so he is dark and veiled until then).
  //    Each wisp is torn off at its own speed, nearest first.
  tl.fromTo(q('.mist'), { opacity: 0.8 }, { opacity: 0, duration: 1.7, ease: 'power1.in' }, GUST_HITS)
  tl.to(q('.wisp'), { xPercent: (i: number) => [-30, -22, -45][i], duration: 1.8, ease: 'power2.in', stagger: 0.12 }, GUST_HITS)
  //    The body keeps its moonlit rim (same drop-shadow as the CSS), so the silhouette is outlined.
  const lit = { duration: 1.3, ease: 'power2.inOut' }
  const rim = 'drop-shadow(0px 0px 8px rgba(213, 197, 162, 0.28))'
  tl.fromTo(q('.samurai .body'), { filter: `brightness(0.05) ${rim}` }, { filter: `brightness(1) ${rim}`, ...lit }, GUST_HITS + 0.3)
  tl.fromTo(q('.samurai .cloak'), { filter: 'brightness(0.05)' }, { filter: 'brightness(1)', ...lit }, GUST_HITS + 0.3)
  fade('.torch .light', GUST_HITS, 0.6, 0.25)
  fade('.grass, .branch', WIND_AT, 1.4, 0.15)
  fade('.leaves', WIND_AT, 1.2)
  // 4. headline, wiped in left to right (vertical inset leaves room for the text shadow)
  tl.fromTo(q('.headline'),
    { clipPath: 'inset(-50% 100% -50% 0%)', opacity: 0 },
    { clipPath: 'inset(-50% -5% -50% 0%)', opacity: 1, duration: 1.1, ease: 'power2.out' }, 4.1)
  // 5. logo comes into focus while a soft-edged wipe uncovers it left to right
  tl.fromTo(q('.wordmark'),
    { clipPath: 'inset(-40% 100% -40% 0%)', opacity: 0, filter: 'blur(12px)' },
    { clipPath: 'inset(-40% -5% -40% 0%)', opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power2.inOut' }, 4.6)
  fade('.subtitle', 5.3, 0.9)
  fade('.tagline', 5.55, 0.9)
  fade('.soon', 5.8, 0.9)
  fade('.place', 6.0, 0.9)

  const skip = () => finish(true)
  const onKey = (e: KeyboardEvent) => {
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) skip()
  }
  window.addEventListener('pointerdown', skip)
  window.addEventListener('keydown', onKey)
  skipButton.addEventListener('click', skip)
  function removeListeners() {
    window.removeEventListener('pointerdown', skip)
    window.removeEventListener('keydown', onKey)
    skipButton.removeEventListener('click', skip)
  }

  if (import.meta.env.DEV) Object.assign(window, { __intro: tl })
  sceneReady(root).then(() => { if (!done) tl.play() })

  return () => {
    done = true
    removeListeners()
    wind.gain = 1
    wind.resumeGusts()
  }
}
