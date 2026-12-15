// The three CASE outbuildings have a common construction but separate
// solids. Keep the two gaps and the open delivery aisle behind the row.
import { box, label, labelPanel, mesh } from './art.js'
import { face } from './core-art.js'
import { shedA } from './sites/008A-8A/plan.js'
import { shedB } from './sites/008B-8B/plan.js'
import { shedC } from './sites/008C-8C/plan.js'

const frame = 0xe8e3d5,
  steel = 0x747f85,
  seam = 0xb0aa9e
function store(root, { x, z, code }) {
  const g = face(root, x, z, Math.PI)
  box(g, 0xcec8b9, 0, 1.29, 0, 3.06, 2.56, 4.27)
  box(g, 0x96968c, 0, 0.134, 0, 3.12, 0.239, 4.31)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) box(g, frame, 1.51 * s, 1.34, 2.11 * j, 0.121, 2.48, 0.12)
    // Fine seams sit on the opaque side panels. Instance just the visible faces.
    for (let i = -6; i <= 6; i++)
      mesh(g, labelPanel, seam, 1.534 * s, 1.32, i * 0.29, 0.028, 2.32).rotation.y = (s * Math.PI) / 2
    box(g, steel, 1.57 * s, 2.5, 0, 0.089, 0.153, 4.49)
    const roof = box(g, 0xa7b2b8, s * 0.79, 2.62, 0, 1.61, 0.09, 4.51)
    roof.rotation.z = -s * 0.142
    box(g, frame, s * 0.79, 2.6, 2.246, 1.61, 0.15, 0.063).rotation.z = roof.rotation.z
    box(g, frame, s * 1.04, 1.278, 2.177, 0.106, 2.24, 0.115)
    box(g, 0xa0a69f, s * 0.486, 1.239, 2.154, 0.957, 2.074, 0.029)
    for (let j = 1; j <= 4; j++) box(g, seam, s * j * 0.191, 1.258, 2.183, 0.024, 2.05, 0.042)
    for (const h of [0.39, 1.98]) box(g, steel, s * 0.912, h, 2.212, 0.154, 0.075, 0.069)
    box(g, 0x414b4f, s * 0.086, 1.19, 2.248, 0.05, 0.23, 0.093)
  }
  box(g, steel, 0, 2.748, 0, 0.104, 0.056, 4.55)
  box(g, frame, 0, 2.341, 2.173, 2.17, 0.142, 0.119)
  box(g, 0x414b4f, 0, 1.237, 2.174, 0.026, 2.1, 0.036)
  // Low folded caps close the gables under the existing shade roof.
  for (const side of [-1, 1]) {
    box(g, frame, 0, 2.578, side * 2.15, 1.91, 0.098, 0.062)
    box(g, steel, 0, 2.53, side * 2.188, 0.62, 0.15, 0.038)
    for (const dh of [-0.045, 0, 0.045]) box(g, seam, 0, 2.53 + dh, side * 2.214, 0.63, 0.018, 0.032)
  }
  label(g, code, 0.393, 1.765, 2.219, 0.466, 0.253)
}

export function caseYard(root, plant) {
  for (const unit of [shedA, shedB, shedC]) store(root, unit)
  const concrete = 0xc2bdb1
  box(root, concrete, 1136.42, 0.018, 255.72, 15.26, 0.077, 13.18)
  box(root, concrete, 1126.31, 0.013, 257.51, 5.06, 0.075, 2.63)
  for (let i = 0; i < 4; i++) box(root, 0x9c998e, 1130.43 + i * 3.82, 0.059, 255.72, 0.026, 0.006, 13.15)
  for (const v of [251.14, 256.63, 259.49]) box(root, 0x9c998e, 1136.42, 0.059, v, 15.25, 0.006, 0.028)
  // The large crowns seen over the western return leave a view down
  // the service alley, with trunks off the parking lane.
  plant(1, 1127.21, 246.42, 9.12)
  plant(1, 1127.9, 253.28, 8.53)
  for (const v of [251.34, 252.37, 254.18, 255.13]) plant(2, 1127.44, v, 0.93)
}
