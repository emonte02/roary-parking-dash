import { box, group } from '../../art.js'
import { rect } from '../../plan-ring.js'
import {
  courts,
  half,
  joint,
  landing,
  local,
  lowWing,
  origin,
  run,
  site,
  treads,
  upper,
  walls,
  yaw,
} from './plan.js'
import { door, grille, guard, letter, panes, utility } from './finish.js'
import { surface } from './surface.js'

const sand = 0xe3d09a,
  ivory = 0xf1e5c6,
  trim = 0xfffae9,
  roof = 0xe9e6db
const top = 5.7

// Centers along the running axis of each wall. The wider living-room
// sliders occur at different ends on the two sides of the court.
const openings = {
  1: [-13.2, -9.4, -7.6],
  2: [23.2],
  5: [2.6, 4.7, 7.3, 10],
  7: [8.9, 11.1],
  11: [4.4],
  12: [5.1, 7.2],
  13: [1.8, 4, [7.25, 1.8], 10, 12.7],
  14: [3.9, 7.4, 9.8, 12.6],
  15: [16.7],
  16: [15.3, [18.25, 1.8], 21, 23.9, 25.6, 28.4],
  17: [16],
  19: [7.8, 9.7, [12.7, 1.8]],
  21: [-9, -6.2, -4.5, -1.6, [1.1, 1.8], 4.1],
  22: [29],
  23: [[-12.45, 1.8]],
  25: [-18.4, -15.6],
  26: [9.2, 12, 13.7, 16.5, [19.2, 1.8], 22.3],
  27: [-17.7],
  29: [[-14.4, 1.8], -11.4, -9.4],
  30: [8.4, 10.4],
  31: [-11.7],
}
const downpipes = { 13: 5.53, 16: 16.57, 21: -7.55, 26: 20.85, 29: -12.67 }

function elevation(shell, detail, a, b, i) {
  const dx = Math.sign(b[0] - a[0]),
    dz = Math.sign(b[1] - a[1])
  const start = dx ? a[0] : a[1],
    end = dx ? b[0] : b[1],
    dir = dx || dz
  const point = (t, out = 0) => [dx ? t : a[0] - dz * out, dz ? t : a[1] + dx * out]
  const from = (s) => point(start, s),
    to = (s) => point(end, s)
  const bays = openings[i] ?? []
  if (!bays.length) shell.wall(sand, a, b, 0, top)
  else {
    shell.wall(sand, a, b, 0, 0.92)
    shell.wall(sand, a, b, 4.88, top)
    let last = a
    for (const [j, bay] of (dir < 0 ? bays.toReversed() : bays).entries()) {
      const [center, width] = Array.isArray(bay) ? bay : [bay, 1.2]
      const left = center - (dir * width) / 2,
        right = center + (dir * width) / 2
      const l = point(left),
        r = point(right),
        inL = point(left, -0.115),
        inR = point(right, -0.115)
      shell.wall(sand, last, l, 0.92, 4.88)
      shell.wall(0xbea87f, l, inL, 0.92, 4.88)
      shell.wall(0xc9b388, inR, r, 0.92, 4.88)
      shell.flat(0xad946c, [l, r, inR, inL], 4.88, true)
      shell.wall(ivory, inL, inR, 2.18, 3.62)
      for (const level of [0, 1]) {
        const sill = 0.92 + upper * level
        shell.wall(0xffffff, inL, inR, sill, sill + 1.26, panes[(i + j * 3 + level) % 4])
        shell.flat(trim, [inL, inR, point(right, 0.035), point(left, 0.035)], sill)
      }
      last = r
    }
    shell.wall(sand, last, b, 0.92, 4.88)
  }
  // The narrow raised bands wrap the returns, including the blank ones.
  for (const h of [upper, 5.23]) {
    detail.wall(0xa98e67, from(0.012), to(0.012), h - 0.08, h)
    detail.wall(trim, from(0.043), to(0.043), h, h + 0.085)
  }
  detail.wall(trim, from(0.014), to(0.014), top - 0.073, top + 0.018)
  shell.flat(trim, [from(0.014), to(0.014), to(-0.16), from(-0.16)], top + 0.018)
  const t = downpipes[i]
  if (t !== undefined) {
    detail.wall(0xc5ac80, point(t, 0.015), point(t + dir * 0.22, 0.015), 0, 5.35)
    detail.wall(ivory, point(t, 0.075), point(t + dir * 0.135, 0.075), 0, 5.37)
    detail.wall(trim, point(t - dir * 0.12, 0.088), point(t + dir * 0.26, 0.088), 5.02, 5.32)
  }
}

