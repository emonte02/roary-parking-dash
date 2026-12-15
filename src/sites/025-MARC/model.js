import { box, group, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { approaches } from './approaches.js'
import { elevations } from './elevations.js'
import { arc, lobby, origin, stair, yaw } from './plan.js'

const shell = 0xeeeae1,
  trim = 0xd6d3ca,
  silver = 0xb4b6b2,
  soffit = 0xa6a49c
const ink = 0x253451,
  gold = 0xf5cc74,
  charcoal = 0x42474b
const half = Math.PI / 2
const office = [
  [0, 0],
  [43.9, 0],
  [43.9, 4.9],
  [51.8, 4.9],
  [51.8, 0],
  [66.35, 0],
  [66.35, 21.5],
  [0, 21.5],
]

function doors(g, x, count = 2) {
  const w = count * 0.98
  box(g, charcoal, x, 1.56, 0.09, w + 0.24, 3.12, 0.1)
  box(g, glazing, x, 1.53, 0.16, w, 2.94, 0.055)
  for (let i = 0; i <= count; i++) {
    const u = x + (i - count / 2) * 0.98
    box(g, trim, u, 1.15, 0.22, 0.095, 2.3, 0.09)
    if (i < count) box(g, silver, u + 0.49, 0.96, 0.29, 0.76, 0.052, 0.085)
  }
  for (const y of [0.13, 2.29, 3.03]) box(g, trim, x, y, 0.22, w + 0.18, 0.12, 0.08)
}

function curtain(g, start, end, h, bays, rails) {
  const x = (start + end) / 2,
    w = end - start
  box(g, glazing, x, h / 2, 0.015, w, h, 0.08)
  for (let i = 0; i <= bays; i++) box(g, silver, start + (w * i) / bays, h / 2, 0.08, 0.056, h, 0.092)
  for (const y of rails) box(g, trim, x, y, 0.09, w, 0.065, 0.085)
}

function court(p) {
  mass(p, lobby, 0, 4.14, soffit)
  for (const v of [1.22, 10.75, 20.38]) box(p, shell, 65.7, 2.08, v, 0.7, 4.16, 0.72)
  box(p, shell, 56.07, 2.08, 21.21, 0.48, 4.16, 0.62)
  const entry = face(p, 56.1, 0, half)
  curtain(entry, -44.35, -30.1, 3.55, 12, [0.46, 2.28, 3.37])
  doors(entry, -38.96, 4)
  label(entry, 'MARC', -38.96, 2.67, 0.27, 1.92, 0.65, 0, '#192837', '#ffffff', 'Georgia')
  curtain(entry, -30.1, -0.65, 8.33, 25, [0.46, 2.28, 3.39, 4.73, 5.61, 7.74, 8.24])
  const terrace = face(p, 42.4, 0, -half)
  curtain(terrace, 20.98, 31.85, 8.38, 9, [0.46, 2.28, 3.39, 4.73, 5.61, 7.74])
  doors(terrace, 26.1)
  const lake = face(p, 0, 20.98)
  curtain(lake, 3.65, 42.3, 4.08, 24, [0.45, 2.3, 3.42])
  doors(lake, 7.7)
  const north = face(p, 47.85, 4.9, Math.PI)
  curtain(north, -3.95, 3.95, 20.56, 6, [0.45, 2.3, 3.42, 4.5, 8.28, 12.1, 15.9, 19.6])
  doors(north, 0, 4)
  const service = face(p, 0, 0.65, Math.PI)
  doors(service, -10.4)
  const west = face(p, 0, 0, -half)
  for (const v of [6.7, 12.6, 17.8]) {
    box(west, charcoal, v, 1.24, 0.025, 1.94, 2.48, 0.1)
    box(west, silver, v, 1.17, 0.085, 1.76, 2.34, 0.06)
    box(west, charcoal, v, 0.97, 0.15, 1.48, 0.075, 0.06)
  }
  for (const x of [14, 18, 22, 26, 30, 34, 38, 42]) box(service, glazing, -x, 2.22, 0.05, 3.32, 2.1, 0.12)
  mass(p, rect(42.41, 21, 56.08, 34), 4.08, 8.42, charcoal)
  box(p, trim, 49.25, 8.6, 26.2, 14.15, 0.44, 10.5)
  box(p, ink, 49.25, 8.89, 26.2, 14.28, 0.18, 10.6)
}

function stairway(p) {
  const { toe, run, end, z, half: side, height, count } = stair
  const top = toe - run
  const w = side * 2
  box(p, trim, (top + end) / 2, height - 0.14, z, top - end, 0.28, w)
  box(p, soffit, end - 0.08, height / 2, z, 0.16, height, w)
  for (let i = 0; i < count; i++) {
    const y = (height * (i + 1)) / count
    box(p, trim, toe - (run * (i + 0.5)) / count, y - 0.1, z, run / count + 0.005, 0.2, w)
  }
  // The landing terminates in the glazed end of the escape balcony.
  box(p, shell, end - 0.12, height + 1.98, z, 0.23, 3.96, w)
  box(p, glazing, end + 0.05, height + 1.36, z, 0.13, 2.72, 1.86)
  box(p, silver, end + 0.14, height + 1.22, z, 0.08, 2.44, 0.079)
  box(p, trim, end + 1.05, 8.68, z, 2.4, 0.33, w + 0.25)
  const incline = -Math.atan2(height, run)
  for (const v of [z - side, z + side]) {
    for (const y of [-0.14, 0.58, 1.02]) {
      box(
        p,
        y < 0 ? soffit : charcoal,
        toe - run / 2,
        height / 2 + y,
        v,
        Math.hypot(run, height),
        y < 0 ? 0.3 : 0.065,
        0.09,
      ).rotation.z = incline
      if (y > 0) box(p, charcoal, (top + end) / 2, height + y, v, top - end, 0.062, 0.07)
    }
    for (let i = 0; i <= 6; i++)
      box(p, charcoal, toe - (i * run) / 6, (height * i) / 6 + 0.47, v, 0.065, 1.12, 0.065)
    box(p, charcoal, end + 0.1, height + 0.5, v, 0.065, 1.05, 0.065)
  }
}

function pavilion(p) {
  // Two tangent circular ends form the taper towards the garage doors.
  const turn = Math.acos((9.16 - 6.05) / 7.15)
  const drum = [
    ...arc(47.7, 38.85, 9.16, turn, Math.PI * 2 - turn, 24),
    ...arc(54.85, 38.85, 6.05, -turn, turn, 16),
  ]
  mass(p, drum, 3.43, 4.13, ink)
  elevations(p, drum)
  mass(p, drum, 4.13, 10.58, gold)
  const balcony = [...arc(47.7, 38.85, 11.73, half, 4.27, 15), ...arc(47.7, 38.85, 8.5, 4.27, half, 15)]
  mass(p, balcony, 3.78, 4.08, trim)
  mass(p, balcony, 8.53, 8.98, trim)
  const guard = arc(47.7, 38.85, 11.6, half, 4.27, 15)
  for (let i = 1; i < guard.length; i++) {
    const [x, z] = guard[i - 1],
      [u, v] = guard[i]
    box(p, charcoal, x, 4.57, z, 0.07, 1, 0.07)
    box(p, charcoal, (x + u) / 2, 5.07, (z + v) / 2, Math.hypot(u - x, v - z) + 0.02, 0.09, 0.09).rotation.y =
      Math.atan2(z - v, u - x)
  }
  stairway(p)
}

function tower(p) {
  mass(p, office, 4.1, 21.03, shell)
  mass(p, office, 4.04, 4.1, soffit)
  // Miami-Dade 52653 has a flat center house and a shed roof rising
  // east from it. Only the far eave reaches the 27.44 m high point.
  for (const [x, z, w, d] of [
    [21.96, 10.74, 43.12, 20.62],
    [47.85, 13.04, 8.68, 16.03],
    [59, 10.74, 13.82, 20.62],
  ]) {
    box(p, 0xccccce, x, 21.025, z, w, 0.026, d)
  }
  box(p, trim, 12.1, 22.68, 10.9, 12.64, 3.32, 8.26)
  box(p, 0x848078, 12.1, 24.36, 10.9, 12.78, 0.14, 8.4)
  for (let j = 0; j < 6; j++) box(p, 0x9a978c, 12.1, 24.45, 7.5 + j * 1.36, 12.64, 0.08, 0.075)
  box(p, shell, 47.72, 23.16, 10.79, 9.66, 4.3, 11.64)
  box(p, trim, 47.72, 25.29, 10.79, 9.72, 0.16, 11.72)
  box(p, gold, 56.4, 23.19, 10.79, 7.7, 4.36, 11.64)
  const wedge = group(p, 0, 0, 16.61)
  wedge.rotation.x = -half
  mass(
    wedge,
    [
      [52.55, 25.37],
      [60.25, 25.37],
      [60.25, 27.44],
    ],
    0,
    11.64,
    gold,
  )
  box(p, 0x85817c, 56.4, 26.405, 10.79, 8.06, 0.1, 11.73).rotation.z = Math.atan2(2.07, 7.7)
  for (let i = -1.5; i < 2; i++) {
    const z = 10.79 + i * 2.64
    box(p, charcoal, 60.26, 25.76, z, 0.1, 1.12, 1.96)
    box(p, 0x757368, 60.33, 25.76, z, 0.052, 1.12, 0.044)
  }
}

export function research(root, plant, wings, mainFaces) {
  const p = face(root, ...origin, yaw)
  court(p)
  tower(p)
  pavilion(p)
  approaches(root, plant)
}

// The old landmark pass is still called after the main campus assembly.
export function researchCourt() {}
