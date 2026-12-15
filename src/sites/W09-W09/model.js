import { metalwork } from './metal.js'
import { box, group, label, labelPanel, mesh } from '../../art.js'
import { east, half, inset, length, north, service, shed, west, yaw } from './plan.js'

const quarter = Math.PI / 2
const siding = 0xeae8df,
  crown = 0xe7ebed,
  westSheet = 0x5e635e,
  eastSheet = 0x81897f,
  trim = 0xc6ccca,
  shadow = 0x434e54,
  concrete = 0xc8c6b9
// The side walls meet the roof inboard of its projecting edge.
const bend = 5.6,
  drip = 9.5,
  wallTop = 3.96 + ((drip - half) * (5.79 - 3.96)) / (drip - bend)

// The five folded sheets are single surfaces with an underside and
// flashed edges. Width follows the slope, ribs run down to the gutters.
function pitch(g, face, color, x, y, u, h, from, to) {
  const angle = Math.atan((h - y) / (u - x))
  const w = Math.hypot(u - x, h - y)
  const slope = group(g, (x + u) / 2, (y + h) / 2, (from + to) / 2)
  slope.rotation.z = angle
  const a = w / 2,
    b = (to - from) / 2
  face(
    slope,
    color,
    [
      [-a, 0, b],
      [a, 0, b],
      [a, 0, -b],
      [-a, 0, -b],
    ],
    2,
    0.92,
  )
  panel(slope, 0x79847e, 0, -0.096, 0, w, to - from).rotation.x = quarter
  for (const s of [-1, 1]) {
    panel(slope, trim, 0, -0.062, s * b, w + 0.02, 0.148).rotation.y = s === 1 ? 0 : Math.PI
  }
}

function roof(g, face) {
  // County 47764 resolves the central gable and the two steeper skirts.
  // The east addition has a separate low roof entirely below their eaves.
  for (const s of [-1, 1]) {
    const end = s > 0 ? length : 0
    const l = -s * half,
      r = s * half
    face(g, siding, [
      [l, wallTop, end],
      [r, wallTop, end],
      [s * bend, 5.79, end],
      [-s * bend, 5.79, end],
    ])
    face(g, siding, [
      [-s * bend, 5.79, end],
      [s * bend, 5.79, end],
      [0, 6.4, end],
    ])
    pitch(g, face, crown, 0, 6.4, s * bend, 5.79, -0.16, length + 0.16)
    pitch(g, face, s < 0 ? westSheet : eastSheet, s * bend, 5.79, s * drip, 3.96, -0.16, length + 0.16)
    box(g, trim, s * drip, 3.9, length / 2, 0.095, 0.17, length + 0.4)
    box(g, trim, s * bend, 5.79, length / 2, 0.086, 0.062, length + 0.36)
  }
  box(g, 0xf3f2eb, 0, 6.4, length / 2, 0.21, 0.055, length + 0.43)
  const { start, end, depth } = shed
  const edge = half + depth,
    low = 2.44 + (0.16 * (3.51 - 2.44)) / (depth + 0.16)
  for (const z of [start, end]) {
    const side = [
      [half, 0, z, 0.65],
      [edge, 0, z, 0.65],
      [edge, low, z],
      [half, 3.51, z],
    ]
    face(g, siding, z === start ? side.reverse() : side)
  }
  face(
    g,
    siding,
    [
      [edge, 0, end, 0.65],
      [edge, 0, start, 0.65],
      [edge, low, start],
      [edge, low, end],
    ],
    2,
  )
  pitch(g, face, 0x7a8077, half, 3.51, edge + 0.16, 2.44, start - 0.1, end + 0.1)
  box(g, trim, edge + 0.16, 2.37, (start + end) / 2, 0.085, 0.16, end - start + 0.26)
}

// Work in the plane of each elevation, with +Z pointing outdoors.
function wall(g, face, start, end, doors) {
  function fill(a, b, low) {
    const contact = low ? 1 : 0.68
    face(g, siding, [
      [a, low, 0, contact],
      [b, low, 0, contact],
      [b, wallTop, 0],
      [a, wallTop, 0],
    ])
  }
  let left = start
  for (const [u, w] of doors) {
    fill(left, u - w / 2, 0)
    fill(u - w / 2, u + w / 2, 2.22)
    const opening = group(g, u, 0, 0)
    panel(opening, shadow, 0, 1.11, -inset, w, 2.22)
    panel(opening, shadow, 0, 2.22, -inset / 2, w, inset).rotation.x = quarter
    for (const s of [-1, 1])
      panel(opening, 0x798582, (s * w) / 2, 1.11, -inset / 2, inset, 2.22).rotation.y = -s * quarter
    const count = w > 1.5 ? 2 : 1
    const leaf = (w - 0.11) / count
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * leaf
      panel(opening, count === 2 ? 0x738894 : 0xaab4b6, x, 1.11, 0.009 - inset, leaf - 0.018, 2.1)
      panel(opening, 0x9da7a5, x, 0.192, 0.02 - inset, leaf - 0.067, 0.19)
      const pull = x + (i === 0 ? 1 : -1) * (leaf / 2 - 0.113)
      box(opening, 0x424c50, pull, 1.044, 0.054 - inset, 0.043, 0.31, 0.087)
      panel(opening, trim, pull, 1.044, 0.1 - inset, 0.027, 0.28)
    }
    for (const s of [-1, 1]) panel(opening, 0x748085, s * (w / 2 + 0.03), 1.12, 0.008, 0.065, 2.24)
    box(opening, 0x879698, 0, 2.255, 0.026, w + 0.15, 0.075, 0.118)
    left = u + w / 2
  }
  fill(left, end, 0)
}

