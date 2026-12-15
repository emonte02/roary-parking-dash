import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { box, mesh } from '../../art.js'
import { stands, mix, rim } from './plan.js'

const metal = 0xbcc5cc,
  steel = 0x909aa5,
  blue = 0x235180,
  silver = 0xd4d6d4
// One indexed surface per side. The thin bench lips and folded risers
// don't each need six faces. Preserve the fan shape through each corner.
function foldedSurface(p) {
  const vertices = [],
    colors = [],
    indices = []
  const shade = new Color()
  function quad(tint, a, b, c, d) {
    const n = vertices.length / 3
    shade.setHex(tint)
    for (const [x, z, y] of [a, b, c, d]) {
      vertices.push(x, y, z)
      colors.push(shade.r, shade.g, shade.b)
    }
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(p, geo, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), 0, 0, 0)
  }
  return { quad, finish }
}

export function beam(p, tint, a, b, y, h, d) {
  const [x, z] = mix(a, b, 0.5)
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0])
  box(p, tint, x, y, z, w, h, d).rotation.y = angle
}
export function bowl(root, panel) {
  for (const [side, [start, end, topL, topR, backL, backR, n]] of stands.entries()) {
    const { quad, finish } = foldedSurface(root)
    const long = side % 2 === 0
    const west = side === 3
    const top = long ? 10.35 : 10.9
    const rows = long ? 24 : 26
    const outer = (a, b, t, bow) => rim(side, a, b, t, bow)
    function section(a, b, c, d, e, f, corner, block) {
      const tunnel = corner && long
      const porch = west && !corner && block > 0 && block < n - 1
      const seat = long && Math.abs(block - n / 2 + 0.5) < 1 && !corner ? 0x737e88 : blue
      const first = tunnel ? 5.2 : 2.6
      const count = tunnel ? 16 : rows
      const start = tunnel ? 0.22 : 0
      const rise = (top - first) / count
      const line = (t) => [mix(a, c, t), mix(b, d, t)]
      const face = (color, [l, r], y, [u, v], h) => quad(color, [...l, y], [...r, y], [...v, h], [...u, h])
      const lower = line(start)
      face(0x6f7983, lower, first - 0.22, [c, d], top - 0.25)
      if (!tunnel) {
        face(0x394658, [a, b], 0, [a, b], first)
        face(0x5f6874, line(0.17), first + 0.9, line(0.17), 0)
        // Paint the field barrier on both sides. The public concourse
        // sees its reverse beneath the exposed transverse steel.
        if (long) {
          const [l, r] = line(0.174)
          const [u, v] = mix(l, r, 0.5)
          const yaw = Math.atan2(l[1] - r[1], r[0] - l[0]) + Math.PI
          panel(block % 2 ? 'season' : 'banner', root, u, 1.76, v, 10.8, 2.72, yaw)
          for (const t of [0.37, 0.57, 0.77, 0.97]) {
            const h = first + (top - first) * t
            face(steel, line(t), h - 0.23, line(t), h - 0.57)
          }
        }
        const [x, z] = mix(a, b, 0.5)
        const angle = Math.atan2(a[1] - b[1], b[0] - a[0])
        const w = Math.hypot(b[0] - a[0], b[1] - a[1])
        panel(
          long && block === 4 ? 'north' : 'banner',
          root,
          x + 0.03 * Math.sin(angle),
          1.36,
          z + 0.03 * Math.cos(angle),
          w - 0.12,
          2.45,
          angle,
        )
      }
      for (let j = 0; j < count; j++) {
        const t = start + ((1 - start) * j) / count,
          dt = (1 - start) / count
        const y = first + j * rise
        const step = line(t),
          next = line(t + dt)
        if (porch && j >= 8 && j < 15) {
          if (j === 8) {
            face(metal, step, y, line(t + dt * 7), y)
            face(0x28435a, line(t + dt * 7), y, line(t + dt * 7), y + rise * 7)
          }
          continue
        }
        // Fold each tread into its blue nosing, leaving a light aisle.
        const lip = line(t + dt * 0.69)
        face(silver, step, y, lip, y)
        face(seat, lip, y, next, y + rise)
      }
      face(metal, [c, d], top, [e, f], top)
      face(steel, [e, f], top, [e, f], top - 0.58)
      face(0x818b92, [c, d], top - 0.57, [e, f], top - 0.57)
      const [x, z] = mix(e, f, 0.5)
      const yaw = Math.atan2(e[1] - f[1], f[0] - e[0])
      const span = Math.hypot(e[0] - f[0], e[1] - f[1])
      panel('rail', root, x, top + 0.59, z, span, 1.18, yaw)
      beam(root, metal, e, f, top + 1.18, 0.098, 0.1)
      // A raker at each aisle, a clear bay below and steel cross-bracing.
      const [u, v] = mix(c, e, 0.68)
      box(root, steel, u, top / 2, v, 0.37, top, 0.39)
      const [l] = lower
      const [mx, mz] = mix(l, c, 0.5)
      const length = Math.hypot(c[0] - l[0], c[1] - l[1])
      box(
        root,
        steel,
        mx,
        (first + top) / 2 - 0.36,
        mz,
        0.24,
        0.5,
        Math.hypot(length, top - first),
      ).rotation.set(-Math.atan2(top - first, length), Math.atan2(c[0] - l[0], c[1] - l[1]), 0, 'YXZ')
      if (!corner) {
        const [r, s] = mix(d, f, 0.68)
        beam(root, steel, [u, v], [r, s], top - 0.64, 0.46, 0.34)
        if (!porch) {
          const edge = (t, w) => mix(mix(a, c, t), mix(b, d, t), w)
          const aisle = (t, h) => [...edge(t, 0.077), h]
          quad(0xcdcfd0, [...l, first + 0.1], aisle(0, first + 0.1), aisle(1, top + 0.1), [...c, top + 0.1])
          // Narrow entrance slits part the lower bank, with silver curb returns.
          if (block > 0) {
            const h = first + rise * 6
            face(
              0x233650,
              [edge(0.13, -0.04), edge(0.13, 0.11)],
              first + rise * 3.7,
              [edge(0.25, -0.04), edge(0.25, 0.11)],
              h + 0.22,
            )
            for (const u of [-0.04, 0.11])
              quad(
                metal,
                [...edge(0.13, u), first + rise * 3.6],
                [...edge(0.13, u), h + 0.57],
                [...edge(0.25, u), h + 0.57],
                [...edge(0.25, u), h],
              )
          }
        }
        if (block % 2 === 0) {
          for (const sign of [-1, 1]) {
            box(
              root,
              metal,
              (u + r) / 2,
              top / 2,
              (v + s) / 2,
              Math.hypot(span, top - 1),
              0.19,
              0.17,
            ).rotation.set(0, yaw, sign * Math.atan2(top - 1, span), 'YXZ')
          }
        }
      }
    }
    for (let j = 0; j < n; j++) {
      const l = j / n,
        r = (j + 1) / n
      section(
        outer(start, end, l, 1.8),
        outer(start, end, r, 1.8),
        outer(topL, topR, l, 1.6),
        outer(topL, topR, r, 1.6),
        outer(backL, backR, l, 1.6),
        outer(backL, backR, r, 1.6),
        false,
        j,
      )
    }
    const [a, , c, , e] = stands[(side + 1) % 4]
    section(end, a, topR, c, backR, e, true, -1)
    finish()
  }
}
