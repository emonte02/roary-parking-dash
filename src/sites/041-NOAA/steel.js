import {
  BufferGeometry,
  Color,
  Mesh,
  LOD,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
} from 'three'
import { box } from '../../art.js'

const pale = 0xa0cce2,
  steel = 0x668fa8,
  shadow = 0x435969,
  white = 0xf5f5f2
const finish = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })

// Folded sheets, open lattice and shallow reflectors share one draw.
// Give thin members their actual profile without boxing every diagonal.
export function sheets() {
  const points = [],
    indices = [],
    colors = [],
    color = new Color()
  function panel(paint, a, b, c, d) {
    color.setHex(paint)
    const i = points.length / 3
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
    for (const point of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...point)
      colors.push(color.r, color.g, color.b)
    }
  }
  function front(paint, x, u, y, h, z) {
    panel(paint, [x, y, z], [u, y, z], [u, h, z], [x, h, z])
  }
  function side(paint, z, v, y, h, x) {
    panel(paint, [x, y, z], [x, y, v], [x, h, v], [x, h, z])
  }
  function include(source) {
    const base = points.length / 3
    points.push(...source.points)
    colors.push(...source.colors)
    for (const i of source.indices) indices.push(i + base)
  }
  function build() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(points, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return new Mesh(geo, finish)
  }
  return { panel, front, side, build, include, points, colors, indices }
}

// Keep the stepped rails, arch and main entrance at both distances.
// Beyond the building, retain the outer dish profiles and use a single
// web for the far end of the truss. All sheet details share one draw.
export function install(p, common, near, far) {
  const lod = new LOD()
  lod.position.set(20, 4, 26)
  for (const [faces, distance] of [
    [near, 0],
    [far, 48],
  ]) {
    faces.include(common)
    const part = faces.build()
    part.position.copy(lod.position).negate()
    lod.addLevel(part, distance, 0.06)
  }
  p.add(lod)
}

function web({ side, panel }, x, start, pitch, spans) {
  for (let i = 0; i < spans; i++) {
    const z = start - pitch * i
    side(steel, z - 0.06, z + 0.06, 6.85, 9.48, x)
    const a = i % 2 ? 6.91 : 8.24,
      b = i % 2 ? 8.24 : 6.91
    panel(pale, [x, a, z], [x, b, z - pitch], [x, b + 0.15, z - pitch], [x, a + 0.15, z])
  }
}

function bridge(p, faces, near, far) {
  const { panel, side, front } = faces
  // The blue structure bridges the open north gap and continues out
  // above the visitor arcade. Keep daylight between the diagonal braces.
  box(p, steel, 29.9, 8.36, 29, 2.46, 0.2, 77.5)
  for (const x of [28.72, 31.08]) {
    for (const y of [6.81, 8.24, 8.73, 9.07, 9.41]) side(pale, -9.7, 67.7, y, y + (y < 8.4 ? 0.15 : 0.06), x)
    web(faces, x, 67.6, 3.22, 4)
    web(near, x, 54.72, 3.22, 20)
    for (const z of [1.5, 11, 28, 39, 55.6]) {
      side(steel, z - 0.12, z + 0.12, 3.98, 6.93, x)
      front(steel, x - 0.12, x + 0.12, 3.98, 6.93, z)
    }
  }
  web(far, 29.9, 54.72, 4.6, 14)
  for (const y of [8.7, 9.05, 9.4]) front(pale, 28.72, 31.08, y, y + 0.06, 67.68)
  for (const x of [29.16, 30.64]) front(steel, x, x + 0.065, 8.39, 9.49, 67.7)
  for (const s of [-1, 1]) {
    const x = 29.9 + s * 1.2,
      u = 29.9 - s * 1.2
    panel(steel, [x, 6.5, 66.35], [x, 6.71, 66.35], [u, 8.3, 66.35], [u, 8.09, 66.35])
  }

  // A bowed white cap behind the north end of the truss.
  const eaves = 5.7
  for (let i = -4; i < 4; i++) {
    const z = -14.075 + i * 1.2,
      v = z + 1.2,
      y = 6.69 - 0.99 * (i / 4) ** 2,
      h = 6.69 - 0.99 * ((i + 1) / 4) ** 2
    panel(white, [32.8, y, z], [32.8, h, v], [38.8, h, v], [38.8, y, z])
    for (const x of [32.95, 38.65]) panel(0xd8d2c7, [x, y, z], [x, h, v], [x, eaves, v], [x, eaves, z])
  }
  side(shadow, -16.1, -12.05, 4.41, 5.53, 38.68)
}

