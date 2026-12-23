import { box, group, label, oval } from '../../art.js'
import { concrete, bronze, face, coffers, windowGrid } from '../../core-art.js'
import { doors } from '../../plazas.js'
import { levels, parapet, porch } from './plan.js'
import { relief } from './relief.js'

const second = levels[1]
const middle = (second * porch.count) / (porch.count + porch.upperCount)
const rail = 0x522c22
function railing(parent, x, z, start, end, run, angle = 0) {
  const g = group(parent, x, start, z)
  g.rotation.y = angle
  const h = end - start,
    slope = -Math.atan2(h, run)
  for (const t of [0.04, 0.5, 0.96]) box(g, bronze, 0, h * t + 0.5, t * run, 0.069, 1.04, 0.069)
  for (const dy of [0.6, 1.01])
    box(g, rail, 0, h / 2 + dy, run / 2, 0.081, 0.078, Math.hypot(run, h) + 0.3).rotation.x = slope
  for (const t of [0, 1]) box(g, rail, 0, t * h + 0.89, t * run, 0.08, 0.27, 0.08)
}

function staircase(root) {
  const p = porch
  const span = p.corner - p.west
  const depth = p.turn - p.toe - p.count * p.tread
  const upperTread = (p.top - p.turn) / p.upperCount
  // Mitred lower run. Make two rectangles on each tread rather than
  // overlaying flights at right angles, which flickers in the distance.
  for (let i = 0; i < p.count; i++) {
    const h = (middle * (i + 1)) / p.count
    const run = p.tread * (p.count - i)
    box(root, 0xd1cdc7, p.west + (span + run) / 2, h / 2, p.toe + (i + 0.5) * p.tread, span + run, h, p.tread)
    box(
      root,
      0xd1cdc7,
      p.corner + run - p.tread / 2,
      h / 2,
      p.turn - (depth + run - p.tread) / 2,
      p.tread,
      h,
      depth + run - p.tread,
    )
  }
  box(root, 0xc3bfb9, p.west + span / 2, middle / 2, p.turn - depth / 2, span, middle, depth)
  for (let i = 0; i < p.upperCount; i++) {
    const h = middle + ((second - middle) * (i + 1)) / p.upperCount
    box(
      root,
      0xccc9c3,
      (p.left + p.right) / 2,
      h / 2,
      p.turn + (i + 0.5) * upperTread,
      p.right - p.left,
      h,
      upperTread,
    )
  }
  for (const x of p.lowerRails) railing(root, x, p.toe, 0, middle, p.count * p.tread)
  for (const z of p.returnRails)
    railing(root, p.corner + p.count * p.tread, z, 0, middle, p.count * p.tread, -Math.PI / 2)
  for (const x of p.upperRails) railing(root, x, p.turn, middle, second, p.top - p.turn)
  for (const x of [p.left - 0.24, p.right + 0.24]) {
    box(root, concrete, x, middle / 2, p.turn, 0.48, middle, 0.9)
    box(
      root,
      concrete,
      x,
      (second + middle) / 2 + 0.46,
      (p.turn + p.top) / 2,
      0.38,
      1.12,
      Math.hypot(p.top - p.turn, second - middle),
    ).rotation.x = -Math.atan2(second - middle, p.top - p.turn)
    box(
      root,
      rail,
      x,
      (second + middle) / 2 + 1.02,
      (p.turn + p.top) / 2,
      0.39,
      0.08,
      Math.hypot(p.top - p.turn, second - middle),
    ).rotation.x = -Math.atan2(second - middle, p.top - p.turn)
  }
  // The western wall bears the name and paired globe lights at the turn.
  const lamp = face(root, 1167.52, 633.48, Math.PI / 2)
  box(lamp, bronze, 0, 3.39, 0.05, 1.52, 1.66, 0.09)
  label(lamp, 'GOALS OF FIU', 0, 3.93, 0.105, 1.22, 0.19, 0, null, '#ddcaa4')
  for (let j = 0; j < 7; j++)
    box(lamp, 0xa29278, 0, 3.64 - j * 0.12, 0.104, 1.09 - 0.2 * (j % 3), 0.021, 0.016)
  for (const s of [-1, 1]) {
    box(lamp, bronze, s * 0.39, 4.56, 0.35, 0.09, 0.1, 0.72)
    box(lamp, bronze, s * 0.39, 4.72, 0.66, 0.14, 0.28, 0.15)
    oval(lamp, 0xffefba, s * 0.39, 5.08, 0.66, 0.285, 0.285, 0.285)
  }
  const name = face(root, 1164.3, 632.76, Math.PI)
  label(name, 'CHARLES E. PERRY BUILDING', 0, 4.6, 0.04, 5.75, 0.35, 0, null, '#332d27')
  // Narrow vertical formwork marks carry down the exposed stair faces.
  for (const x of [1164.3, 1202.5]) {
    const z = x < 1180 ? 632.84 : 633.04
    for (let j = -6; j <= 6; j++) box(root, 0xcac4b8, x + j * 0.45, 12.56, z, 0.014, 25, 0.025)
  }
}

export function entrance(root) {
  const g = face(root, 1183.4, 643.3, Math.PI)
  // The high glass strip is forward of the artwork. Full depth ribs
  // spring off the porch columns to support the projecting waffle slab.
  box(g, concrete, 0, 13.5, -1.47, 31.8, 9.16, 3.1)
  box(g, concrete, 0, 19.03, 0.88, 31.8, 1.62, 7.84)
  windowGrid(g, 0, 20.94, 4.6, 31.8, 2.2, 19, 1, bronze, 0.095)
  box(g, concrete, 0, (22 + parapet) / 2, 0.84, 31.8, parapet - 22, 7.92)
  coffers(g, 0, 2.35, 31.8, 4.7, 18.17)
  coffers(g, 0, -1.94, 31.8, 5.1, 8.97)
  box(g, concrete, 0, second - 0.3, 1.11, 31.8, 0.6, 2.22)
  const lobby = group(g, 0, second, 0)
  windowGrid(lobby, 0, 1.86, -4.19, 31.8, 3.72, 18, 2, bronze, 0.085)
  for (const x of [-9.1, 0, 9.1]) doors(lobby, x, -3.98, 1)
  for (const x of porch.piers) {
    const u = 1183.4 - x
    box(g, concrete, u, 7.06, 0.81, 0.81, 3.83, 2.14)
    box(g, concrete, u, 15.46, 0.59, 0.76, 4.73, 1.25)
    box(g, concrete, u, 16.06, 2.42, 0.79, 0.95, 5.53).rotation.x = -0.69
  }
  // Low parapet and narrow dark cap on the open stretches of gallery.
  for (const [a, b] of [
    [1167.5, porch.left],
    [porch.right, 1199.3],
  ]) {
    box(root, concrete, (a + b) / 2, second + 0.48, porch.top, b - a, 0.96, 0.28)
    box(root, bronze, (a + b) / 2, second + 0.98, porch.top, b - a, 0.06, 0.31)
  }
  relief(g)
  staircase(root)
}