function panel(g, color, x, y, z, w, h) {
  return mesh(g, labelPanel, color, x, y, z, w, h)
}

// The parking-side cover spans the bank of doors. Its shorter counterpart
// on the fence side is the blue patch beside the northeast corner.
function cover(g, x, span, depth, color) {
  const fall = 0.24
  const top = group(g, x, 2.86 - fall / 2, depth / 2)
  top.rotation.x = Math.atan2(fall, depth)
  box(top, color, 0, 0, 0, span, 0.088, Math.hypot(depth, fall))
  box(g, 0x587987, x, 2.56, depth, span + 0.04, 0.15, 0.069)
  panel(g, trim, x, 2.621, depth + 0.037, span + 0.03, 0.032)
  for (const s of [-1, 1]) {
    box(top, trim, s * (span / 2 - 0.04), -0.028, 0, 0.085, 0.126, depth)
    const brace = box(
      g,
      shadow,
      x + s * (span / 2 - 0.19),
      2.46,
      depth * 0.43,
      0.047,
      0.051,
      Math.hypot(depth * 0.86, 0.47),
    )
    brace.rotation.x = -Math.atan2(0.47, depth * 0.86)
  }
}

function cabinet(g, face, x, z, width, depth, height) {
  box(g, 0x949d99, x, height / 2, z, width, height, depth)
  panel(g, 0xc5c7bc, x, height + 0.008, z, width, depth).rotation.x = -quarter
  panel(g, 0x46504e, x, height + 0.018, z, width * 0.83, depth * 0.8).rotation.x = -quarter
  const a = x - width / 2 + 0.08,
    b = x + width / 2 - 0.08
  const low = 0.22 * height,
    high = 0.86 * height,
    front = z + depth / 2 + 0.01
  face(
    g,
    0x596466,
    [
      [a, low, front],
      [b, low, front],
      [b, high, front],
      [a, high, front],
    ],
    1,
    0.39,
  )
}

function equipment(g, face) {
  // Keep the bank short of the parking stripe. Its four bays occupy the
  // central pad, with two smaller units against each side of the gable.
  box(g, concrete, 0, 0.025, length + 1.56, 5.32, 0.125, 3.15)
  for (const s of [-1, 1]) {
    for (const dz of [0.84, 2.29]) cabinet(g, face, s * 1.17, length + dz, 2.25, 1.38, 1.49)
    for (const dx of [4.18, 5.84]) cabinet(g, face, s * dx, length + 0.7, 1.11, 1.09, 0.93)
  }
  // The isolated square on the north lawn has no paved connection.
  box(g, concrete, -7.52, 0.018, -2.6, 2.65, 0.095, 2.65)
  box(g, 0x69736a, -7.52, 0.1, -2.6, 1.08, 0.11, 1.08)
  box(g, shadow, -7.52, 0.167, -2.6, 0.88, 0.052, 0.88)
  cabinet(g, face, -2.96, -0.92, 1.51, 1.05, 1.12)
}

export function painting(root, plant, rings, mainFaces) {
  const g = group(root, north[0], 0, north[1])
  g.rotation.y = yaw
  const { face, install } = metalwork(g)
  roof(g, face)
  const parking = group(g, -half, 0, 0)
  parking.rotation.y = -quarter
  wall(parking, face, 0, length, west)
  const fence = group(g, half, 0, 0)
  fence.rotation.y = quarter
  wall(
    fence,
    face,
    -length,
    0,
    east.map(([z, w]) => [-z, w]),
  )
  const end = group(g)
  end.rotation.y = Math.PI
  wall(
    end,
    face,
    -half,
    half,
    service.map(([x, w]) => [-x, w]),
  )
  const south = group(g, 0, 0, length)
  wall(south, face, -half, half, [])
  box(parking, concrete, 21.12, 0.006, 0.55, 6.05, 0.09, 1.55)
  box(fence, concrete, -1.76, 0.006, 0.68, 2.65, 0.09, 1.82)
  box(end, concrete, 0.62, 0.006, 0.72, 2.05, 0.09, 1.9)
  cover(parking, 21.15, 5.78, 1.32, 0x94a8ac)
  cover(fence, -1.7, 2.57, 1.58, 0x80acc4)
  equipment(g, face)
  install()

  // Compact game wayfinding at the active pair, clear of the side doors.
  box(parking, 0x0a2851, west[1][0], 2.56, 1.359, 2.18, 0.352, 0.045)
  if (typeof document !== 'undefined') label(parking, 'W9  ·  PAINTING', west[1][0], 2.56, 1.386, 2.14, 0.338)
  for (const s of [-1, 1]) {
    box(g, 0xc5c7bd, s * (half + 0.048), 1.93, 0.15, 0.088, 3.86, 0.11)
    box(g, 0xb9bcb4, s * (half + 0.048), 1.93, length - 0.15, 0.088, 3.86, 0.11)
  }
}
