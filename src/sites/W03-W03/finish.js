import { drawFiu } from '../../fiu.js'
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { at, yaw } from './plan.js'

// Original details for a single sheet shared by both roof levels, the
// shallow sash pockets, apron finishes and the two sizes of lettering.
export const sheet = [4, 4, 504, 88],
  stucco = [4, 102, 504, 106],
  shutter = [4, 220, 184, 141],
  sash = [198, 220, 103, 141],
  door = [311, 220, 82, 141],
  sign = [4, 374, 190, 128],
  pad = [206, 374, 301, 128],
  gussets = [404, 290, 104, 65],
  bed = [404, 220, 104, 38],
  plain = [448, 256, 8, 8]

let finish, shadows
function material() {
  const m = new MeshLambertMaterial({ vertexColors: true })
  if (typeof document === 'undefined') return m
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  function fill(color, ...rect) {
    ctx.fillStyle = color
    ctx.fillRect(...rect)
  }
  fill('#fff', 0, 0, 512, 512)
  fill('#e7ebed', 0, 0, 512, 96)
  for (let x = 2; x < 512; x += 12) {
    fill('#abb6bb', x, 0, 1.6, 96)
    fill('#fafbf8', x + 2, 0, 1.5, 96)
  }
  // Pale block faces, shaded under the eave and weathered near the grass.
  const wash = ctx.createLinearGradient(0, 102, 0, 208)
  for (const [t, c] of [
    [0, '#aba9a1'],
    [0.1, '#ebeae4'],
    [0.55, '#fffefb'],
    [1, '#d9c4a3'],
  ])
    wash.addColorStop(t, c)
  fill(wash, 0, 98, 512, 115)
  for (let y = 107; y < 209; y += 5.5) {
    fill('#6e593013', 0, y, 512, 0.7)
    for (let x = y % 11; x < 512; x += 11) fill('#5447220e', x, y, 0.7, 5)
  }
  fill('#303e43', ...shutter)
  for (let y = 224; y < 350; y += 6) {
    fill('#a3afad', 10, y, 172, 5)
    fill('#dae0d9', 10, y, 172, 1)
  }
  fill('#798384', 9, 353, 173, 5)
  fill('#424942', ...sash)
  for (let y = 225; y < 345; y += 32) {
    fill('#606f70', 204, y, 90, 26)
    fill('#798686', 204, y + 12, 90, 14)
    fill('#a6a99d', 203, y + 26, 92, 4)
  }
  fill('#434a46', ...door)
  fill('#a4aca8', 316, 225, 72, 132)
  fill('#405157', 324, 233, 55, 45)
  fill('#64757a', 324, 261, 55, 17)
  fill('#818a87', 317, 342, 70, 14)
  fill('#464d46', 378, 284, 6, 15)
  fill('#eee8d8', 368, 287, 14, 4)
  fill('#132e56', ...sign)
  fill('#ecbf53', 4, 374, 190, 30)
  ctx.textAlign = 'center'
  for (const [text, size, y, color] of [
    ['FIU', 27, 399, '#102543'],
    ['Key Control', 27, 445, 'white'],
    ['W03', 24, 481, '#f3ce70'],
  ]) {
    ctx.font = 'bold ' + size + 'px sans-serif'
    ctx.fillStyle = color
    if (text === 'FIU') drawFiu(ctx, 99, 389, 62, 25)
    else ctx.fillText(text, 99, y, 177)
  }
  fill('#eeede7', 200, 368, 312, 144)
  for (let x = 206; x < 507; x += 50) fill('#a5a39b', x, 370, 1, 134)
  for (let y = 374; y <= 502; y += 64) fill('#b5b4aa', 202, y, 307, 0.8)
  // Low foliage at the foot of the north wall, under the palm crowns.
  fill('#384323', ...bed)
  for (let i = 0; i < 195; i++) {
    const x = 405 + ((i * 47) % 101)
    const y = 220 + ((i * 19) % 37)
    ctx.fillStyle = ['#687626', '#475721', '#869538', '#95a742'][i % 4]
    ctx.beginPath()
    ctx.ellipse(x, y, 1.2, 3.4, Math.cos(i), 0, 2 * Math.PI)
    ctx.fill()
  }
  // Thin diagonal knees share the web between the two rows of uprights.
  ctx.clearRect(400, 280, 112, 82)
  fill('#b9c3bd', 400, 286, 112, 24)
  ctx.fillStyle = '#8a9893'
  for (const [x, offset] of [
    [442, -10],
    [486, 10],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x, 308)
    ctx.lineTo(x, 355)
    ctx.lineTo(x + offset, 308)
    ctx.fill()
  }
  m.map = new CanvasTexture(canvas)
  m.map.colorSpace = SRGBColorSpace
  m.map.anisotropy = 4
  return m
}

export function panels(root, cast = false) {
  const positions = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  const barriers = []
  function face(color, a, b, c, d, [u, v, w, h] = plain, flip = false) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const [j, p] of [a, b, c, d].entries()) {
      if (!p) break
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
      uv.push((u + (j === 1 || j === 2 ? w : 0)) / 512, 1 - (v + (j < 2 ? h : 0)) / 512)
    }
    if (flip) {
      indices.push(i, i + 2, i + 1)
      if (d) indices.push(i, i + 3, i + 2)
    } else {
      indices.push(i, i + 1, i + 2)
      if (d) indices.push(i, i + 2, i + 3)
    }
  }
  function barrier(x, z, u, v, bottom, top) {
    barriers.push([
      ...at((x + u) / 2, (z + v) / 2),
      Math.hypot(u - x, v - z),
      yaw + Math.atan2(z - v, u - x),
      bottom,
      top,
    ])
  }
  // The walk index uses the same 72 mm web depth as the four faces.
  // No top or bottom cap is exposed between the slab and the beams.
  function post(x, z) {
    barrier(x - 0.064, z, x + 0.064, z, 0, 3.26)
    const a = x - 0.064,
      b = x + 0.064,
      l = z - 0.036,
      r = z + 0.036
    const corners = [
      [a, l],
      [a, r],
      [b, r],
      [b, l],
    ]
    for (let i = 0; i < 4; i++) {
      const [u, v] = corners[i],
        [s, t] = corners[(i + 1) % 4]
      face(0xd4d3c5, [u, 0, v], [s, 0, t], [s, 3.26, t], [u, 3.26, v])
    }
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    finish ??= material()
    if (cast && !shadows) {
      shadows = finish.clone()
      shadows.side = DoubleSide
      shadows.alphaTest = 0.4
    }
    const skin = new Mesh(geo, cast ? shadows : finish)
    if (barriers.length) skin.userData.barriers = barriers
    skin.userData.staticPanels = true
    skin.castShadow = cast
    skin.receiveShadow = true
    root.add(skin)
  }
  return { face, post, barrier, install }
}
