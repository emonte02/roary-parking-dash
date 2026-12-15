import { box, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'

const iron = 0x45515b,
  enamel = 0x345875,
  aluminum = 0xc5ccca,
  chalk = 0xe8ebe6,
  recess = 0x233443

function plate(p, color, x, y, z, w, h) {
  return mesh(p, labelPanel, color, x, y, z, w, h)
}

// The door leaves are closed. Build out the returns and lintel from the
// wall plane so the service recesses cast a narrow reveal at eye level.
function doors(p, trim, x, z, angle, width, quantity) {
  const frame = face(p, x, z, angle)
  const detail = face(trim, x, z, angle)
  box(frame, recess, 0, 1.13, 0.018, width + 0.13, 2.26, 0.065)
  box(detail, iron, 0, 2.23, 0.1, width + 0.19, 0.1, 0.2)
  for (const side of [-1, 1]) box(detail, iron, (side * (width + 0.08)) / 2, 1.12, 0.091, 0.078, 2.22, 0.18)
  for (let i = 0; i < quantity; i++) {
    const w = width / quantity,
      u = (i - (quantity - 1) / 2) * w
    plate(detail, enamel, u, 1.12, 0.057, w - 0.026, 2.11)
    plate(detail, aluminum, u, 0.165, 0.059, w - 0.046, 0.22)
    const handle = u + (i === 0 ? 1 : -1) * (w / 2 - 0.14)
    box(detail, aluminum, handle, 1.04, 0.11, 0.043, 0.36, 0.105)
    plate(detail, iron, u, 0.584, 0.063, w * 0.64, 0.35)
    for (let n = 0; n < 5; n++) plate(detail, 0x73818a, u, 0.45 + n * 0.065, 0.066, w * 0.6, 0.023)
  }
}

function service(p, trim) {
  // The south elevation has separate pedestrian and wide equipment openings.
  doors(p, trim, 678.45, 702.2, 0, 1.86, 2)
  const g = face(trim, 682.12, 702.2)
  box(p, iron, 682.12, 1.58, 702.23, 3.28, 3.16, 0.086)
  for (let i = 0; i < 14; i++) plate(g, 0xaab4b9, 0, 0.15 + 0.213 * i, 0.081, 3.03, 0.198)
  for (const s of [-1, 1]) box(g, aluminum, s * 1.57, 1.56, 0.112, 0.102, 3.12, 0.15)
  box(g, chalk, 0, 3.28, 0.155, 3.52, 0.34, 0.34)
  box(g, iron, 0, 0.1, 0.102, 3.08, 0.074, 0.086)
  doors(p, trim, 677.3, 689.39, -Math.PI / 2, 1.84, 2)
}

function link(p, trim) {
  // Three separate single doors face the opening on the north side of
  // the southern wing. The counter is on the opposite wall.
  for (const x of [678.22, 680.17, 683.43]) doors(p, trim, x, 684.85, Math.PI, 0.96, 1)
  const hatch = face(trim, 681.08, 681.35)
  box(p, recess, 681.08, 1.61, 681.39, 2.27, 1.35, 0.09)
  for (const x of [-0.55, 0.55]) {
    plate(hatch, 0x31566a, x, 1.61, 0.09, 1.05, 1.21)
    plate(hatch, 0x72969d, x, 2.09, 0.093, 1.05, 0.12)
  }
  box(hatch, aluminum, 0, 2.37, 0.125, 2.47, 0.16, 0.27)
  box(p, 0xb5b9b5, 681.08, 0.918, 681.495, 2.42, 0.095, 0.3)
  for (const x of [679.89, 682.27]) box(hatch, chalk, x - 681.08, 1.63, 0.1, 0.124, 1.38, 0.2)
}

// Compact paired benches at the perimeter leave the gate axes free.
function seats(p, trim, x, z, angle) {
  const row = face(trim, x, z, angle)
  const base = face(p, x, z, angle)
  box(base, 0x355a73, 0, 0.766, 0, 3.49, 0.084, 0.68)
  for (const s of [-1, 1]) {
    box(base, 0x537789, 0, 0.445, s * 0.63, 3.49, 0.083, 0.32)
    box(row, iron, 1.24 * s, 0.37, 0, 0.1, 0.74, 0.24)
    box(row, aluminum, 1.24 * s, 0.366, 0, 0.12, 0.076, 1.48)
    box(row, iron, 1.24 * s, 0.078, 0, 0.125, 0.082, 1.36)
  }
}

export function fixtures(p, trim, front) {
  service(p, trim)
  link(p, trim)
  seats(p, front, 678.48, 670.97, 0)
  seats(p, front, 683.22, 667.39, 0)
  for (const z of [694.87, 699.35]) seats(p, trim, 673.7, z, Math.PI / 2)

  // Narrow wall vents over the north seating.
  const north = face(front, 680.85, 673.5, Math.PI)
  for (const x of [-1.82, 1.82]) {
    plate(north, iron, x, 2.835, 0.018, 1.35, 0.5)
    for (let i = 0; i < 6; i++) plate(north, 0xaab6b9, x, 2.635 + 0.077 * i, 0.025, 1.3, 0.042)
  }
}

export function light(trim, x, z, soffit) {
  box(trim, iron, x, soffit - 0.055, z, 1.41, 0.095, 0.32)
  box(trim, 0xfff4da, x, soffit - 0.125, z, 1.25, 0.055, 0.24)
}
