import { ExtrudeGeometry, Shape } from 'three'
import { box, group, label, mesh, navy, white, yellow } from '../../art.js'
import { coping, faces, lift, stair, top } from './plan.js'
import { roofDeck } from './roof.js'
import { screens } from './screens.js'

const sand = 0xf0daca
const limestone = 0xf6e6d2
const reveal = 0xab8d77
const recess = 0x292932
const rail = 0x83817d

// One intrados profile, scaled separately for the low grilles, the three
// entrance scallops and the wider lunettes above the screen wall.
const shape = new Shape()
shape.moveTo(-0.5, 0)
shape.quadraticCurveTo(0, 2, 0.5, 0)
shape.lineTo(0.5, 1.42)
shape.lineTo(-0.5, 1.42)
shape.closePath()
const arch = new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 10 })

function arcade(p, a, b, count) {
  const length = b - a,
    center = (a + b) / 2,
    pitch = length / count
  box(p, recess, center, 2.03, -0.4, length, 3.1, 0.1)
  box(p, 0x12171c, center, 2.77, -0.32, length, 1.14, 0.08)
  box(p, rail, center, 1.52, -0.16, length, 0.054, 0.08)
  box(p, sand, center, 3.58, -0.16, length, 0.52, 0.5)
  for (let i = 0; i < count; i++) {
    const x = a + (i + 0.5) * pitch
    const span = pitch - 0.66
    mesh(p, arch, sand, x, 2.44, -0.31, span, 0.68, 0.4)
    for (const s of [-1, 1]) box(p, sand, x + (s * (pitch - 0.33)) / 2, 1.69, -0.15, 0.33, 3.38, 0.48)
    for (let j = 1; j < 12; j++) {
      const u = j / 12 - 0.5,
        h = 1.89 + 0.68 * (1 - 4 * u * u)
      box(p, rail, x + u * span, 0.61 + h / 2, -0.2, 0.045, h, 0.05)
    }
    if (i % 3 === 0) {
      box(p, reveal, x - pitch / 2 + 0.1, 2.91, 0.14, 0.24, 0.34, 0.16)
      box(p, white, x - pitch / 2 + 0.1, 2.94, 0.23, 0.19, 0.22, 0.055)
    }
  }
}

