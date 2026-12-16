import * as T from 'three'
import { gateFinish, finish } from './gate-finish.js'

const cream = 0xffe5bd,
  sand = 0xf1c88f,
  lip = 0xbc905f,
  white = 0xffffff
const sides = [-1, 1]
export function frame(x, z, yaw) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  return (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c]
}

// Static panels in campus metres. Front is local +Z, with the first
// corner at top left. Keep the drive span in its own cutaway batch.
export function panels() {
  const positions = [],
    colors = [],
    uvs = [],
    indices = [],
    limits = [],
    barriers = []
  const tint = new T.Color()
  function quad(color, a, b, c, d, [u, v, w, h, rightH = h] = finish.solid, reverse = false, range = 0) {
    const i = positions.length / 3
    positions.push(...a, ...b, ...c, ...d)
    tint.setHex(color)
    for (let j = 0; j < 4; j++) {
      colors.push(tint.r, tint.g, tint.b)
      const drop = j === 1 ? h : j === 2 ? rightH : 0
      uvs.push((u + (j >= 2 ? w : 0)) / 1024, 1 - (v + drop) / 1024)
    }
    if (range) limits[indices.length / 3] = limits[indices.length / 3 + 1] = range
    if (reverse) indices.push(i, i + 2, i + 1, i, i + 3, i + 2)
    else indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function face(p, color, left, right, low, high, z, patch, back = false) {
    quad(color, p(left, high, z), p(left, low, z), p(right, low, z), p(right, high, z), patch, back)
  }
  function flat(p, color, left, right, near, far, y, patch, down = false) {
    quad(color, p(left, y, near), p(left, y, far), p(right, y, far), p(right, y, near), patch, down)
  }
  function course(p, color, r, d, low, high, top = false) {
    for (const s of sides) {
      face(p, color, -r, r, low, high, d * s, undefined, s < 0)
      quad(
        color,
        p(r * s, high, d),
        p(r * s, low, d),
        p(r * s, low, -d),
        p(r * s, high, -d),
        undefined,
        s < 0,
      )
    }
    if (top) flat(p, cream, -r, r, -d, d, high)
    if (high - low < 0.2) flat(p, color, -r, r, -d, d, low, undefined, true)
  }
  function install(parent) {
    const geo = new T.BufferGeometry()
    for (const [key, data, size] of [
      ['position', positions, 3],
      ['color', colors, 3],
      ['uv', uvs, 2],
    ])
      geo.setAttribute(key, new T.Float32BufferAttribute(data, size))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, gateFinish())
    mesh.userData.staticPanels = true
    mesh.userData.slopedPanels = true
    if (limits.length) mesh.userData.panelLimits = limits
    mesh.userData.barriers = barriers
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  return { quad, face, flat, course, barriers, install }
}

// Sample the two spring heights independently. Courses line up across
// the sloped edge of each opening instead of bending with the arch.
function stone(left, right, low, high, otherLow = low) {
  const [u, v, w, h] = finish.stone
  return [
    u + ((left + 1.9) * w) / 3.8,
    v + ((4.72 - high) * h) / 4.72,
    ((right - left) * w) / 3.8,
    ((high - low) * h) / 4.72,
    ((high - otherLow) * h) / 4.72,
  ]
}

// A shallow circular segment with a specified spring and rise.
function arch(x, half, rise) {
  const r = (half * half + rise * rise) / (2 * rise)
  return Math.sqrt(r * r - x * x) - (r - rise)
}

// Each portal has four stone legs. Return all four arches into the
// opening so there is a continuous cross passage under the pier.
export function portal(sheet, x, z, yaw, r) {
  const { face, quad, flat, course, barriers } = sheet
  const base = frame(x, z, yaw)
  const half = 0.87,
    spring = 2.92,
    high = 4.72
  for (const u of sides)
    for (const v of sides) {
      const [a, , b] = base((u * (r + half)) / 2, 0, (v * (r + half)) / 2)
      barriers.push([a, b, r - half, yaw, 0, high, r - half])
    }
  barriers.push([x, z, 2 * r, yaw, spring, 5.35, 2 * r])
  flat(base, 0xd6c9b2, -r - 0.14, r + 0.14, -r - 0.14, r + 0.14, 0.079)
  flat(base, 0xbfa783, -half, half, -half, half, 3.41, undefined, true)
  for (let j = 0; j < 4; j++) {
    const p = frame(x, z, yaw + (j * Math.PI) / 2)
    for (const s of sides) {
      const left = s === 1 ? half : -r,
        right = s === 1 ? r : -half
      face(p, white, left, right, 0, high, r, stone(left, right, 0, high))
      quad(
        0xd5caba,
        p(s * half, spring, r),
        p(s * half, 0, r),
        p(s * half, 0, half),
        p(s * half, spring, half),
        stone(left, right, 0, spring),
        s > 0,
      )
    }
    for (let i = 0; i < 6; i++) {
      const a = half * (i / 3 - 1),
        b = a + half / 3
      const y = spring + arch(a, half, 0.42),
        h = spring + arch(b, half, 0.42)
      quad(white, p(a, high, r), p(a, y, r), p(b, h, r), p(b, high, r), stone(a, b, y, high, h))
      quad(0xc9b594, p(a, y, r), p(a, y, half), p(b, h, half), p(b, h, r), stone(a, b, 0, r - half))
      // The inner lip is tucked behind the soffit except at close range.
      quad(0xc8b9a2, p(a, 3.42, half), p(a, y, half), p(b, h, half), p(b, 3.42, half), undefined, true, 15)
    }
  }
  course(base, lip, r + 0.04, r + 0.04, 4.72, 4.79)
  course(base, sand, r - 0.014, r - 0.014, 4.79, 5.22)
  course(base, cream, r + 0.09, r + 0.09, 5.22, 5.31)
  course(base, lip, r + 0.1, r + 0.1, 5.31, 5.36, true)
}

export function tower(sheet, x, z, yaw, r, east) {
  const { face, course } = sheet
  const p = frame(x, z, yaw)
  course(p, sand, r, r, 5.31, 8.55)
  course(p, cream, r + 0.05, r + 0.05, 8.55, 8.65)
  course(p, east ? 0x736556 : lip, r + 0.09, r + 0.09, 8.65, 8.7, true)
  for (let j = 0; j < 4; j++) {
    const side = frame(x, z, yaw + (j * Math.PI) / 2)
    face(side, 0xc69c6a, -r, r, 6.99, 7.02, r + 0.003)
    if (east && j !== 0) {
      face(side, 0x756653, -0.2, 0.2, 6.61, 7.42, r + 0.012)
      face(side, 0x9d9d8e, -0.14, 0.2, 6.61, 7.37, r + 0.018)
    }
    if (east || !j) face(side, 0xd5ad7d, -0.013, 0.013, 5.36, 8.55, r + 0.006)
  }
  if (east) {
    face(p, 0xffffff, -1.43, 1.43, 6.31, 7.69, r + 0.09, finish.letters)
  } else {
    face(p, white, -1.03, 1.03, 5.96, 8.02, r + 0.08, finish.seal)
  }
}

// The span sits just behind the two projecting seal blocks. Only the
// street face carries the name, campus name and three Latin inscriptions.
export function span(sheet, site) {
  const { face, quad, course } = sheet
  const { x, z, yaw, piers } = site
  const p = frame(x, z, yaw)
  const left = piers[0] - 1.03,
    right = piers[2] + 0.82,
    center = (left + right) / 2
  const [cx, , cz] = p(center, 0, 0)
  const cap = frame(cx, cz, yaw)
  const half = (right - left) / 2
  course(cap, lip, half + 0.04, 1.67, 10.04, 10.12)
  course(cap, cream, half + 0.11, 1.74, 10.12, 10.24, true)
  for (let i = 0; i < piers.length; i++) {
    const dx = piers[i]
    const [u, , v] = p(dx, 0, 0)
    const front = frame(u, v, yaw + Math.PI)
    const width = [1.25, 1.1, 0.66][i]
    face(front, white, -width, width, 4.81, 5.2, 1.87, [finish.facultas, finish.scientia, finish.spes][i])
    if (dx) tower(sheet, u, v, yaw + Math.PI, 1.75, false)
    const a = i === 0 ? left : dx - 1.76,
      b = i === 2 ? right : dx + 1.76
    for (const s of sides) face(p, sand, a, b, 5.31, 10.04, s * 1.61, undefined, s < 0)
    if (i === 2) break
    const w = (piers[i + 1] - dx) / 2 - 1.76
    for (let j = 0; j < 14; j++) {
      const t = ((j - 7) * w) / 7,
        next = t + w / 7
      const l = b + t + w,
        r = b + next + w
      const h = 5.35 + arch(t, w, 2.31),
        k = 5.35 + arch(next, w, 2.31)
      for (const s of sides) {
        const d = 1.61 * s
        quad(sand, p(l, 10.04, d), p(l, h + 0.115, d), p(r, k + 0.115, d), p(r, 10.04, d), undefined, s < 0)
        quad(cream, p(l, h + 0.115, d), p(l, h, d), p(r, k, d), p(r, k + 0.115, d), undefined, s < 0)
      }
      quad(0xd6a878, p(l, h, 1.61), p(l, h, -1.61), p(r, k, -1.61), p(r, k, 1.61))
    }
  }
  for (const a of [left, right])
    quad(
      sand,
      p(a, 10.04, 1.61),
      p(a, 8.63, 1.61),
      p(a, 8.63, -1.61),
      p(a, 10.04, -1.61),
      undefined,
      a === left,
    )
  const front = frame(x, z, yaw + Math.PI)
  face(front, white, -10.04, 10.04, 8.5, 9.93, 1.7, finish.name)
  face(front, white, -4.15, 4.15, 7.42, 8.42, 1.69, finish.modesto)
  face(front, white, -1.68, 1.68, 6.36, 7.31, 1.69, finish.campus)
}
