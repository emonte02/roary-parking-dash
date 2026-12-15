import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LOD,
  MeshLambertMaterial,
  SRGBColorSpace,
  TextureLoader,
} from 'three'
import { mesh } from '../../art.js'
import { origin, site, yaw } from './plan.js'

// One atlas for the whole house, including the open picket strips.
// Pixel bounds run from the top left of the artwork.
const map = new TextureLoader().load('/sites/GH2-SPE/details.svg')
map.colorSpace = SRGBColorSpace
map.anisotropy = 4
const material = new MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.32 })
export const ink = {
  name: [4, 2, 1020, 78],
  number: [0, 84, 208, 137],
  door: [3, 151, 197, 399],
  pane: [460, 152, 581, 319],
  pair: [785, 87, 939, 135],
  sign: [211, 152, 445, 328],
  riser: [12, 415, 178, 452],
  shade: [12, 461, 178, 509],
  leaves: [482, 89, 760, 132],
  grass: [297, 83, 470, 139],
}
const white = [977, 105, 977, 105]
export const at = ([x, z], y) => [x, y, z]

// Keep a single material submission at either distance. From the road
// beyond the lot, retain the hips, octagon, glazing and entrance volumes.
export function panels(root, draw) {
  const lod = new LOD()
  lod.position.set(origin[0], 0, origin[1])
  lod.rotation.y = yaw
  for (const distance of [0, 75]) {
    const layer = new Group()
    const f = layerPanels(layer, distance > 0)
    draw(f)
    f.finish()
    lod.addLevel(layer, distance, 0.06)
  }
  root.add(lod)
}
function layerPanels(root, distant) {
  const positions = [],
    colors = [],
    uvs = [],
    index = [],
    barriers = []
  const tint = new Color()
  function polygon(vertices, color, coords) {
    const i = positions.length / 3
    tint.set(color)
    for (const [j, v] of vertices.entries()) {
      positions.push(...v)
      colors.push(tint.r, tint.g, tint.b)
      const [u, w] = coords?.[j] ?? white
      uvs.push(u / 1024, 1 - w / 512)
      if (j > 1) index.push(i, i + j - 1, i + j)
    }
  }
  function quad(a, b, c, d, color, texture) {
    const [x, y, u, v] = texture ?? white
    polygon([a, b, c, d], color, [
      [x, v],
      [u, v],
      [u, y],
      [x, y],
    ])
  }
  function wall(a, b, lo, hi, color, texture) {
    quad(at(a, lo), at(b, lo), at(b, hi), at(a, hi), color, texture)
  }
  function deck(l, n, r, s, h, color, texture) {
    quad([l, h, s], [r, h, s], [r, h, n], [l, h, n], color, texture)
  }
  function block(l, n, r, s, lo, hi, color, cap = color) {
    const ring = [
      [l, s],
      [r, s],
      [r, n],
      [l, n],
    ]
    ring.forEach((b, i) => wall(ring.at(i - 1), b, lo, hi, color))
    if (cap !== null) deck(l, n, r, s, hi, cap)
  }
  function barrier(a, b, low, high) {
    const [x, z] = site(...a),
      [u, v] = site(...b)
    barriers.push([(x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), Math.atan2(z - v, u - x), low, high])
  }
  function rail(a, b, y, h = y) {
    if (distant) return
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.65)
    const pickets = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (n * 0.142)))
    const tex = [201, 351, 201 + 20 * pickets - 2, 499]
    const along = (t) => [a[0] + (b[0] - a[0]) * t, y + (h - y) * t + 0.025, a[1] + (b[1] - a[1]) * t]
    const high = ([x, u, z]) => [x, u + 1.02, z]
    // Solid top face stays legible even looking along a strip of pickets.
    const l0 = high(along(0)),
      r0 = high(along(1))
    const dx = r0[2] - l0[2],
      dz = l0[0] - r0[0],
      m = 0.041 / Math.hypot(dx, dz)
    const lip = ([x, y, z], sign) => [x + sign * m * dx, y, z + sign * m * dz]
    quad(lip(l0, -1), lip(r0, -1), lip(r0, 1), lip(l0, 1), 0xffffff)
    for (let i = 0; i < n; i++) {
      const l = along(i / n),
        r = along((i + 1) / n)
      quad(l, r, high(r), high(l), 0xffffff, tex)
      quad(r, l, high(l), high(r), 0xffffff, tex)
    }
  }
  function finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const house = mesh(root, geo, material, 0, 0, 0)
    if (!distant) {
      house.userData.staticPanels = true
      house.userData.barriers = barriers
    }
    house.receiveShadow = true
  }
  return { quad, polygon, wall, block, deck, barrier, rail, finish, distant }
}