function stair(root, s, court) {
  const { x, z, dx, dz, left, right } = court
  const p = (u, v) => [x + dz * u + dx * v, z - dx * u + dz * v]
  const g = group(root, x, 0, z)
  g.rotation.y = Math.atan2(dx, dz)
  const mid = (right - left) / 2
  box(g, ivory, mid, upper - 0.1, landing / 2, left + right, 0.2, landing)
  box(g, roof, mid, top - 0.145, landing / 2, left + right, 0.29, landing)
  for (const h of [0, upper]) {
    for (const offset of [-left + 0.56, -1.35, right - 0.59]) {
      s.wall(0x9e8766, p(offset - 0.52, 0.06), p(offset + 0.52, 0.06), h + 2.11, h + 2.18)
      s.flat(
        ivory,
        [p(offset - 0.52, 0), p(offset + 0.52, 0), p(offset + 0.52, 0.105), p(offset - 0.52, 0.105)],
        h + 2.18,
      )
      s.wall(0xffffff, p(offset - 0.48, 0.022), p(offset + 0.48, 0.022), h + 0.02, h + 2.12, door)
      const tag = offset > 0 ? offset - 0.66 : offset + 0.5
      s.wall(0x273b4c, p(tag, 0.025), p(tag + 0.16, 0.025), h + 1.36, h + 1.47)
    }
    s.wall(0xffffff, p(-0.68, 0.026), p(0.31, 0.026), h + 0.07, h + 2.12, utility)
    s.wall(0xffedbf, p(0.81, 0.056), p(1.23, 0.056), h + 2.18, h + 2.33)
  }
  // The flights rise toward the doors, with side paths under the gallery.
  const pitch = Math.atan2(upper, run)
  const depth = run / treads
  for (let i = 0; i < treads; i++) {
    box(
      g,
      0xc8beaa,
      0,
      (upper * (i + 1)) / treads - 0.1,
      landing + run - depth * (i + 0.5),
      2 * half,
      0.2,
      depth + 0.009,
    )
  }
  for (const side of [-1, 1]) {
    const edge = side * half
    const end = side < 0 ? -left : right
    s.wall(0xffffff, p(edge, landing), p(edge, landing + run), upper, upper + 1.02, guard, -upper, true)
    s.wall(0xffffff, p(edge, landing), p(end, landing), upper, upper + 1.02, guard, 0, true)
    for (const dy of [-0.08, 1.02]) {
      box(
        g,
        dy < 0 ? ivory : 0x685d4a,
        edge,
        upper / 2 + dy,
        landing + run / 2,
        0.071,
        dy < 0 ? 0.23 : 0.065,
        Math.hypot(run, upper),
      ).rotation.x = pitch
    }
    box(g, 0x685d4a, (edge + end) / 2, upper + 1.02, landing, Math.abs(end - edge), 0.065, 0.075)
  }
}

