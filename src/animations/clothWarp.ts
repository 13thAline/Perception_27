/* Draws an image on a WebGL mesh and bends the mesh with the wind.
   The part of the mesh that is "attached" has weight 0, so it never moves. */

export type WarpKind = 'cloak' | 'grass' | 'branch'

/** Extra canvas around the image so bent pixels are not clipped. */
export const BLEED = 0.08

const motion: Record<WarpKind, string> = {
  // collar and shoulders stay put; loose ends on the left and the hem move
  cloak: `
    float free = pow(smoothstep(0.60, 0.02, p.x), 1.25);
    float hem = smoothstep(0.52, 0.82, p.y) * smoothstep(0.78, 0.55, p.x) * 0.22;
    float w = max(free, hem);
    float wave = sin(p.x * 13.0 + uPhase + p.y * 5.0);
    float flick = sin(p.x * 29.0 + uPhase * 1.7 - p.y * 17.0);
    d.y = w * (wave * (0.009 + 0.014 * s) + flick * free * 0.006 * (0.4 + s) - 0.030 * s * free);
    d.x = w * (-0.022 * s + sin(p.y * 11.0 + uPhase * 1.2) * 0.006);`,
  // rooted at the bottom edge
  grass: `
    float w = pow(1.0 - p.y, 1.7);
    float sway = sin(p.x * 21.0 + uPhase + sin(p.x * 57.0) * 1.5);
    d.x = w * (-0.055 * s + sway * (0.008 + 0.012 * s));
    d.y = w * (0.060 * s * s + abs(sway) * 0.006);`,
  // held at the top-left corner
  branch: `
    float w = pow(clamp(p.x * 0.8 + p.y * 0.7 - 0.1, 0.0, 1.0), 1.4);
    float sway = sin(uPhase * 0.55 + p.x * 3.0);
    float flutter = sin(uPhase * 1.9 + p.x * 41.0 + p.y * 33.0);
    d.x = w * (-0.020 * s + sway * 0.007 + flutter * 0.0030 * (0.4 + s));
    d.y = w * (sway * (0.008 + 0.012 * s) + flutter * 0.0035 * (0.4 + s));`,
}

const vertex = (kind: WarpKind) => `
  attribute vec2 p;
  uniform float uPhase;
  uniform vec3 uWind;
  varying vec2 uv;
  void main() {
    float s = p.x < 0.5 ? mix(uWind.x, uWind.y, p.x * 2.0) : mix(uWind.y, uWind.z, p.x * 2.0 - 1.0);
    vec2 d = vec2(0.0);
    ${motion[kind]}
    uv = p;
    vec2 q = (p + d + ${BLEED.toFixed(3)}) / ${(1 + BLEED * 2).toFixed(3)};
    gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
  }`

const fragment = `
  precision mediump float;
  uniform sampler2D tex;
  varying vec2 uv;
  void main() { gl_FragColor = texture2D(tex, uv); }`

const COLS = 48
const ROWS = 36

export function createWarp(canvas: HTMLCanvasElement, image: HTMLImageElement, kind: WarpKind) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true })
  if (!gl) return null

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex(kind)))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const points: number[] = []
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const [a, b, c, d] = [x / COLS, (x + 1) / COLS, y / ROWS, (y + 1) / ROWS]
      points.push(a, c, b, c, a, d, a, d, b, c, b, d)
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, k, v)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const uPhase = gl.getUniformLocation(program, 'uPhase')
  const uWind = gl.getUniformLocation(program, 'uWind')
  const scratch = document.createElement('canvas')

  return {
    /** Match the canvas to the on-screen size; pre-scales the texture to avoid shimmer. */
    resize(width: number, height: number) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * (1 + BLEED * 2) * dpr)
      canvas.height = Math.round(height * (1 + BLEED * 2) * dpr)
      scratch.width = Math.min(Math.round(width * dpr), image.naturalWidth)
      scratch.height = Math.min(Math.round(height * dpr), image.naturalHeight)
      const ctx = scratch.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(image, 0, 0, scratch.width, scratch.height)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(phase: number, left: number, mid: number, right: number) {
      gl.uniform1f(uPhase, phase)
      gl.uniform3f(uWind, left, mid, right)
      gl.drawArrays(gl.TRIANGLES, 0, points.length / 2)
    },
  }
}
