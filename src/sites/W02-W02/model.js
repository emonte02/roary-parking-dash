import { ExtrudeGeometry, Shape, ShapeGeometry, Vector2 } from 'three'
import { box, combinePanels, group, mesh } from '../../art.js'
import { finishWestTwo } from './finish.js'
import { at, origin, yaw, length, depth, west, east, rear, recess, chamfer } from './plan.js'

const half = depth / 2,
  wall = 0xd5d1bf,
  tin = 0xbdccca,
  lip = 0xdce1db,
  steel = 0x82908c

// Each pitch supplies both the physical canopy and its standing seams.
// Entries give color, ridge limits and the two (depth, height) endpoints.
const roofs = [
  [0x9daaa7, -0.14, length + 0.14, -0.12, 3.48, half, 5.98],
  [0xfcfffd, -0.14, length + 0.14, half, 5.98, depth + 0.12, 3.48],
  // Three shallow sections keep the third-person camera below the low end.
  [tin, 2.35, 15.35, -11.45, 2.86, -7.57, 3.13],
  [tin, 2.35, 15.35, -7.57, 3.13, -3.7, 3.39],
  [tin, 2.35, 15.35, -3.7, 3.39, 0.18, 3.66],
  [0xaabbb8, 15.35, 55.2, -2.22, 2.89, 0.04, 2.89],
  [tin, 55.2, 84.2, -9.67, 4.87, -3.52, 5.62],
  [0xd0dbd7, 55.2, 84.2, -3.52, 5.62, 0.06, 4.9],
  [0xcad7d3, 1.18, 47.35, depth, 3.12, 15.65, 3.12],
  [0xcad7d3, 1.18, 7.85, 15.65, 3.12, 21.32, 3.12],
  [0xaebebb, 47.35, 82.95, 9.44, 4.58, 12.04, 5.22],
]

function sheet(g, color, x, end, z, h, to, top) {
  const angle = Math.atan2(h - top, to - z)
  const width = Math.hypot(to - z, h - top)
  box(g, color, (x + end) / 2, (h + top) / 2 - 0.07, (z + to) / 2, end - x, 0.14, width).rotation.x = angle
}

function post(g, x, z, top) {
  box(g, steel, x, top / 2, z, 0.16, top, 0.16)
}

function rafter(g, x, z, h, to, top) {
  const run = Math.hypot(to - z, top - h)
  const beam = box(g, steel, x, (h + top) / 2 - 0.219, (z + to) / 2, 0.125, 0.18, run)
  beam.userData.detailDistance = 53
  beam.rotation.x = Math.atan2(h - top, to - z)
}

function mainRoof(g, panels) {
  const gable = new ShapeGeometry(
    new Shape([new Vector2(-half, 3.36), new Vector2(half, 3.36), new Vector2(0, 5.91)]),
  )
  for (const sign of [-1, 1]) {
    mesh(panels, gable, wall, sign < 0 ? 0 : length, 0, half).rotation.y = (sign * Math.PI) / 2
  }
  box(g, lip, length / 2, 5.965, half, length + 0.34, 0.07, 0.25)
}

function court(g) {
  // A shallow west shed, a narrow connecting brow and a much higher
  // asymmetrical gable. Keep the wide space under the north eave open.
  box(g, steel, 8.85, 2.69, -11.05, 12.99, 0.19, 0.16)
  for (const x of [2.7, 8.95, 14.98]) {
    post(g, x, -11.05, 2.69)
    rafter(g, x, -11.4, 2.86, 0, 3.65)
  }
  box(g, steel, 35.28, 2.73, -2.14, 39.9, 0.2, 0.12)
  box(g, steel, 69.7, 5.02, -6.5, 28.98, 0.23, 0.19)
  for (const x of [56.05, 63.7, 67.6, 76, 83.78]) {
    post(g, x, -6.5, 5.02)
    rafter(g, x, -9.6, 4.88, -3.52, 5.62)
    rafter(g, x, -3.52, 5.62, 0, 4.91)
    box(g, steel, x, 4.57, -7.05, 0.12, 1.51, 0.11).rotation.x = -0.81
  }
  box(g, lip, 69.7, 4.11, -0.02, 29, 1.37, 0.16)
  box(g, lip, 69.7, 5.61, -3.52, 29.05, 0.06, 0.22)
  box(g, steel, 69.7, 4.74, -9.6, 29.03, 0.24, 0.13)
}