function opening(base, shell, u, width, accent) {
  const apron = group(base, u),
    header = group(shell, u)
  // A single clear span under the three arch heads. No post or bollard
  // between the lanes. The cutaway keeps the threshold and turn arrows.
  for (const s of [-1, 1]) {
    const post = s * (width / 2 + 0.32)
    box(header, limestone, post, 2.13, -0.28, 0.64, 4.26, 0.94)
    box(header, accent, post, 1.9, 0.22, 0.55, 2.93, 0.08)
    box(header, yellow, post, 0.73, 0.29, 0.35, 1.42, 0.16)
    box(header, white, post, 1.19, 0.38, 0.36, 0.13, 0.03)
    box(apron, white, s * (width / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
    const arrow = group(apron, (s * width) / 4, 0.099, 2.49)
    if (s < 0) arrow.rotation.y = Math.PI
    box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
    for (const side of [-1, 1])
      box(arrow, white, side * 0.34, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = side * 0.65
    // Lighting in the soffit makes the transition visible from under the sign.
    box(header, 0xffedc3, 3 * s, 3.465, -2, 1.8, 0.055, 0.26)
  }
  box(apron, yellow, 0, 0.093, 1.1, 0.14, 0.022, 6.6)
  for (const x of [-1, 0, 1]) mesh(header, arch, limestone, (x * width) / 3, 3.46, 0.09, width / 3, 0.6, 0.47)
  // Bridge the short reveal between the arch heads and the soffit.
  box(header, 0xb3a794, 0, 3.65, -0.18, width + 0.08, 0.3, 0.56)
  box(header, navy, 0, 4.72, 0.32, width + 1.3, 1.05, 0.52)
  box(header, accent, 0, 5.27, 0.32, width + 1.36, 0.12, 0.66)
  // Keep the name over the inbound lane inside the portrait chase view.
  label(header, 'PG2   BLUE GARAGE', 1.72, 4.74, 0.61, 6.82, 0.96, 0, '#092756')
  box(header, 0xc8473b, -width / 4, 4.76, 0.61, 0.82, 0.74, 0.07)
  box(header, white, -width / 4, 4.76, 0.66, 0.58, 0.14, 0.04)
  box(header, 0x2cc794, width / 4, 4.26, 0.59, 1.2, 0.1, 0.055)
}

export function front(base, shell, g, accent) {
  for (const { face, x, z, angle, end, left, right } of faces(g)) {
    const wall = group(base, g.cx + x, 0, g.cz + z)
    const p = group(shell, g.cx + x, 0, g.cz + z)
    p.rotation.y = wall.rotation.y = angle
    function sill(a, b) {
      const mid = (a + b) / 2
      box(wall, 0xc7b6a2, mid, 0.31, -0.18, b - a, 0.62, 0.42)
      box(wall, limestone, mid, 0.62, -0.18, b - a, 0.12, 0.49)
    }
    const gate = g.gates.find((t) => t.face === face)
    if (gate) {
      const center = (gate.z - g.cz) * gate.dx - (gate.x - g.cx) * gate.dz,
        a = center - gate.width / 2,
        b = center + gate.width / 2
      sill(-end, a)
      sill(b, end)
      arcade(p, left, a, face === 'E' ? 3 : 17)
      if (b < right) arcade(p, b, right, 9)
      opening(wall, p, center, gate.width, accent)
    } else {
      sill(-end, end)
      arcade(p, left, right, face === 'W' ? 15 : 18)
    }
  }
}

function elevation(p, { left, right, bays }, field) {
  const span = right - left,
    mid = (left + right) / 2
  box(p, sand, mid, 7.34, -0.23, span, 7.1, 0.58)
  box(p, reveal, mid, 3.76, 0.08, span, 0.12, 0.29)
  box(p, limestone, mid, 3.87, 0.11, span, 0.15, 0.37)
  const columns = Math.round((span - 4.2) / 3.2)
  for (let j = 0; j < 8; j++) {
    const y = 4.43 + j * 0.81
    for (let i = 0; i < columns; i++) {
      const x = left + 2.1 + ((i + (j % 2 ? 0.25 : 0.75)) * (span - 4.2)) / columns
      field(p, x, y, 0.075, 0.91, j === 1 || j === 5)
    }
  }
  // Recessed safety rails behind the shallow upper arches.
  const pitch = (span - 5) / bays
  box(p, recess, mid, 11.7, -0.54, span, 1.96, 0.12)
  box(p, sand, mid, 13.03, -0.64, span, 1.35, 0.1)
  for (const y of [10.94, 11.13]) box(p, rail, mid, y, -0.19, span, 0.047, 0.055)
  for (let i = 0; i < bays; i++) {
    const x = mid + (i + 0.5 - bays / 2) * pitch
    mesh(p, arch, sand, x, 10.82, -0.58, pitch - 2.18, 1.74, 0.64)
    for (const s of [-1, 1]) box(p, sand, x + (s * (pitch - 1.09)) / 2, 12.05, -0.26, 1.09, 2.52, 0.64)
  }
  for (const s of [-1, 1]) box(p, sand, mid + s * (span / 2 - 1.25), 12.05, -0.26, 2.5, 2.52, 0.64)
  box(p, sand, mid, 13.42, -0.25, span, 0.42, 0.62)
  box(p, reveal, mid, 13.59, 0, span, 0.13, 0.49)
  box(p, limestone, mid, coping - 0.09, -0.27, span + 0.1, 0.18, 1.21)
}

function towers(p, field) {
  function shaft(x, z, w, d, h) {
    const frame = group(p, x, 0, z)
    box(frame, sand, 0, h / 2, 0, w, h, d)
    box(frame, 0xbea28a, 0, 0.36, 0, w + 0.08, 0.72, d + 0.08)
    for (const y of [3.08, 6.2, 9.32, 12.45, h - 0.26]) box(frame, reveal, 0, y, 0, w + 0.04, 0.053, d + 0.04)
    box(frame, limestone, 0, h - 0.1, 0, w + 0.64, 0.2, d + 0.64)
    return frame
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const sw = side < 0 && end > 0
      const x = side * (sw ? 40.75 : 40.5),
        z = end * (sw ? 32 : 33.05)
      const w = sw ? 8.3 : 4.05,
        d = sw ? 4.22 : 7.88
      const tower = shaft(x, z, w, d, stair)
      // Turn the arcade in at the last pier. The narrow stair face
      // is set back behind this return, distinct from the long end wall.
      box(p, sand, side * 43.59, 6.84, end * 30.07, 2.82, 13.68, 0.84)
      box(p, limestone, side * 43.59, 13.71, end * 30.07, 3.02, 0.18, 1.05)
      if (!sw) {
        box(p, sand, side * 38.29, 6.8, end * 35.19, 0.58, 13.6, 3.6)
        box(p, limestone, side * 38.29, 13.71, end * 36.7, 0.58, 0.18, 1.21)
      }
      const outside = group(tower, (side * w) / 2)
      outside.rotation.y = (side * Math.PI) / 2
      const endFace = group(tower, 0, 0, (end * d) / 2)
      if (end < 0) endFace.rotation.y = Math.PI
      for (const y of [1.8, 4.92, 8.04, 11.16, 14.27]) {
        for (const u of [-1, 1]) {
          field(outside, u * (sw ? 0.96 : 1.81), y, 0.024, 1.39)
          field(endFace, u * (sw ? 2.04 : 0.94), y, 0.024, 1.34)
        }
      }
    }
  }
  // Wide southwest stair with the higher, paired-window elevator next to it.
  box(p, sand, -37.85, 6.76, 35.35, 3.5, 13.52, 2.7)
  box(p, sand, -32.2, 6.79, 35.44, 0.42, 13.58, 3.12)
  const core = shaft(-35.4, 35.4, 5.96, 3.12, lift)
  for (const y of [1.81, 4.93, 8.05, 11.17, 14.29])
    for (const s of [-1, 1]) {
      box(core, 0x51453e, s * 1.36, y, 1.57, 2.35, 2.2, 0.18)
      for (const j of [-1, 1]) box(core, 0x334451, s * 1.36 + j * 0.55, y, 1.68, 1.01, 2, 0.07)
      box(core, rail, s * 1.36, y + 0.4, 1.74, 2.21, 0.065, 0.06)
    }
}

export function upper(roof, g, rise) {
  const p = group(roof, 0, -rise, 0)
  const field = screens(p)
  box(p, 0xa69c8e, 0, 3.67, 0, g.w - 0.7, 0.34, 60.98)
  for (const s of [-1, 1]) box(p, 0xa69c8e, 0, 3.67, 33.67 * s, 76.92, 0.34, 6.37)
  for (const side of faces(g)) {
    const wall = group(p, side.x, 0, side.z)
    wall.rotation.y = side.angle
    elevation(wall, side, field)
  }
  towers(p, field)
  field.install()
  roofDeck(p)
  return top - rise + 0.045
}
