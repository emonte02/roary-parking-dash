import * as T from 'three'
import { box, group, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { sky } from '../../materials.js'
import { ranges, WC, west } from './plan.js'

const aluminum = 0xc8d0cc,
  seam = 0x738888,
  sill = 0x086a71
const half = Math.PI / 2

// An opaque, reflective backing keeps the pale sky, dark glass and green
// silhouettes at the sill in a single pass, even through several roof steps.
const glass = new T.MeshPhongMaterial({
  vertexColors: true,
  envMap: sky,
  combine: T.MixOperation,
  reflectivity: 0.16,
  specular: 0x536260,
  shininess: 34,
  side: T.DoubleSide,
})

function panes(root) {
  const points = [],
    colors = [],
    indices = []
  const tint = new T.Color()
  function pane(a, b, c, d, low, high = low) {
    const n = points.length / 3
    points.push(...a, ...b, ...c, ...d)
    for (const color of [low, low, high, high]) colors.push(...tint.setHex(color).toArray())
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function install() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(root, geo, glass, 0, 0, 0)
  }
  return { pane, install }
}

// A single ridge runs north–south in each section. The projecting transoms
// on the west are independent of the changes of height on the east.
function range(root, pane, ring, eave, top, shaded = false) {
  const [[left, north], , [right, south]] = ring
  const span = right - left,
    depth = south - north,
    mid = (left + right) / 2,
    z = (north + south) / 2
  const rise = top - eave,
    slope = Math.atan2(rise, span / 2),
    length = Math.hypot(rise, span / 2)
  const base = shaded ? 0.42 : 0.84
  const greens = shaded ? [0x677269, 0x5d7266, 0x58695b] : [0x58776e, 0x84977c, 0x60868a, 0x748d79]
  mass(root, ring, 0, base, shaded ? 0x887e70 : 0x827967)
  for (const sign of [-1, 1]) {
    const side = sign === 1 ? right : left
    const end = sign === 1 ? south : north
    const roof = group(root, (side + mid) / 2, eave + rise / 2, z)
    roof.rotation.z = -sign * slope
    const strips = Math.round(depth / (shaded ? 1.3 : 0.67))
    for (let j = 0; j < strips; j++) {
      const a = north + (j * depth) / strips,
        b = a + depth / strips
      const low = greens[(j + (sign === 1 ? 2 : 0)) % greens.length]
      const high = shaded ? 0x929c91 : 0xb7d7de
      pane([side, base, a], [side, base, b], [side, eave, b], [side, eave, a], low, high)
      pane(
        [side, eave, a],
        [side, eave, b],
        [mid, top, b],
        [mid, top, a],
        shaded ? 0x7c8c80 : 0x8ca5a2,
        shaded ? 0xa4aaa1 : 0xc5d6d6,
      )
      box(roof, aluminum, 0, 0.047, a - z, length, 0.072, 0.045)
      box(root, aluminum, side, (eave + base) / 2, a, 0.075, eave - base, 0.05)
    }
    box(roof, aluminum, 0, 0.047, depth / 2, length, 0.09, 0.08)
    const bars = shaded ? 3 : Math.round(length / 1.22)
    for (let i = 1; i < bars; i++) box(roof, seam, (i / bars - 0.5) * length, 0.04, 0, 0.055, 0.06, depth)
    for (const y of [base, base + 0.88, eave])
      box(root, y === base && !shaded ? sill : aluminum, side, y, z, 0.14, y === base ? 0.18 : 0.1, depth)
    if (!shaded) {
      // Thin diagonal webs above the operable lights, behind the outer rails.
      const y = eave - 0.48
      const spacing = depth / strips
      for (let i = 0; i < strips; i++) {
        const bar = box(
          root,
          0x839591,
          side + sign * 0.016,
          y,
          north + spacing * (i + 0.5),
          0.024,
          0.054,
          Math.hypot(0.82, spacing),
        )
        bar.rotation.x = (i % 2 ? 1 : -1) * Math.atan2(0.82, spacing)
      }
      box(root, aluminum, side, y - 0.44, z, 0.09, 0.076, depth)
    }
    if (sign === 1 || shaded) {
      for (const y of [base + 1.7, eave - 0.86]) box(root, seam, side, y, z, 0.115, 0.058, depth)
    }

    // The north and south end frames meet different gables. Set each back
    // a little at the valley to avoid coplanar panes across the shared face.
    const wall = end - sign * 0.04
    const bays = 2 * Math.round(span / (shaded ? 2.5 : 1.28))
    const height = (x) => top - (Math.abs(x - mid) * 2 * rise) / span
    for (let i = 0; i < bays; i++) {
      const x = left + (i * span) / bays,
        u = x + span / bays
      pane(
        [x, base, wall],
        [u, base, wall],
        [u, height(u), wall],
        [x, height(x), wall],
        greens[i % greens.length],
        shaded ? 0x939e96 : 0xb7ced3,
      )
      box(root, aluminum, x, (base + height(x)) / 2, end, 0.055, height(x) - base, 0.085)
    }
    for (const h of [base, eave, (eave + base) * 0.5])
      box(root, h === base && !shaded ? sill : aluminum, mid, h, end, span, 0.115, 0.12)
    for (const x of [left, right]) box(root, seam, x, eave / 2, end, 0.13, eave, 0.14)
    for (const dir of [-1, 1]) {
      // Tie rods under the pitched glass, visible between the upright bars.
      const chord = Math.hypot(span / 4, rise * 0.5)
      box(root, seam, mid + (dir * span) / 8, eave + rise * 0.25, end, chord, 0.08, 0.08).rotation.z =
        dir * slope
    }
  }
  box(root, aluminum, mid, top + 0.04, z, 0.19, 0.15, depth + 0.16)
}

function vents(root) {
  const wall = face(root, west, 247.175, -half)
  // Eight lights to a sash, with paired open hoppers set proud of the mullions.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.66
    box(wall, seam, x - 2.33, 3.99, 0.06, 0.125, 7.98, 0.15)
    for (const y of [2.82, 7.38]) {
      const bank = group(wall, x, y, 0.34)
      bank.rotation.x = -0.57
      box(bank, 0x91abb7, 0, 0, 0, 4.49, 1.07, 0.047)
      for (const dy of [-0.54, 0.54]) box(bank, aluminum, 0, dy, 0.021, 4.6, 0.075, 0.092)
      for (let j = -4; j <= 4; j++) box(bank, aluminum, j * 0.56, 0, 0.036, 0.041, 1.06, 0.055)
      box(wall, 0x435958, x, y - 0.48, 0.074, 4.51, 0.12, 0.054)
    }
    // Thin header, hinge rail and the lighter backing behind each sash.
    for (const y of [3.38, 6.79]) box(wall, aluminum, x, y, 0.067, 4.59, 0.096, 0.12)
    for (let j = 0; j < 7; j++) {
      box(wall, 0x8c9f9d, x + (j - 3) * 0.62, 6.36, 0.022, 0.04, 0.92, 0.035).rotation.z =
        (j % 2 ? 1 : -1) * 0.72
    }
    // Back braces read faintly through the bright glass.
    for (const dir of [-1, 1]) {
      box(wall, 0x93aaa7, x + dir * 1.14, 4.73, 0.014, 0.057, 4.16, 0.023).rotation.z = dir * 0.57
    }
  }
}

export function greenhouses(root) {
  const { pane, install } = panes(root)
  ranges.forEach(([, , , eave, top], i) => range(root, pane, WC[i + 3], eave, top))
  vents(root)
  range(root, pane, WC[2], 3.52, 5.12, true)
  install()
  // Small projecting air grilles on the outer service elevations.
  for (const [x, z, y, yaw] of [
    [1264.5, 251.5, 2.35, half],
    [1264.5, 254.9, 2.35, half],
    [1248.35, 270.1, 1.94, -half],
    [1248.35, 276.7, 1.94, -half],
    [1248.35, 283.1, 1.94, -half],
    [1254, 285.55, 1.9, 0],
  ]) {
    const g = face(root, x, z, yaw)
    box(g, aluminum, 0, y, 0.23, 1.14, 1.12, 0.46)
    box(g, 0x394749, 0, y, 0.47, 1, 1, 0.06)
    for (let j = -2; j <= 2; j++) box(g, seam, 0, y + j * 0.17, 0.53, 1, 0.057, 0.11).rotation.x = 0.38
  }
}
