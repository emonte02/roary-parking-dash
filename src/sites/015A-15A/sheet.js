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

// Reuse one small atlas for both roof slopes, corrugations, lettering
// and knotless mesh. The pale swatch also carries plain vertex colors.
const white = [1000, 480, 6, 6]
export const roof = [2, 166, 1020, 120]
export const skirt = [2, 99, 1020, 58]
export const grain = [980, 406, 40, 46]
export const web = [4, 300, 500, 205]

let material
function surface() {
  if (material) return material
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const g = canvas.getContext('2d')
  const fill = (color, ...rect) => {
    g.fillStyle = color
    g.fillRect(...rect)
  }
  fill('#fff', 976, 402, 48, 110)
  // Small, deterministic flecks for wear on the grass and clay.
  let seed = 15
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 840; i++) {
    fill('rgba(36,52,32,.09)', 978 + random() * 43, 402 + random() * 51, 1.2, 1.3)
  }
  fill('#435361', 0, 96, 1024, 64)
  for (let x = 0; x < 1024; x += 14) {
    fill('#313d4c', x, 96, 3, 64)
    fill('#607180', x + 3, 96, 2, 64)
  }
  fill('#91a3ab', 0, 162, 1024, 128)
  // Five roof lights per bank with a wider space at center.
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = 512 + side * (74 + 90 * i) - 22
      fill('#607681', x, 199, 45, 37)
      fill(i === 4 && side > 0 ? '#c4c1a6' : '#a39d89', x + 2, 200, 42, 34)
    }
  for (let x = 0; x < 1024; x += 15) {
    fill('#526773', x, 162, 2, 128)
    fill('#c3d1d3', x + 2, 162, 1, 128)
  }
  for (let i = 0; i < 512; i += 7) fill('#132127', i, 296, i % 35 === 0 ? 1.5 : 1, 216)
  for (let i = 296; i < 512; i += 7) fill('#142028', 0, i, 510, i % 35 === 16 ? 1.5 : 1)

  markings(g, fill)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material = new MeshLambertMaterial({ map, vertexColors: true, side: DoubleSide, alphaTest: 0.41 })
  return material
}

export function sheet() {
  const xyz = [],
    rgb = [],
    uv = [],
    indices = [],
    barriers = []
  const tint = new Color()
  function quad(color, a, b, c, d, [u, v, w, h] = white) {
    const n = xyz.length / 3
    xyz.push(...a, ...b, ...c)
    if (d) xyz.push(...d)
    tint.setHex(color)
    for (let k = 0; k < (d ? 4 : 3); k++) {
      rgb.push(tint.r, tint.g, tint.b)
      uv.push((u + (k >= 2 ? w : 0)) / 1024, 1 - (v + (k === 1 || k === 2 ? h : 0)) / 512)
    }
    indices.push(n, n + 1, n + 2)
    if (d) indices.push(n, n + 2, n + 3)
  }
  function flat(color, x, z, y, w, d, pattern) {
    quad(color, [x, y, z], [x, y, z + d], [x + w, y, z + d], [x + w, y, z], pattern)
  }
  function install(root) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const fabric = new Mesh(geo, surface())
    fabric.userData.staticPanels = true
    fabric.userData.barriers = barriers
    fabric.castShadow = fabric.receiveShadow = true
    root.add(fabric)
  }
  return { quad, flat, barriers, install }
}

// Simple block letters drawn once for the windscreen and turf stencil.
export const banner = [3, 3, 1018, 86]
export const emblem = [518, 300, 228, 204]
export const eyes = [760, 404, 210, 94]
export const script = [760, 300, 246, 99]

function markings(g, fill) {
  const navy = '#142b4a',
    gold = '#d8ac5c',
    chalk = '#fff8e9'
  // Chamfered counters and squared serifs keep the short words legible
  // even where the fence recedes sharply from the street camera.
  const glyphs = {
    F: 'M0 0H10V4H7V3H4V5H8V8H4V10H5V13H0V10H1V3H0Z',
    I: 'M0 0H10V3H7V10H10V13H0V10H3V3H0Z',
    U: 'M0 0H4V3H3V10H7V3H6V0H10V11L8 13H2L0 11Z',
    B: 'M0 0H8L10 2V5L8.5 6.5L10 8V11L8 13H0V10H1V3H0ZM4 3V5H7V3ZM4 8V10H7V8Z',
    A: 'M0 13V10H1L3 0H7L9 10H10V13H6V10H4V13ZM4 7H6L5 3Z',
    S: 'M0 2L2 0H8L10 2V4H7V3H3V5H8L10 7V11L8 13H2L0 11V9H3V10H7V8H2L0 6Z',
    E: 'M0 0H10V4H7V3H4V5H8V8H4V10H7V9H10V13H0V10H1V3H0Z',
    L: 'M0 0H5V3H4V10H7V8H10V13H0V10H1V3H0Z',
  }
  function letters(text, x, y, w, h, ink, outline) {
    g.save()
    g.translate(x, y - h)
    g.scale(w / (text.length * 11 - 1), h / 13)
    g.strokeStyle = outline
    g.lineWidth = 0.9
    g.fillStyle = ink
    for (const ch of text) {
      if (glyphs[ch]) {
        const path = new Path2D(glyphs[ch])
        g.stroke(path)
        g.fill(path, 'evenodd')
      }
      g.translate(11, 0)
    }
    g.restore()
  }
  fill(navy, 0, 0, 1024, 92)
  for (const y of [4, 86]) fill(gold, 0, y, 1024, 2)
  for (const y of [9, 82]) fill(chalk, 0, y, 1024, 1.5)
  letters('FIU BASEBALL', 44, 72, 936, 51, chalk, gold)

  // Original gold baseball and sweep below the initials on the bullpen grass.
  const arc = (x, y, r, start, end, color, weight) => {
    g.beginPath()
    g.arc(x, y, r, start, end)
    g.strokeStyle = color
    g.lineWidth = weight
    g.stroke()
  }
  arc(633, 420, 53, 0, 2 * Math.PI, gold, 8)
  for (const sign of [-1, 1]) {
    const a = sign === 1 ? Math.PI : 0
    arc(633 + sign * 67, 420, 43, a - 1, a + 1, gold, 4)
    for (let i = -4; i <= 4; i++) {
      arc(633 + sign * 67, 420, 43, a + i * 0.2 - 0.03, a + i * 0.2 + 0.03, gold, 14)
    }
  }
  letters('FIU', 532, 373, 202, 62, navy, gold)
  fill(navy, 756, 296, 256, 104)
  g.font = 'italic bold 50px Georgia'
  g.fillStyle = chalk
  g.fillText('Panthers', 770, 366, 226)
  fill(gold, 776, 376, 199, 3)
  fill(navy, 754, 402, 220, 104)
  for (const sign of [-1, 1]) {
    g.save()
    g.translate(865, 446)
    g.scale(sign, 0.9)
    g.fillStyle = gold
    g.beginPath()
    g.moveTo(3, 19)
    g.lineTo(95, -35)
    g.lineTo(80, -10)
    g.closePath()
    g.fill()
    arc(47, 4, 17, 0, Math.PI, '#d3cdbb', 9)
    g.restore()
  }
}