// Low-poly dishes with a concave centre, a flared rim and three stays.
// Coordinates describe the public silhouette, not equipment specifications.
function reflector(p, { panel }, far, x, y, z, radius, lift, turn, pitch) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    up = Math.sin(pitch),
    out = Math.cos(pitch)
  const at = (r, angle, depth) => {
    const u = radius * r * Math.cos(angle),
      v = radius * r * Math.sin(angle),
      d = radius * depth * out - v * up
    return [x + c * u + s * d, y + lift + radius * depth * up + v * out, z - s * u + c * d]
  }
  box(p, 0x8a9291, x, y + lift / 2, z, 0.21 * radius, lift, 0.21 * radius)
  if (y === 0) box(p, 0xdcdcd4, x, 0.058, z, radius * 1.55, 0.116, radius * 1.55).rotation.y = -0.38
  const center = at(0, 0, 0)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      b = ((i + 1) * Math.PI) / 6
    if (i < 8) far.panel(white, center, at(1, a * 1.5, 0.32), at(1, b * 1.5, 0.32))
    panel(white, center, at(0.58, a, 0.1), at(0.58, b, 0.1))
    panel(white, at(0.58, a, 0.1), at(1, a, 0.32), at(1, b, 0.32), at(0.58, b, 0.1))
    if (i % 4 === 0)
      panel(shadow, at(0.82, a, 0.24), at(0.82, a + 0.032, 0.24), at(0.024, a + 1, 0.89), at(0, a, 0.89))
  }
}

// Slender open mast visible behind the roof in both south views.
function mast(p, { front, side, panel }) {
  const x = 29.3,
    z = -22.2
  box(p, shadow, x, 1, z, 1.45, 2, 1.45)
  for (const d of [-0.77, 0.77]) {
    front(steel, x + d - 0.085, x + d + 0.085, 0, 27.4, z)
    side(steel, z + d - 0.085, z + d + 0.085, 0, 27.4, x)
  }
  for (let j = 0; j < 12; j++) {
    const y = j * 2.28,
      d = j % 2 ? 0.77 : -0.77
    panel(shadow, [x + d, y, z], [x + d, y + 0.16, z], [x - d, y + 2.44, z], [x - d, y + 2.28, z])
    panel(shadow, [x, y, z + d], [x, y + 0.16, z + d], [x, y + 2.44, z - d], [x, y + 2.28, z - d])
  }
  for (const [u, y] of [
    [x - 0.8, 26.9],
    [x + 0.76, 21.1],
  ]) {
    const rim = (a) => [u + 0.87 * Math.sin(a), y, z + 0.87 * Math.cos(a)]
    for (let i = 0; i < 8; i++)
      for (const h of [-0.8, 0.8])
        panel(white, [u, y + h, z], rim((i * Math.PI) / 4), rim(((i + 1) * Math.PI) / 4))
  }
}

export function skyline(p, faces, near, far) {
  bridge(p, faces, near, far)
  mast(p, faces)
  for (const [x, z, turn, pitch] of [
    [-5.72, -30.1, -1.12, 0.43],
    [5.63, -25.46, -0.14, 0.96],
    [16.74, -20.63, -0.08, 0.93],
  ])
    reflector(p, near, far, x, 0, z, 3.51, 5.22, turn, pitch)
  for (const [x, y, z, r, a] of [
    [23.66, 6.35, 26.05, 2.95, -0.8],
    [25.56, 6.35, 44.64, 1.88, -1.03],
    [15.4, 6.35, 44.64, 1.65, 0.41],
    [7, 4.67, 32.15, 1.42, -0.15],
  ])
    reflector(p, near, far, x, y, z, r, 1.63 * r, a, 0.44)
  // Two much smaller white reflectors sit along the eastern rail.
  reflector(p, near, far, 31.62, 4.66, 49.8, 1.07, 5.17, 0.86, 0.26)
  reflector(p, near, far, 31.4, 4.66, 24.9, 1.08, 5.41, -0.28, 0.85)
}
