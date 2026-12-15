import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  MeshBasicMaterial,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
} from 'three'
import { mesh } from '../../art.js'

// Original tile pattern. A flowing pair of ribbons, a starburst and
// scattered pieces of glass distinguish the two arch surrounds.
function mosaic(ctx, side) {
  const plum = '#93488d',
    orange = '#ff8d37',
    gold = '#ffdc44',
    green = '#369568'
  const colors = [green, orange, gold, plum, '#f05456', '#57b8b5']
  const burst = (x, y, r, color, n) => {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n,
        d = i % 2 ? r * 0.56 : r
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
    }
    ctx.fill()
  }

  ctx.save()
  // 100 canvas pixels per metre. Follow the actual arch spring and rise.
  ctx.translate(side < 0 ? 4 : 1020, 4)
  ctx.scale(-side, 1)
  ctx.beginPath()
  ctx.rect(0, 0, 292, 453)
  ctx.clip()
  ctx.fillStyle = '#f1ede2'
  ctx.fillRect(0, 0, 292, 453)
  for (let i = 0; i < 44; i++) {
    const x = i < 20 ? ((i * 53) % 282) + 5 : i % 2 ? 277 : 15
    const y = i < 20 ? (i * 29) % 149 : 191 + (i - 20) * 11
    burst(x, y, 8 + (i % 7), colors[(i * 5) % 6], 4)
  }
  for (const [y, bend, color] of [
    [153, -1, '#252354'],
    [50, 1, gold],
  ]) {
    ctx.beginPath()
    ctx.moveTo(20, y)
    ctx.bezierCurveTo(112, y + 4, 107, y + bend * 81, 260, y + bend * 38)
    ctx.lineWidth = 24
    ctx.strokeStyle = color
    ctx.stroke()
    burst(19, y, 25, bend < 0 ? '#f13d49' : green, 6)
  }
  burst(145, 52, 49, side > 0 ? orange : plum, side > 0 ? 11 : 7)
  burst(231, 38, 26, green, 5)

  // Jitter the grout with a local sequence, independent of campus randomness.
  let seed = 17
  const jitter = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 7
  let last
  ctx.beginPath()
  for (let y = -8; y < 469; y += 10) {
    const row = Array.from({ length: 33 }, (_, i) => [i * 10 - 8 + jitter(), y + jitter()])
    for (let i = 1; i < row.length; i++) {
      ctx.moveTo(...row[i - 1])
      ctx.lineTo(...row[i])
      if (last) ctx.lineTo(...last[i])
    }
    last = row
  }
  ctx.lineWidth = 0.95
  ctx.strokeStyle = 'rgba(80,66,52,0.46)'
  ctx.stroke()
  ctx.restore()
}

let material
function finish() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  for (const side of [-1, 1]) mosaic(ctx, side)

  ctx.fillStyle = '#40475c'
  ctx.fillRect(300, 0, 424, 212)
  ctx.textAlign = 'center'
  ctx.font = 'bold 38px Arial'
  for (const [title, y] of [
    ['Children’s Creative', 101],
    ['Learning Center', 140],
  ]) {
    ctx.fillStyle = '#202534'
    ctx.fillText(title, 514, y + 3, 342)
    ctx.fillStyle = '#f4f5f4'
    ctx.fillText(title, 512, y, 342)
  }

  // The double doors are closed. Use the spare area of the same sheet
  // for smoked glass with a soft reflection of the opposite tree line.
  ctx.save()
  ctx.beginPath()
  ctx.rect(304, 225, 416, 280)
  ctx.clip()
  const tint = ctx.createLinearGradient(0, 230, 0, 500)
  tint.addColorStop(0, '#34353a')
  tint.addColorStop(0.49, '#444548')
  tint.addColorStop(1, '#232729')
  ctx.fillStyle = tint
  ctx.fillRect(304, 225, 416, 280)
  ctx.fillStyle = '#292d2d87'
  for (let i = 0; i < 24; i++) {
    ctx.beginPath()
    ctx.arc(
      314 + i * 17,
      352 + 18 * Math.sin(i * 0.9) + 14 * Math.cos(i * 2.8),
      32 + 9 * Math.cos(i * 1.3),
      0,
      2 * Math.PI,
    )
    ctx.fill()
  }
  ctx.fillStyle = '#a9b1b41f'
  ctx.fillRect(304, 396, 416, 39)
  ctx.fillStyle = '#c3c9cb91'
  ctx.fillRect(303, 230, 416, 3)
  for (const x of [397, 595]) {
    ctx.fillRect(x, 343, 32, 4)
    ctx.fillRect(x - 6, 350, 44, 2)
  }
  ctx.restore()
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new MeshBasicMaterial({ map, alphaTest: 0.5 })
}

// Use the same curve for the masonry and its tile veneer. Keeping
// the opening out of the triangles also keeps survey rays clear.
export function archHead() {
  const shape = new Shape()
  shape.moveTo(-1.46, 2.48)
  shape.quadraticCurveTo(0, 3.57, 1.46, 2.48)
  shape.lineTo(1.46, 4.53)
  shape.lineTo(-1.46, 4.53)
  shape.closePath()
  return shape
}

// One draw for the east-facing detail across three planes of depth.
export function entryArt(front, recess) {
  const positions = [],
    uv = []
  function patch(x, y, z, w, h, left, top, width, height) {
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 1],
      [0, 1],
      [0, 0],
    ]) {
      positions.push(x + (u - 0.5) * w, y + h * v, z)
      uv.push((left + u * width) / 1024, 1 - (top + (1 - v) * height) / 512)
    }
  }
  const head = new ShapeGeometry(archHead(), 8)
  for (const side of [-1, 1]) {
    const left = side < 0 ? 4 : 728
    for (const i of head.index.array) {
      const x = head.attributes.position.getX(i),
        y = head.attributes.position.getY(i)
      positions.push(side * 2.71 + x, y, 0.041)
      uv.push((left + 146 + 100 * x) / 1024, (55 + 100 * y) / 512)
    }
    for (const offset of [-1, 1])
      patch(side * 2.71 + offset * 1.31, 0, 0.041, 0.31, 2.69, left + (offset > 0 ? 261 : 0), 188, 31, 269)
    patch(side * 0.5, 0.165, recess + 0.118, 0.86, 2.13, side < 0 ? 310 : 513, 228, 198, 273)
  }
  patch(0, 3, 4.575, 3.18, 1.56, 303, 2, 418, 207)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  mesh(front, geo, (material ??= finish()), 0, 0, 0)
}
