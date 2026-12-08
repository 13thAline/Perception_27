import { asset } from './asset'
import Warp from './Warp'

/* The body never moves. Only the cloak, which shares its canvas size, is bent.
   The intro darkens and lightens them, but never moves them. */
export default function Samurai() {
  return (
    <div className="layer samurai">
      <img src={asset('samurai/body.webp')} alt="" className="body" />
      <Warp src={asset('samurai/cloak.webp')} kind="cloak" className="cloak" />
      {/* wisps of mist that hide him at the start of the intro; invisible otherwise.
          Far wider than he is, so no edge of a wisp sits on him. */}
      <span className="mist">
        <img src={asset('environment/clouds-01.webp')} alt="" className="wisp w1" />
        <img src={asset('environment/clouds-01.webp')} alt="" className="wisp w2" />
        <img src={asset('environment/clouds-02.webp')} alt="" className="wisp w3" />
      </span>
    </div>
  )
}
