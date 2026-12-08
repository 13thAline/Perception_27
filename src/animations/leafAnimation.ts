import { wind } from './windController'

type Leaf = { x: number; y: number; z: number; size: number; img: number; angle: number; spin: number; flip: number; seed: number }
type Ember = { x: number; y: number; life: number; age: number; seed: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function createLeaves(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const ctx = canvas.getContext('2d')!
  let W = 0, H = 0
  let leaves: Leaf[] = []
  let embers: Ember[] = []
  let fires: { x: number; y: number }[] = []

  // far leaves are darker copies, drawn once instead of filtering every frame
  const dim = images.map((img) => {
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const g = c.getContext('2d')!
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = 'rgba(23,20,19,0.5)'
    g.fillRect(0, 0, c.width, c.height)
    return c
  })

  /* anywhere: already on screen. edge: just outside the top or right edge.
     queued: further out at staggered distances, so they drift in over a few seconds. */
  const spawn = (where: 'anywhere' | 'edge' | 'queued'): Leaf => {
    const z = rand(0.45, 1.35)
    const fromTop = Math.random() < 0.55
    const queue = where === 'queued' ? Math.random() : 0
    return {
      x: where === 'anywhere' ? rand(0, W) : fromTop ? rand(W * 0.1, W * 1.25) : W + 40 + queue * W * 0.5,
      y: where === 'anywhere' ? rand(0, H) : fromTop ? -40 - queue * H * 0.6 : rand(-40, H * 0.7),
      z,
      size: rand(15, 26) * z,
      img: Math.floor(Math.random() * images.length),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.9, 0.9),
      flip: rand(0, Math.PI * 2),
      seed: rand(0, 100),
    }
  }

  const fill = (where: 'anywhere' | 'queued') => {
    const count = W < 600 ? 11 : W < 1100 ? 18 : 30
    leaves = Array.from({ length: count }, () => spawn(where))
  }

  return {
    resize(width: number, height: number) {
      W = width
      H = height
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fill('anywhere')
      embers = []
    },
    fill,
    setFires(points: { x: number; y: number }[]) {
      fires = points
    },
    frame(dt: number, time: number) {
      ctx.clearRect(0, 0, W, H)
      const unit = Math.max(W, 900) / 1600

      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i]
        const s = wind.at(l.x / W)
        l.x -= (22 + 260 * s) * l.z * unit * dt
        l.y += (30 + 22 * l.z + Math.sin(time * 1.7 + l.seed) * 34 - 28 * s * s) * dt
        l.angle += l.spin * (0.6 + 2 * s) * dt
        l.flip += (1.2 + 3.4 * s) * dt
        if (l.x < -60 || l.y > H + 60) { leaves[i] = spawn('edge'); continue }

        const img = l.z < 0.75 ? dim[l.img] : images[l.img]
        const ratio = images[l.img].naturalHeight / images[l.img].naturalWidth
        ctx.save()
        ctx.translate(l.x, l.y)
        ctx.rotate(l.angle)
        ctx.scale(0.25 + 0.75 * Math.abs(Math.cos(l.flip)), 1)
        ctx.globalAlpha = Math.min(1, 0.45 + l.z * 0.5)
        ctx.drawImage(img, -l.size / 2, (-l.size * ratio) / 2, l.size, l.size * ratio)
        ctx.restore()
      }

      for (const f of fires) {
        if (Math.random() < dt * (0.8 + 3 * wind.at(f.x / W))) {
          embers.push({ x: f.x + rand(-5, 5), y: f.y, age: 0, life: rand(1.2, 2.6), seed: rand(0, 10) })
        }
      }
      embers = embers.filter((e) => (e.age += dt) < e.life)
      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        e.x -= (6 + 80 * wind.at(e.x / W)) * dt + Math.sin(time * 4 + e.seed) * 0.25
        e.y -= (26 - 6 * e.age) * dt
        ctx.globalAlpha = 1 - e.age / e.life
        ctx.fillStyle = '#ffa24a'
        ctx.fillRect(e.x, e.y, 1.8, 1.8)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
    },
  }
}
