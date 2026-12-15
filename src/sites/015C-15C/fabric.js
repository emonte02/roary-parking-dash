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

const plain = [473, 471, 8, 8]
export const wire = [5, 5, 276, 180]
export const weave = [303, 5, 204, 204]
export const net = [5, 201, 276, 132]

// Reuse a single swatch for the tops of each timber bed and thin upright
// rows. The transparent margins keep the leaf silhouettes above the soil.
export const soil = [5, 351, 272, 154]
export const shoots = [300, 219, 204, 57]
export const pots = [300, 286, 204, 110]
export const crowns = [300, 401, 204, 42]

function planting(ctx, fill) {
  let seed = 1503
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function leaf(x, y, r, dir, paint) {
    ctx.fillStyle = paint
    ctx.beginPath()
    ctx.ellipse(x, y, r * 0.43, r, dir, 0, Math.PI * 2)
    ctx.fill()
  }
  function clump(x, y, size) {
    for (let i = 0; i < 11; i++) {
      const angle = rand() * 3.2 - 1.6
      const r = size * (0.41 + 0.53 * rand())
      const ink = ['#385629', '#64832e', '#8c9d46', '#628340', '#b4b663'][i % 5]
      leaf(x + Math.sin(angle) * r * 0.8, y - Math.cos(angle) * r * 0.77, r, angle, ink)
    }
  }
  fill('#a18f72', 0, 345, 284, 167)
  fill('#51422e', 10, 356, 262, 144)
  fill('#544530', 14, 360, 254, 136)
  for (let i = 0; i < 950; i++)
    fill(i % 2 ? '#413927' : '#765837', 14 + rand() * 251, 360 + rand() * 133, rand() * 4, rand() * 3)
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 4; j++) clump(28 + i * 28 + rand() * 5, 395 + j * 31, 8 + rand() * 8)
    clump(313 + i * 22, 274, 11 + rand() * 10)
  }
  for (let i = 0; i < 4; i++) {
    const x = 325 + 51 * i
    fill('#2a2b27', x - 14, 363, 28, 31)
    fill('#151d17', x - 17, 359, 34, 7)
    fill('#5a6051', x - 12, 367, 3, 25)
    fill('#606342', x - 1, 315, 3, 46)
    for (let j = 0; j < 5; j++) clump(x, 320 + 8 * j, 8 + rand() * 9)
  }
  // The orthographic and driving cameras also see the pot rims from above.
  for (let i = 0; i < 4; i++) {
    const x = 325 + 51 * i
    for (const [r, color] of [
      [17, '#262924'],
      [14, '#554633'],
    ]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, 422, r, 0, Math.PI * 2)
      ctx.fill()
    }
    clump(x, 427, 12)
  }
}

let material
function cloth() {
  if (material) return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  function fill(color, ...bounds) {
    ctx.fillStyle = color
    ctx.fillRect(...bounds)
  }
  fill('#fff', 448, 448, 64, 64)
  // Diamond chain link outside and a much denser shade fabric inside.
  ctx.lineWidth = 1.1
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    for (let x = -192; x < 484; x += 12) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x + dir * 192, 192)
    }
    ctx.strokeStyle = dir === 1 ? '#a6ada5' : '#677273'
    ctx.stroke()
  }
  for (let x = 0; x < 288; x += 4) fill('#36413d', x, 196, 1.7, 143)
  for (let y = 196; y < 340; y += 5) fill('#202927', 0, y, 288, 2.1)
  // Reinforced hems and a slight change of value across the tensioned roof.
  fill('#404340', 296, 0, 216, 216)
  for (let y = 0; y < 216; y += 4) fill('#323632', 296, y, 216, 1)
  for (let x = 298; x < 512; x += 5) fill('#4d4c4644', x, 0, 1, 216)
  for (const x of [302, 505]) {
    fill('#252922', x, 0, 3, 216)
    for (let y = 6; y < 212; y += 11) fill('#898979', x, y, 2, 1)
  }
  planting(ctx, fill)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material = new MeshLambertMaterial({ map, vertexColors: true, side: DoubleSide, alphaTest: 0.4 })
  return material
}

// The visible fabric and its thin walking barriers share their end points.
// One indexed mesh lets the campus cull distant rows in the same draw.
export function panels() {
  const positions = [],
    uv = [],
    colors = [],
    indices = [],
    barriers = []
  const ink = new Color()
  function quad(a, b, c, d, color, [u, v, w, h] = plain) {
    const i = positions.length / 3
    positions.push(...a, ...b, ...c, ...d)
    ink.setHex(color)
    for (const [x, y] of [
      [u, v],
      [u, v + h],
      [u + w, v + h],
      [u + w, v],
    ]) {
      uv.push(x / 512, 1 - y / 512)
      colors.push(ink.r, ink.g, ink.b)
    }
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function strip(x, z, u, v, low, top, color, pattern, solid = false) {
    quad([x, top, z], [x, low, z], [u, low, v], [u, top, v], color, pattern)
    if (solid)
      barriers.push([(x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), Math.atan2(z - v, u - x), low, top])
  }
  function install(root) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh = new Mesh(geo, cloth())
    mesh.userData.staticPanels = true
    mesh.userData.barriers = barriers
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
  }
  return { quad, strip, install }
}
