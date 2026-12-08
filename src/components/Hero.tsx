import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { playIntro } from '../animations/heroAnimation'
import { startWind, wind } from '../animations/windController'
import { reducedMotion, useWind } from '../hooks/useWind'
import Clouds from './Clouds'
import FallingLeaves, { type LeafControl } from './FallingLeaves'
import Warp from './Warp'
import Samurai from './Samurai'
import Torch from './Torch'
import { asset } from './asset'

gsap.registerPlugin(useGSAP)

const img = (src: string, className: string) => (
  <img src={asset(src)} alt="" className={`layer ${className}`} />
)

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const halo = useRef<HTMLSpanElement>(null)
  const skipButton = useRef<HTMLButtonElement>(null)
  const leaves = useRef<LeafControl>(null)
  // reduced-motion visitors get the final frame at once
  const [intro] = useState(() => !reducedMotion())

  useGSAP(() => {
    if (!intro) return
    return playIntro(root.current!, {
      skipButton: skipButton.current!,
      scatterLeaves: () => leaves.current?.scatter(),
    })
  }, { scope: root })

  useEffect(() => (reducedMotion() ? undefined : startWind()), [])
  // moonlight breathes as clouds pass
  useWind((_, time) => {
    halo.current!.style.opacity = String(0.82 + 0.18 * Math.sin(time * 0.21) * Math.sin(time * 0.077 + 1) - 0.1 * wind.at(0.7))
  })

  return (
    <main ref={root} className="hero">
      <div className="scene" aria-hidden="true">
        {img('background/sky.webp', 'sky')}
        <div className="stage">
          {/* .land and .near only group layers for the intro; they fill the stage */}
          <div className="layer group land">
            <span ref={halo} className="layer halo" />
            {img('background/moon.webp', 'moon')}
            <Clouds file="clouds-01.webp" className="cloud-a" opacity={0.7} speed={0.007} start={0.25} />
            {img('background/mountains.webp', 'mountains')}
            <Clouds file="clouds-02.webp" className="cloud-b" opacity={0.34} speed={0.012} start={0.1} />
          </div>
          <div className="layer group near">
            <span className="layer fog fog-far" />
            {img('environment/pagoda-hill.webp', 'pagoda')}
            {img('environment/torii.webp', 'torii')}
            <span className="layer fog fog-near" />
          </div>
          {/* rock and samurai scale as one group, so his feet stay on the surface */}
          <div className="layer perch">
            {img('environment/ridge.webp', 'ridge')}
            <Samurai />
          </div>
        </div>
        <span className="layer shade" />
        <Warp src={asset('environment/grass.webp')} kind="grass" className="layer grass grass-left" />
        <Torch className="torch-left" x={0.05} seed={0} />
        <Torch className="torch-right" x={0.93} seed={7.3} />
        <Warp src={asset('environment/grass.webp')} kind="grass" className="layer grass grass-right" />
        <Warp src={asset('environment/maple-branch.webp')} kind="branch" className="layer branch" />
        <FallingLeaves ref={leaves} enter={intro} />
      </div>

      <section className="copy">
        <p className="headline">The future <span>awaits.</span></p>
        {/* letters are split so the intro can bring them into focus one by one */}
        <h1 className="wordmark" aria-label="Perception">
          {[...'Perception'].map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}
        </h1>
        <p className="subtitle">Annual Technology Festival · 2027</p>
        <p className="tagline">Ancient spirit. Future technology.</p>
        <p className="soon">Coming soon</p>
        <p className="place">OUTR · Bhubaneswar</p>
      </section>

      {intro && <button ref={skipButton} type="button" className="skip">Skip intro</button>}
    </main>
  )
}
