import * as T from 'three'
import { mesh } from '../../art.js'
import { mix } from './plan.js'

export const chalk = 0xf8f6f1,
  limestone = 0xf6f5f3,
  bronze = 0x393435,
  timber = 0xd78b63,
  shadow = 0x827d77

export const at = ([x, z], y) => [x, y, z]
export const offset = (a, b, d) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    r = d / Math.hypot(dx, dz)
  return [-dz * r, dx * r]
}
export const shift = ([x, z], [dx, dz]) => [x + dx, z + dz]

// Folded fins, arched sections and panel joints are batched by position.
// This lets a close tower camera cull the low walls and paths behind it.
// Coordinates are local to the chapel to preserve the small facade reveals.
export function surfaces(root, map) {
  const cells = new Map()
  const paint = new T.Color()
  function tri(a, b, c, color) {
    // Coarse 30 x 20 m cells keep fallback draw counts low on devices
    // without multi-draw. Split at the portico and the recessed glazing.
    const x = (a[0] + b[0] + c[0]) / 3,
      z = (a[2] + b[2] + c[2]) / 3
    const key = map ? 0 : Math.floor((x - 1516) / 30) * 10 + Math.floor((z - 586) / 20)
    if (!cells.has(key)) cells.set(key, { points: [], colors: [], uv: [] })
    const { points, colors, uv } = cells.get(key)
    paint.set(color)
    for (const [x, y, z, u, v] of [a, b, c]) {
      points.push(x - 1518, y, z - 576)
      colors.push(paint.r, paint.g, paint.b)
      if (map) uv.push(u, v)
    }
  }
  function quad(a, b, c, d, color) {
    tri(a, b, c, color)
    tri(a, c, d, color)
  }
  function wall(a, b, low, high, color, d = 0) {
    if (d) {
      const step = offset(a, b, d)
      a = shift(a, step)
      b = shift(b, step)
    }
    quad(at(a, low), at(b, low), at(b, high), at(a, high), color)
  }
  function deck(ring, y, color) {
    const triangles = T.ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new T.Vector2(x, z)),
      [],
    )
    for (const [i, j, k] of triangles) tri(at(ring[i], y), at(ring[j], y), at(ring[k], y), color)
  }
  function edge(ring, low, high, color) {
    ring.forEach((b, i) => wall(ring.at(i - 1), b, low, high, color))
  }
  function geometry({ points, colors, uv }) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    if (map) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  }
  function finish() {
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: map || null })
    const parts = Array.from(cells.values(), geometry)
    if (parts.length === 1) return mesh(root, parts[0], mat, 1518, 0, 576)
    const count = parts.reduce((n, g) => n + g.attributes.position.count, 0)
    const batch = new T.BatchedMesh(parts.length, count, 0, mat)
    batch.sortObjects = false
    for (const part of parts) batch.addInstance(batch.addGeometry(part))
    batch.position.set(1518, 0, 576)
    root.add(batch)
  }
  return { quad, tri, wall, deck, edge, finish }
}

// Runs read left to right from outside, with glass set behind the frames.
export function glass(f, a, b, lo, hi, bays, doors = [], depth = 0.08) {
  const sill = shift(a, offset(a, b, depth)),
    end = shift(b, offset(a, b, depth))
  const length = Math.hypot(a[0] - b[0], a[1] - b[1])
  const frame = (x, width, y, h, color, d) =>
    f.wall(mix(sill, end, x - width / length / 2), mix(sill, end, x + width / length / 2), y, h, color, d)
  let start = 0
  for (let i = 0; i < bays; i++) {
    const l = mix(sill, end, i / bays),
      r = mix(sill, end, (i + 1) / bays)
    const door = doors.includes(i)
    const transom = Math.min(hi - 0.1, door ? 2.61 : lo + (hi - lo) * 0.68)
    f.wall(l, r, lo, transom, door ? 0x183844 : [0x324f57, 0x38646b, 0x2c515d][i % 3])
    f.wall(l, r, transom, hi, i % 2 ? 0x67858d : 0x4e6e77)
    // One continuous rail per transom height.
    if (i === bays - 1 || doors.includes(i + 1) !== door) {
      f.wall(mix(sill, end, start / bays), r, transom - 0.055, transom + 0.04, bronze, 0.042)
      start = i + 1
    }
    if (door) {
      const t = (i + (i === doors[0] ? 0.86 : 0.14)) / bays
      frame(t, 0.052, 0.73, 1.55, 0xdbbd90, 0.13)
      f.wall(l, r, 0.05, 0.19, 0x948478, 0.025)
    }
  }
  for (let i = 0; i <= bays; i++) frame(i / bays, 0.079, lo, hi, bronze, 0.054)
  f.wall(sill, end, lo, lo + 0.07, bronze, 0.048)
  f.wall(sill, end, hi - 0.085, hi, bronze, 0.048)
}

export function repeatMap(data, width, height) {
  const map = new T.DataTexture(data, width, height)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}
