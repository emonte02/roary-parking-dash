import { ExtrudeGeometry, Group, LOD, Path, Shape } from 'three'
import { box, combinePanels, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import {
  annex,
  approach,
  blocks,
  flights,
  galleries,
  halfWidth,
  origin,
  run,
  site,
  steps,
  upper,
  yaw,
} from './plan.js'

const sand = 0xe3cb98,
  inset = 0xb49c73,
  ivory = 0xf5efcf,
  white = 0xfffbec
const cement = 0xd6cbb6,
  bronze = 0x545548
const roof = 5.76,
  turn = Math.PI / 2

function slab(g, color, [x, z, u, v], low, high) {
  return box(g, color, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)
}

// Thin applied finishes have no collision of their own. The campus panel
// pass can trim individual faces even when two sides share a draw.
function panel(g, color, x, y, z, w, h) {
  return mesh(g, labelPanel, color, x, y, z, w, h)
}

function shell(g) {
  for (const part of blocks) slab(g, sand, part, 0, roof - 0.1)
  slab(g, sand, annex, 0, 2.88)
  slab(g, white, annex, 2.88, 3)
  for (const part of galleries) {
    slab(g, cement, part, upper - 0.16, upper)
    slab(g, inset, part, roof - 0.34, roof - 0.1)
  }
  for (const part of [
    [0, 0, 6.85, 16.5],
    [6.85, 0, 7.15, 5.1],
    [5.3, 16.5, 14, 20.75],
    [6.85, 10.9, 8.8, 12.2],
    [6.85, 12.2, 14, 16.5],
    [2, -7, 18.45, 0],
    [18.45, -1.6, 36.55, 7],
    [14.2, 0, 18.45, 7],
    [12.9, 0, 14.2, 1.75],
    [29.6, 7, 36.55, 11.8],
    [29.7, 11.8, 35.2, 16.95],
  ])
    slab(g, 0xebe9e2, part, roof - 0.1, roof)
}

// Paired sliders sit inside a white frame. The narrow windows and the
// wider bays alternate in different groups on each of the four returns.
function bay(g, far, skyline, x, width, stack, levels) {
  if (stack)
    for (const layer of [g, far, skyline])
      panel(layer, ivory, x, (levels * upper) / 2, 0.018, width + 0.16, levels * upper)
  for (let i = 0; i < levels; i++) {
    const y = i * upper + 1.54
    panel(skyline, 0x263640, x, y, 0.052, width - 0.09, 1.14)
    panel(far, white, x, y - 0.015, 0.044, width, 1.24)
    const shade = (Math.round(Math.abs(x) * 10) + i) % 4
    const w = (width - 0.16) / 2
    panel(g, inset, x, y, 0.028, width + 0.085, 1.32)
    panel(g, white, x, y - 0.015, 0.044, width, 1.24)
    for (const sign of [-1, 1]) {
      const center = x + (sign * (w + 0.047)) / 2
      const glass = shade === 1 && sign === 1 ? 0x59605c : 0x24343b
      for (const layer of [g, far]) panel(layer, glass, center, y - 0.015, 0.052, w, 1.13)
      panel(g, shade === 2 ? 0x616960 : 0x414e51, center, y + 0.46, 0.059, w, 0.18)
    }
    for (const sign of [-1, 1]) {
      panel(g, sign === 1 ? ivory : inset, x + sign * (width / 2 + 0.016), y, 0.068, 0.095, 1.29).rotation.y =
        -sign * turn
    }
    panel(g, white, x, y - 0.64, 0.085, width + 0.07, 0.066)
    panel(g, white, x, y - 0.612, 0.06, width + 0.07, 0.12).rotation.x = -turn
  }
}

// Cast letter on the central pier. The two counters stay open, including
// in a grazing view. It shares the trim draw and needs no sign texture.
function letter(g) {
  const b = new Shape()
  b.moveTo(0, 0)
  b.lineTo(0, 0.63)
  b.lineTo(0.25, 0.63)
  b.bezierCurveTo(0.5, 0.63, 0.51, 0.39, 0.37, 0.33)
  b.bezierCurveTo(0.56, 0.26, 0.51, 0, 0.26, 0)
  b.closePath()
  for (const y of [0.105, 0.375]) {
    const hole = new Path()
    hole.moveTo(0.13, y)
    hole.lineTo(0.25, y)
    hole.bezierCurveTo(0.38, y, 0.38, y + 0.15, 0.25, y + 0.15)
    hole.lineTo(0.13, y + 0.15)
    hole.closePath()
    b.holes.push(hole)
  }
  const profile = new ExtrudeGeometry(b, { depth: 0.066, bevelEnabled: false, curveSegments: 5 })
  mesh(g, profile, 0x65644c, 19.7, 1.63, 7.002)
  panel(g, 0x1d395b, 20.36, 1.56, 7.021, 0.2, 0.12)
}

function elevations(g, trim, far, distant) {
  function wall(x, z, angle, lo, hi, bays, levels = 2) {
    const f = face(trim, x, z, angle),
      simple = face(far, x, z, angle),
      skyline = face(distant, x, z, angle)
    const dir = angle === Math.PI || angle === turn ? -1 : 1
    const mid = (dir * (lo + hi)) / 2
    const w = hi - lo
    const top = levels === 2 ? roof : 3
    for (const y of levels === 2 ? [upper, 5.34] : [2.69]) {
      panel(simple, ivory, mid, y, 0.07, w, 0.11)
      panel(f, inset, mid, y - 0.078, 0.027, w, 0.085)
      panel(f, ivory, mid, y, 0.09, w, 0.106)
      panel(f, white, mid, y + 0.053, 0.047, w, 0.092).rotation.x = -turn
    }
    box(face(g, x, z, angle), white, mid, top + 0.073, -0.055, w + 0.035, 0.16, 0.18)
    for (const [u, width = 1.18, stack = false] of bays)
      bay(f, simple, skyline, dir * u, width, stack, levels)
  }
  // Road facades. The north wall steps south at the inner corner.
  wall(0, -7, Math.PI, 2, 18.45, [[3.9], [6.95, 1.78, true], [9.7], [12.6, 1.18, true], [14.25], [17.05]])
  wall(0, -1.6, Math.PI, 18.45, 36.55, [
    [20.2, 1.78, true],
    [24],
    [26.2, 1.18, true],
    [29.55, 1.78],
    [32.25],
    [35, 1.18, true],
  ])
  wall(18.45, 0, turn, -7, -1.6, [[-3.2]])
  wall(36.55, 0, turn, -1.6, 11.8, [[2], [5.5, 1.18, true], [7.95], [10.8]])
  wall(35.2, 0, turn, 11.8, 16.95, [[12.55], [15.4, 1.18, true]])
  wall(2, 0, -turn, -7, 0, [[-3.8], [-1.05]])
  wall(0, 0, -turn, 0, 16.5, [[1.95], [5, 1.78, true], [7.7], [10.6, 1.18, true], [12.3], [15.1]])
  // Parking front and the single-storey laundry projection.
  wall(0, 16.5, 0, 0, 5.3, [[3.8]])
  wall(0, 20.75, 0, 5.3, 14, [[7.15, 1.78, true], [10.2], [12.2, 1.18, true]])
  wall(14, 0, turn, 12.2, 20.75, [[13.9], [15.85]])
  wall(0, 16.95, 0, 29.7, 35.2, [[33.35]])
  wall(0, 16.95, 0, 25.15, 29.7, [], 1)
  wall(25.15, 0, -turn, 13.6, 16.95, [[16.1]], 1)
  wall(0, 13.6, Math.PI, 25.15, 29.7, [], 1)
  // Inner faces. The blank pier between the window groups carries the
  // raised letter in the sight line from the parking walk.
  wall(0, 7, 0, 14.2, 29.6, [
    [15.85],
    [17.85, 1.18, true],
    [21.45],
    [23.65],
    [26.65, 1.18, true],
    [28.65, 0.89],
  ])
  wall(14.2, 0, -turn, 1.75, 7, [[2.9]])
  wall(0, 12.2, Math.PI, 8.8, 14, [[9.9]])
  wall(29.7, 0, -turn, 11.55, 13.6, [[12.8]])
  letter(trim)
  for (const [x, z, dir] of [
    [2.35, -7, -1],
    [18, -7, -1],
    [31.1, -1.6, -1],
    [8.72, 20.75, 1],
    [4.88, 16.5, 1],
    [30.15, 16.95, 1],
    [14.7, 7, 1],
    [25.28, 7, 1],
  ]) {
    box(trim, 0xb6a57d, x, 2.72, z + 0.103 * dir, 0.106, 5.44, 0.117)
    box(trim, ivory, x, 5.4, z + 0.11 * dir, 0.25, 0.26, 0.19)
  }
}

function door(g, far, x, z, a, levels = 2) {
  const f = face(g, x, z, a),
    simple = face(far, x, z, a)
  for (let i = 0; i < levels; i++) {
    const base = i * upper
    panel(simple, 0x605947, 0, base + 1.08, 0.022, 1.04, 2.16)
    panel(f, 0x665e4e, 0, base + 1.1, 0.018, 1.12, 2.2)
    panel(f, 0xe7dbbe, 0, base + 1.06, 0.026, 1, 2.12)
    panel(f, 0x685e4e, 0, base + 1.04, 0.035, 0.9, 2.08)
    panel(f, 0x393e3f, 0.34, base + 1.02, 0.046, 0.093, 0.26)
    panel(f, 0xcec5b0, 0.29, base + 1, 0.057, 0.17, 0.043)
    panel(f, 0x213b56, -0.32, base + 1.73, 0.05, 0.22, 0.111)
  }
}

function portals(g, far) {
  for (const z of [5.83, 9.16]) door(g, far, 5.55, z, turn)
  for (const x of [7.91, 11.15]) door(g, far, x, -1.45, 0)
  door(g, far, 7.55, 14, Math.PI)
  door(g, far, 16, 0.6, -turn)
  door(g, far, 30.9, 9.55, -turn)
  door(g, far, 30.25, 7, 0)
  door(g, far, 30.25, 11.55, Math.PI)
  door(g, far, 26.75, 13.6, Math.PI, 1)
  door(g, far, 29, 13.6, Math.PI, 1)
}

function stair(g, trim, far, { x, z, dx, dz, left, right }) {
  // Local +X descends. Use matching origins for the treads, edge rails
  // and the two guard returns on either side of the upper opening.
  const a = -Math.atan2(dz, dx)
  const f = face(g, x, z, a),
    edge = face(trim, x, z, a),
    street = face(far, x, z, a)
  const pitch = Math.atan2(upper, run)
  const length = Math.hypot(run, upper)
  // The upper and lower lips line up with the return of the roof band.
  const orientation = dx - dz
  for (const y of [upper, roof]) {
    box(f, ivory, 0.02, y - 0.047, ((right - left) * orientation) / 2, 0.075, 0.104, left + right)
  }
  for (let i = 0; i < steps; i++) {
    const d = ((i + 0.5) * run) / steps
    const y = upper * (1 - i / steps)
    box(f, cement, d, y - 0.102, 0, run / steps + 0.008, 0.204, halfWidth * 2)
    panel(edge, ivory, d + run / steps / 2 + 0.008, y - 0.025, 0, halfWidth * 2, 0.05).rotation.y = turn
  }
  for (const sign of [-1, 1]) {
    const side = sign * halfWidth
    const limit = sign * (sign * orientation < 0 ? left : right)
    // Thin rods merge visually at street distance. Retain the handrail
    // line, both end posts and the full stepped profile.
    box(street, bronze, run / 2, upper / 2 + 1, side, length, 0.065, 0.063).rotation.z = -pitch
    box(street, bronze, 0, upper + 1, (side + limit) / 2, 0.064, 0.065, Math.abs(limit - side))
    for (const t of [0, 1]) box(street, bronze, t * run, upper * (1 - t) + 0.5, side, 0.058, 1.04, 0.058)
    for (const h of [0.13, 0.56, 1]) {
      box(edge, bronze, run / 2, upper / 2 + h, side, length + 0.04, 0.05, 0.049).rotation.z = -pitch
      box(edge, bronze, 0, upper + h, (side + limit) / 2, 0.049, 0.05, Math.abs(limit - side))
    }
    for (let i = 0; i <= 5; i++) {
      const t = i / 5
      box(edge, bronze, t * run, upper * (1 - t) + 0.49, side, 0.046, 1.08, 0.046)
    }
    const intervals = Math.ceil(Math.abs(limit - side))
    for (let p = 1; p <= intervals; p++) {
      box(edge, bronze, 0, upper + 0.52, side + ((limit - side) * p) / intervals, 0.047, 1.04, 0.047)
    }
  }
}

// Enclose the two folded gallery ends without fencing off the walks below.
function returns(g) {
  for (const [x, z, a, w] of [
    [6.85, 10.9, 0, 1.95],
    [8.8, 10.9, -turn, 1.3],
    [12.9, -0.15, -turn, 1.9],
    [12.9, 1.75, 0, 1.3],
  ]) {
    const f = face(g, x, z, a)
    for (const h of [0.13, 0.56, 1]) box(f, bronze, w / 2, upper + h, 0, w, 0.05, 0.049)
    for (const t of [0.5, 1]) box(f, bronze, w * t, upper + 0.52, 0, 0.045, 1.04, 0.045)
  }
}

// Ground condensers and stand-off piping on the road sides, outside
// the walking apron. The front grille faces the lawn.
function utilities(g, trim, far) {
  for (const [x, z, a] of [
    [4.95, -7, Math.PI],
    [11.34, -7, Math.PI],
    [22.6, -1.6, Math.PI],
    [31.05, -1.6, Math.PI],
    [36.55, 3.7, turn],
    [0, 13.6, -turn],
    [5.3, 18.3, -turn],
    [11, 20.75, 0],
  ]) {
    box(face(g, x, z, a), 0xb5ae96, 0, 0.34, 0.56, 0.79, 0.67, 0.78)
    const f = face(trim, x, z, a)
    for (const side of [f, face(far, x, z, a)]) panel(side, 0x575d59, 0, 0.35, 0.956, 0.71, 0.55)
    for (let j = -2; j <= 2; j++) panel(f, 0x9a9b90, j * 0.125, 0.35, 0.963, 0.032, 0.56)
    box(f, inset, 0.36, 0.24, 0.112, 0.48, 0.09, 0.093)
  }
}

function court(g, trim, plant) {
  const { center, end, width } = approach
  for (const part of [
    [center - width / 2, 12.25, center + width / 2, end],
    [5.55, 10.48, 30.9, 12.25],
    [5.55, 5.1, 8.4, 10.48],
    [5.55, 12.25, 8.8, 14],
    [7.15, -1.45, 14.2, 1.75],
    [14.2, -0.2, 16, 1.75],
    [11.67, 1.75, 13.79, 10.48],
    [10.18, 1.75, 11.67, 5.74],
    [8.4, 8.08, 11.67, 10.48],
    [23.55, 8.47, 29.6, 10.48],
    [29.6, 7, 30.9, 10.48],
    [25.15, 12.25, 29.7, 13.6],
  ])
    slab(g, cement, part, -0.01, 0.049)
  for (let z = 12.25; z < end; z += 1.86)
    panel(trim, 0xa69c8c, center, 0.052, z, width, 0.021).rotation.x = -turn
  for (let x = 7; x < 30; x += 2.1) panel(trim, 0xa69c8c, x, 0.052, 11.365, 0.021, 1.77).rotation.x = -turn

  for (const [x, z, w] of [
    [6.93, 7.56, 2.75],
    [7.18, 12.25, 3.25],
    [12.73, 7.65, 2.12],
    [27.4, 12.25, 4.55],
  ]) {
    panel(trim, 0xac9e84, x, 0.055, z, w, 0.023).rotation.x = -turn
  }

  for (const [k, x, z, h] of [
    [1, 16.8, 15.4, 6.3],
    [0, 8.43, 3.25, 4.3],
    [0, 9.43, 6.03, 4],
    [1, 23.1, -4.58, 5.2],
    [1, 9.15, -9.04, 5.6],
    [1, 32.5, 20.55, 6.1],
    [0, -1.25, 3.5, 6.2],
    [0, -1.3, 7.2, 5.9],
  ])
    plant(k, ...site(x, z), h)
  for (const [x, z, n] of [
    [16.3, 14.8, 4],
    [22.85, 15.05, 4],
    [7.98, 3.77, 2],
    [16.7, 8.23, 4],
    [27.4, 18.15, 4],
  ]) {
    for (let i = 0; i < n; i++)
      plant(i === 1 ? 3 : 2, ...site(x + 0.82 * (i - (n - 1) / 2), z + 0.15 * (i % 2)), 0.83 - 0.08 * (i % 3))
  }
}

export function apartmentB(root, plant) {
  const g = face(root, origin[0], origin[1], yaw),
    trim = new Group(),
    far = new Group(),
    distant = new Group()
  shell(g)
  elevations(g, trim, far, distant)
  portals(trim, far)
  utilities(g, trim, far)
  returns(trim)
  for (const flight of flights) stair(g, trim, far, flight)
  court(g, trim, plant)
  // Keep openings, alternating infills, steps and parapets on distant
  // passes. Share a single draw for whichever scale of trim is visible.
  const detail = new LOD()
  detail.position.set(18, 3, 7)
  for (const [layer, range] of [
    [trim, 0],
    [far, 34],
    [distant, 110],
  ]) {
    combinePanels(layer)
    const panels = layer.children.find((child) => child.userData.staticPanels)
    panels.position.copy(detail.position).negate()
    detail.addLevel(new Group().add(panels), range, 0.06)
  }
  g.add(detail)
}
