import { box, combine, group, labelPanel, mesh } from '../../art.js'
import { courtStone } from '../../materials.js'
import { face } from '../../core-art.js'
import { approach, flights, local, stair, world } from './plan.js'

const paving = 0xe0dacb
const mulch = 0x88604a

// Branch around the inside corner of the long north wing. The four aprons
// fan out on the right of the flights to reach the lower pairs of doors.
const walks = [
  [local(approach.x, approach.z), [-3, 23.1], approach.width],
  [[-3.1, 7.08], [-0.9, 9.7], 1.42],
  [[-1.35, 9.48], [2.62, 11.12], 1.48],
  [[2.05, 10.45], [2.05, 14.12], 1.55],
  [[1.38, 13.96], [7.42, 13.96], 2.1],
  [[-12.15, 15.1], [-2.55, 15.1], 1.52],
  [[-3.1, 17.86], [1.52, 22.45], 1.53],
  [[0.91, 22.2], [10.1, 22.2], 1.55],
]

function paths(root) {
  // A single scored concrete surface. The slight level offsets prevent
  // coincident faces where the branches meet the through path.
  const flat = group(root)
  function pour(g, x, y, z, width, length) {
    mesh(g, labelPanel, paving, x, y, z, width, length).rotation.x = -Math.PI / 2
  }
  for (const [i, [[x, z], [u, v], width]] of walks.entries()) {
    const length = Math.hypot(u - x, v - z)
    const g = face(flat, x, z, Math.atan2(u - x, v - z))
    const y = 0.022 + i * 0.001
    pour(g, 0, y, length / 2, width, length)
  }
  for (const [x, z, dx, dz] of flights) {
    const g = face(flat, x, z, Math.atan2(-dx, -dz))
    pour(g, 0.53, 0.035, -1.35, 3.24, 6.51)
    mesh(g, labelPanel, 0xa89d82, 0.14, 0.039, -stair.wall + 0.23, 1.16, 0.47).rotation.x = -Math.PI / 2
  }
  combine(flat, courtStone).receiveShadow = true
}

function laundry(root) {
  const front = face(root, 7.4, 15, Math.PI)
  for (const x of [0.85, 3]) {
    box(front, 0x978872, x, 1.09, 0.026, 1.09, 2.18, 0.082)
    box(front, 0x495950, x, 1.035, 0.079, 0.95, 2.07, 0.045)
    box(front, 0xe6e5d8, x, 1.53, 0.111, 0.65, 0.72, 0.027)
    box(front, 0x253d42, x, 1.53, 0.133, 0.57, 0.64, 0.027)
    box(front, 0xd8c499, x + 0.34, 1, 0.141, 0.05, 0.3, 0.052)
    box(front, 0xb5a78e, x, 0.051, 0.14, 1.12, 0.09, 0.32)
  }
  box(front, 0xf9f0d4, 2.3, 2.65, 0.075, 4.65, 0.11, 0.16)
  box(front, 0x5a5b52, 1.92, 2.08, 0.077, 0.38, 0.18, 0.16)
  box(front, 0xffebbc, 1.92, 2.04, 0.16, 0.34, 0.11, 0.036)
}

// Wall-mounted conduits, service boxes and ground condensers visible in
// the current Housing view. Keep them on the outer lawn, clear of paths.
function utilities(root) {
  for (const [x, z, angle] of [
    [-21.7, 17.4, -Math.PI / 2],
    [-2.9, 32.75, 0],
    [8.8, 33.8, 0],
    [19.75, 22.2, Math.PI / 2],
    [14.2, 5.7, Math.PI / 2],
  ]) {
    const g = face(root, x, z, angle)
    box(g, 0xbda680, 0, 2.72, 0.094, 0.098, 5.44, 0.1)
    box(g, 0xd6bd93, 0, 2.68, 0.144, 0.27, 0.28, 0.18)
    box(g, 0xaaa699, 0.56, 0.37, 0.53, 0.84, 0.74, 0.72)
    box(g, 0x555952, 0.56, 0.37, 0.9, 0.69, 0.52, 0.026)
    for (const n of [-1, 0, 1]) box(g, 0xa6a79d, 0.56, 0.36 + n * 0.12, 0.924, 0.74, 0.034, 0.03)
  }
}

export function court(root, plant) {
  paths(root)
  laundry(root)
  utilities(root)
  // Keep the north-south view open below the crowns.
  for (const [x, z, kind, height] of [
    [-0.2, 16.6, 0, 5.4],
    [1.25, 24.15, 1, 4.1],
    [8.1, 20.05, 0, 4.25],
    [-6.72, 6.85, 0, 5],
    [-18.35, 4.95, 1, 6.9],
    [-23.18, 19.1, 1, 6.8],
    [17.7, 9.2, 1, 7.1],
    [-6.4, 34.45, 0, 5.85],
    [0.65, 34.57, 0, 5.2],
  ])
    plant(kind, ...world(x, z), height)
  for (const [x, z, w, d] of [
    [-5.97, 6.8, 1.6, 5.7],
    [-1.16, 3.62, 1.14, 5.5],
    [-12.24, 2.52, 6.6, 1.1],
    [-11.91, 17.92, 5, 1.14],
    [-0.28, 16.85, 1.95, 1.7],
    [8.65, 19.91, 4.9, 1.12],
    [4.7, 24.55, 4.6, 0.98],
    [-1.04, 22.5, 1, 3.6],
  ]) {
    box(root, mulch, x, 0.004, z, w, 0.029, d)
    const count = Math.ceil(Math.max(w, d) / 0.78)
    for (let i = 0; i < count; i++) {
      const n = (i + 0.5) / count - 0.5
      const point = world(x + (w > d ? w * n : 0), z + (d > w ? d * n : 0))
      plant(i % 4 ? 2 : 3, ...point, 0.62 + (i % 3) * 0.075)
    }
  }
}
