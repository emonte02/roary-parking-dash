import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { east, west } from './plan.js'

// One small, original atlas for the dark green sashes, the silver curtain
// wall and the two identification panels. Coordinates are canvas pixels.
const plain = [992, 480, 8, 8]
const ribbon = [4, 260, 228, 240]
const single = [248, 260, 134, 240]
const names = [
  [400, 268, 592, 78],
  [400, 365, 592, 78],
]
let finish
function material() {
  if (finish) return finish
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const g = canvas.getContext('2d')
  const paint = (color, ...r) => {
    g.fillStyle = color
    g.fillRect(...r)
  }
  paint('#ffffff', 0, 0, 1024, 512)
  function pane(x, y, w, h, shade) {
    paint('#c2c9bf', x, y, w, h)
    const gradient = g.createLinearGradient(x, y, x, y + h)
    gradient.addColorStop(0, '#1d3942')
    gradient.addColorStop(0.28, '#477687')
    gradient.addColorStop(0.71, '#296269')
    gradient.addColorStop(1, '#163f42')
    paint(gradient, x + 4, y + 4, w - 8, h - 8)
    if (shade) paint('#879f9d', x + 5, y + 5, w - 10, h * shade)
    paint('#14282f', x + 4, y + 4, w - 8, 4)
    paint('#aec2bf', x, y + h * 0.72, w, 3)
    paint('#29535c', x + 4, y + h * 0.72 + 3, w - 8, 2)
  }
  for (let i = 0; i < 4; i++) {
    const x = i * 256
    paint('#c6b699', x + 117, 0, 22, 240)
    paint('#fff2d9', x + 120, 0, 16, 240)
    pane(x + 3, 4, 114, 232, [0, 0.46, 0, 0.13][i])
    pane(x + 139, 4, 114, 232, [0.23, 0, 0, 0.7][i])
  }
  for (let i = 0; i < 3; i++) pane(4 + i * 76, 260, 76, 240, 0)
  pane(...single, 0)
  for (const [i, [x, y, w, h]] of names.entries()) {
    paint('#192c41', x, y, w, h)
    g.font = 'bold 56px Arial'
    g.fillStyle = '#fdfcee'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillText(i ? 'PARKVIEW EAST' : 'PARKVIEW WEST', x + w / 2, y + h * 0.54, w - 36)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  finish = new MeshLambertMaterial({ map, vertexColors: true })
  return finish
}

const warm = 0xfff2dc,
  reveal = 0xb39c80,
  seam = 0xc4b399,
  silver = 0xd4dbd8
const glassTone = [0xeff9f7, 0xcadce0, 0xffffff, 0xe1edeb]
const half = Math.PI / 2

export function elevations(root) {
  const xyz = [],
    tints = [],
    uv = [],
    indices = [],
    tint = new Color()
  function quad(color, a, b, c, d, [x, y, w, h] = plain) {
    const i = xyz.length / 3
    xyz.push(...a, ...b, ...c, ...d)
    tint.setHex(color)
    for (let j = 0; j < 4; j++) tints.push(tint.r, tint.g, tint.b)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    const l = (x + 1) / 1024,
      r = (x + w - 1) / 1024,
      t = 1 - (y + 1) / 512,
      s = 1 - (y + h - 1) / 512
    uv.push(l, s, r, s, r, t, l, t)
  }
  function plane(x, z, yaw) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const at = (u, y, d) => [x + c * u + s * d, y, z - s * u + c * d]
    function wall(color, l, r, b, t, d, tile) {
      quad(color, at(l, b, d), at(r, b, d), at(r, t, d), at(l, t, d), tile)
    }
    // Sides and horizontal returns meet the recessed pane. The bottom
    // ledge faces up and the head faces down.
    function returns(l, r, b, t, front, back) {
      quad(reveal, at(l, b, front), at(l, b, back), at(l, t, back), at(l, t, front))
      quad(reveal, at(r, b, back), at(r, b, front), at(r, t, front), at(r, t, back))
      quad(0x8c765b, at(l, t, back), at(r, t, back), at(r, t, front), at(l, t, front))
      quad(warm, at(l, b, front), at(r, b, front), at(r, b, back), at(l, b, back))
    }
    return { wall, returns }
  }
  function curtain(x, z, yaw, w, low, high, n, sign) {
    const { wall } = plane(x, z, yaw)
    for (let i = 0; i < n; i++) {
      wall(glassTone[i % 4], w * (i / n - 0.5), w * ((i + 1) / n - 0.5), low, high, 0.03, single)
    }
    if (sign !== undefined) wall(0xffffff, -1.74, 1.74, 2.72, 3.16, 0.251, names[sign])
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new Float32BufferAttribute(tints, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const skin = new Mesh(geo, material())
    skin.userData.staticPanels = true
    skin.receiveShadow = true
    root.add(skin)
  }

  // Each string reads left to right as seen from outside. Pairs alternate
  // with continuous glass risers. The court side starts above the deck.
  function bays([x, z], [u, v], pattern, first = 0, paint = warm) {
    const { wall, returns } = plane(x, z, Math.atan2(z - v, u - x))
    const length = Math.hypot(u - x, v - z),
      pitch = length / pattern.length
    const floor = 4.84,
      step = 3.18,
      front = 0.155
    for (let i = 0; i < pattern.length; i++) {
      const kind = pattern[i],
        start = i * pitch,
        end = start + pitch
      const tall = kind === '|',
        small = kind === 'i'
      const width = small ? 1.24 : Math.min(tall ? 3.22 : 2.64, pitch - 0.32)
      const l = start + (pitch - width) / 2,
        r = l + width
      const bottom = floor + first * step,
        top = floor + 5 * step
      wall(paint, start, l, bottom, top, front)
      wall(paint, r, end, bottom, top, front)
      for (let row = first; row < 5; row++) {
        const base = floor + row * step
        const low = base + (tall ? 0 : 0.76),
          high = base + (tall ? step : 2.39)
        const variant = (row * 3 + i + Math.round(z)) % 4
        const tile = tall ? ribbon : small ? single : [variant * 256 + 3, 4, 250, 232]
        wall(glassTone[variant], l, r, low, high, 0.024, tile)
        if (tall) continue
        wall(paint, l, r, base, low, front)
        wall(paint, l, r, high, base + step, front)
        returns(l, r, low, high, front, 0.024)
      }
      if (tall) returns(l, r, bottom, top, front, 0.024)
      wall(seam, start, start + 0.023, bottom, top, front + 0.006)
    }
    for (let j = first; j <= 5; j++) {
      const y = floor + j * step
      wall(seam, 0, length, y, y + 0.046, front + 0.012)
      wall(0xfffcf4, 0, length, y + 0.046, y + 0.087, front + 0.012)
    }
    wall(paint, 0, length, 20.74, 21.22, front)
  }

  function vertical(x, z, yaw, w, low, high, cols, rows, depth = 0.045) {
    const { wall, returns } = plane(x, z, yaw)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const y = low + ((high - low) * j) / rows
        wall(
          glassTone[(i + j) % 4],
          w * (i / cols - 0.5),
          w * ((i + 1) / cols - 0.5),
          y,
          y + (high - low) / rows,
          depth,
          single,
        )
      }
    returns(-w / 2, w / 2, low, high, depth + 0.18, depth)
    for (const u of [-w / 2, w / 2]) wall(silver, u - 0.075, u + 0.075, low, high, depth + 0.18)
  }

  function upper() {
    bays(west.at(-7.2, 1.7), west.at(-7.2, 64.8), 'p|pp|pp|pp|p')
    bays(west.at(7.2, 59.2), west.at(7.2, 4.6), 'pp|pp|pp|pp')
    bays(east.at(-7.2, 4.1), east.at(-7.2, 54), 'p|pp|pp|pp')
    bays(east.at(7.2, 48.2), east.at(7.2, 1.4), 'pp|pp|pp|p')
    bays([765.6, 792.8], [765.6, 823.2], 'pp|pp|p')
    bays([780.2, 823.6], [780.2, 786.6], 'p|pp|ppp')
    bays([801.9, 794.4], [801.9, 823.6], 'pp|pp|')
    bays([816.6, 824.1], [816.6, 786.2], 'pp|pp|pp', 1)
    bays([801.9, 845.6], [801.9, 869.6], 'pp|pp')
    bays([816.6, 854.9], [816.6, 830.2], 'p|pp|p')
    bays([817.6, 870.6], [864.5, 870.6], 'p|pp|pp|p')
    bays([863.4, 856.1], [818.1, 856.1], 'p|pp|pp|p')
    bays([766, 844], [779.6, 844], 'iiii', 3)
    bays([765.6, 830], [765.6, 842.6], 'pii', 3)
    for (const [arm, side] of [
      [west, -1],
      [east, 1],
    ]) {
      const [x, z] = arm.at(side * 2.8, 0)
      vertical(x, z, arm.a + Math.PI, 3.35, 5.2, 20.48, 3, 5)
      const [u, v] = arm.at(-side * 4.45, side < 0 ? 3.1 : 2.8)
      vertical(u, v, arm.a + Math.PI, 1.48, 5.15, 19.52, 1, 5)
    }
    for (const x of [765.6, 780.2, 801.9, 816.6]) {
      const yaw = x === 765.6 || x === 801.9 ? -half : half
      vertical(x, 827.21, yaw, 3.19, 4.75, 23.18, 3, 6)
    }
    vertical(780.2, 837.2, half, 12.35, 7.64, 19.85, 7, 4)
    vertical(801.9, 837.45, -half, 13.8, 7.64, 19.85, 8, 4)
    vertical(865.9, 862.45, half, 3.82, 5.1, 20.27, 3, 5)
    vertical(810.1, 870.6, 0, 8.6, 4.92, 20.61, 5, 5)
    // Projecting rectangular glazing frame on the stadium elevation.
    vertical(810.1, 870.6, 0, 8.88, 7.97, 17.67, 5, 3, 0.64)
    vertical(773, 844, 0, 12, 7.25, 14.25, 6, 2)
  }
  return { upper, curtain, install }
}