// The southeast roof loses a triangle at the bend of the drive. Cut the
// uphill and downhill sides at the same line instead of boxing in the turn.
function cutSheet(panels, barriers, color, z, h, to, top, end, tip) {
  const run = Math.hypot(to - z, h - top)
  const shape = new Shape([
    new Vector2(47.35, 0),
    new Vector2(end, 0),
    new Vector2(tip, -run),
    new Vector2(47.35, -run),
  ])
  // The walking camera only indexes simple boxes. Follow the actual
  // clipped soffit with close horizontal sections in the barrier index.
  const steps = Math.ceil((to - z) / 0.36)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const right = end + t * (tip - end)
    const height = h + t * (top - h)
    const center = at((47.35 + right) / 2, z + t * (to - z))
    barriers.push([...center, right - 47.35, yaw, height - 0.16, height])
  }
  const metal = new ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false })
  mesh(panels, metal, color, 0, h - 0.14, z).rotation.x = -Math.PI / 2 + Math.atan2(h - top, to - z)
}

function yard(g, panels, barriers) {
  box(g, steel, 24.265, 2.87, 15.55, 46.17, 0.23, 0.18)
  for (const x of [1.45, 7.65, 12.6, 18.5, 24.3, 30.2, 36.1, 41.3, 46.6]) {
    post(g, x, 15.55, 2.87)
    rafter(g, x, depth, 3.12, 15.6, 3.12)
  }
  for (const x of [1.45, 7.65]) post(g, x, 21.04, 3.01)
  box(g, steel, 4.5, 2.89, 21.04, 6.63, 0.2, 0.16)

  cutSheet(panels, barriers, 0xaebebb, 12.04, 5.22, 12.6, 5.36, 82.95, 81.62)
  cutSheet(panels, barriers, 0xcbd6d3, 12.6, 5.36, 15.82, 4.58, 81.62, 74)
  box(g, lip, 64.48, 5.35, 12.6, 34.28, 0.06, 0.21)
  box(g, lip, 65.15, 3.95, 9.51, 35.6, 1.07, 0.14)
  box(g, steel, 60.66, 4.38, 15.65, 26.62, 0.24, 0.17)
  post(g, 82.5, 11.72, 5.02)
  for (const x of [47.55, 51.8, 57.7, 63, 68.2, 73.8]) {
    post(g, x, 15.65, 4.38)
    rafter(g, x, 9.5, 4.59, 12.6, 5.36)
    rafter(g, x, 12.6, 5.36, 15.75, 4.6)
  }
  // Carry the steel channel down the clipped tip, clear of the drive.
  const channel = box(g, steel, 78.44, 4.735, 13.87, 9.68, 0.2, 0.13)
  channel.rotation.order = 'YXZ'
  channel.rotation.y = Math.atan2(3.78, 8.95)
  channel.rotation.z = 0.07
}

export function westTwo(root, plant, rings, mainFaces) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  const panels = group(g)
  const end = length - chamfer
  box(g, wall, end / 2, 1.72, depth / 2, end, 3.44, depth - 2 * recess)
  const short = depth - chamfer
  box(g, wall, end + chamfer / 2, 1.72, (short + recess) / 2, chamfer, 3.44, short - recess)
  // The end wall turns back under the last part of the roof. Close the
  // underside so that the full gable still reads from the parking aisle.
  box(g, wall, end + chamfer / 2, 3.37, short + chamfer / 2, chamfer, 0.14, chamfer)
  box(g, wall, (west + east) / 2, 1.5, (rear + depth) / 2 - recess, east - west, 3, rear - depth)
  for (const pitch of roofs) sheet(g, ...pitch)
  mainRoof(g, panels)
  court(g)
  const barriers = []
  yard(g, panels, barriers)
  const ends = combinePanels(panels)
  finishWestTwo(g, roofs, ends.geometry).userData.barriers = barriers
  panels.remove(ends)
}