function grounds(root, s, plant) {
  function path(x, z, u, v, y = 0.035) {
    s.flat(0xd8ceba, rect(x, z, u, v), y)
    const across = u - x > v - z
    for (let q = 1.6; q < (across ? u - x : v - z); q += 1.6)
      s.flat(
        0xb1a895,
        across ? rect(x + q, z, x + q + 0.024, v) : rect(x, z + q, u, z + q + 0.024),
        y + 0.004,
      )
  }
  const [west, center] = joint.point
  const end = (sign) => local(west, center + (sign * joint.width) / 2)
  s.flat(0xd8ceba, [end(-1), end(1), [0, -0.6], [0, -2.2]], 0.035)
  path(0, -2.2, 22.98, -0.6)
  path(14.5, -12.5, 16.1, -1.4, 0.04)
  path(10.9, -1.4, 12.5, 5.1, 0.04)
  path(21.5, -3.5, 23.1, 10.25, 0.04)
  path(22.3, -3.5, 24.8, -1.9, 0.045)
  for (const { x, z, dx, dz, left, right } of courts) {
    const p = (u, v) => [x + dz * u + dx * v, z - dx * u + dz * v]
    s.flat(
      0xc8beab,
      [
        p(-left, 0),
        p(-left, 1.66),
        p(-1.7, 2.65),
        p(-1.2, 4.93),
        p(1.2, 4.93),
        p(1.7, 2.65),
        p(right, 1.66),
        p(right, 0),
      ],
      0.054,
    )
  }
  for (const [kind, u, v, height] of [
    [1, 1, -8, 9.5],
    [1, 5.5, -5.35, 8.5],
    [1, 11.35, -5.65, 7.8],
    [0, 17.55, -7.1, 6.6],
    [1, 19.9, 4.9, 6.7],
    [1, 3.7, -18.7, 10],
    [1, 10.3, 17.1, 9.3],
    [1, 31.9, 17.4, 9.8],
    [0, 17.1, 0.84, 4.6],
  ])
    plant(kind, ...site(u, v), height)
  for (const [x, z] of [
    [1, -6.2],
    [9.7, -5],
    [18.1, -5.8],
    [17.8, 1.5],
    [19.8, 5],
    [2.5, -17.1],
    [7.5, 15.2],
  ]) {
    s.flat(0x887052, rect(x - 1.25, z - 0.64, x + 1.25, z + 0.64), 0.012)
    for (let i = -1; i <= 1; i++) plant(i ? 2 : 3, ...site(x + i * 0.78, z + i * 0.09), i ? 0.86 : 1.16)
  }
  // Condensers sit on their own pads below the sill line.
  for (const [x, z, angle] of [
    [-0.25, 9.2, -Math.PI / 2],
    [2.88, 14.72, 0],
    [15.4, 20.35, 0],
    [24.6, -16.5, Math.PI / 2],
    [33.3, -2.4, Math.PI / 2],
    [21.3, -22, Math.PI],
  ]) {
    const unit = group(root, x, 0, z)
    unit.rotation.y = angle
    box(unit, 0xafa598, 0, 0.07, 0, 1.1, 0.14, 0.89)
    box(unit, 0xc6c4b2, 0, 0.49, 0, 0.91, 0.75, 0.68)
    const point = (d) => [
      x + Math.sin(angle) * 0.35 + d * Math.cos(angle),
      z + Math.cos(angle) * 0.35 - d * Math.sin(angle),
    ]
    s.wall(0xffffff, point(-0.39), point(0.39), 0.19, 0.8, grille)
  }
}

export function apartmentK(root, plant) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  const shell = surface(g)
  const detail = surface(g, shell.material)
  walls.forEach((a, i) => elevation(shell, detail, a, walls[(i + 1) % walls.length], i))
  shell.flat(roof, walls, top)
  const [[x, z], , [u, v]] = lowWing
  box(g, sand, (x + u) / 2, 1.4, (z + v) / 2, u - x, 2.8, v - z)
  box(g, roof, (x + u) / 2, 2.84, (z + v) / 2, u - x + 0.06, 0.12, v - z + 0.07)
  detail.wall(0xffffff, [18.3, 2.93], [17.1, 2.93], 0.92, 2.18, panes[1])
  for (const z of [4.5, 6.65])
    detail.wall(0xffffff, [15.18, z - 0.48], [15.18, z + 0.48], 0.03, 2.15, utility)
  // Wayfinding for the parking row and the sheltered end of the entry walk.
  detail.wall(0xffffff, [0.195, 0.29], [0.195, 1.08], 3.55, 4.49, letter)
  detail.wall(0xffffff, [27.23, -1.67], [27.23, -0.85], 1.21, 2.13, letter)
  for (const entry of courts) stair(g, detail, entry)
  grounds(g, detail, plant)
  shell.build(true)
  detail.build(false)
}
