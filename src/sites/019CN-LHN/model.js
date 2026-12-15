import { box, cyl } from '../../art.js'
import { court, porch, highRoof, lowRoof, shadeRoof, upperMain, upperWest, lounge } from './plan.js'
import { panels, axis, length } from './panels.js'
import { shell, sand, cream, coping, soffit } from './walls.js'
import { paint, sign, flutes, vent } from './finish.js'

const rect = (x, z, w, d) => [
  [x, z],
  [x, z + d],
  [x + w, z + d],
  [x + w, z],
]
const apron = (u1, v1, u2, v2) => [court(u1, v1), court(u1, v2), court(u2, v2), court(u2, v1)]
const circle = (x, z, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    z - r * Math.sin((i * 2 * Math.PI) / n),
  ])

// WalkingMap clips cameras against boxes and cylinders. Use the real
// suspended ceiling, headers and bay soffits to keep the high camera
// below the bridge, even when walking backwards between the piers.
function ceiling(root, color, u, v, width, depth, low) {
  const [x, z] = court(u, v)
  const panel = box(root, color, x, (low + soffit) / 2, z, width, soffit - low, depth)
  panel.rotation.y = Math.PI / 4
}
// Square columns use the same orientation and width for collision and
// rendering. The fluted finish wraps the shaft inside the plain end bands.
function pier(root, s, [x, z], width, h) {
  box(root, sand, x, h / 2, z, width, h, width).rotation.y = Math.PI / 4
  const r = (width + 0.012) * Math.SQRT1_2
  s.sides(
    [
      [x - r, z],
      [x, z + r],
      [x + r, z],
      [x, z - r],
    ],
    (a, b) => s.wall(sand, a, b, 0.11, h - 0.04, flutes),
  )
}

function arcade(root, s) {
  // Paving ends at the common court section x+z=1918. Tool joints continue
  // through the shade and turn at the glazed doorstep on the lounge side.
  const start = -4.5 * Math.SQRT2,
    end = 11 * Math.SQRT2
  s.flat(0xe0d9ce, apron(-8, start, 8, end), 0.087)
  s.flat(0xd6cfc4, apron(8, 10.3, 14.6, 11.5), 0.087)
  for (let u = -5.76; u < 8; u += 3.84) s.flat(0xa59d94, apron(u, start, u + 0.021, end), 0.089)
  for (let v = -5; v < end; v += 3) s.flat(0xafa699, apron(-8, v, 8, v + 0.021), 0.089)
  s.flat(0x67615b, apron(4.9, 2, 6.1, 4.4), 0.092)
  for (const v of [-2, 9.95]) {
    for (const u of [-5.76, -1.92, 1.92, 5.76]) pier(root, s, court(u, v), 0.78, 3.07)
    ceiling(root, sand, 0, v, 15.26, 0.8, 3.05)
    const dir = Math.sign(v)
    s.wall(0xb49a84, court(-7.6 * dir, v + dir * 0.405), court(7.6 * dir, v + dir * 0.405), 3.425, 3.45)
    s.wall(0xffffff, court(-2.5 * dir, v + dir * 0.46), court(2.5 * dir, v + dir * 0.46), 3.025, 3.63, sign)
  }
  ceiling(root, 0xebe6dc, 0, 4, 15.2, 12.66, 3.485)
  for (const [u, v] of [
    [-6.9, -3.58],
    [5, -3.51],
    [-3.7, 11.55],
    [8, 11.4],
  ])
    ceiling(root, cream, u, v, 7.96, 2.12, 3.5)
  const [x, z] = court(0, 4)
  cyl(root, cream, x, 3.27, z, 4.65, 0.48)
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4
    const pos = court(Math.cos(t) * 3.95, 4 + Math.sin(t) * 3.95)
    s.flat(0x74716d, circle(...pos, 0.119, 8), 3.022, true)
    s.flat(0xfffce3, circle(...pos, 0.089, 8), 3.017, true)
  }
}

function approaches(root, s, plant) {
  s.flat(
    0xcac4bb,
    [
      [1070.59, 766.59],
      [1073.41, 769.41],
      [1079.4, 773],
      [1086, 767],
      [1077.5, 761.5],
    ],
    0.086,
  )
  pier(root, s, [1073.8, 765.95], 0.636, 3.25)
  pier(root, s, [1079.25, 772.1], 0.636, 3.25)
  s.block(cream, porch, 3.23, shadeRoof, true)
  box(root, 0xf1ece4, 1078.8, 3.275, 766.85, 7.4, 0.13, 7.3).rotation.y = Math.PI / 4
  for (const [x, z, w, d] of [
    [1049, 813.4, 1.55, 3.65],
    [1054.4, 807.1, 1.6, 2.9],
    [1068.65, 807.1, 2.4, 2.94],
    [1055, 822, 2.3, 1.5],
    [1057.3, 823.6, 3.8, 1.9],
    [1061.1, 825.52, 8, 1.48],
    [1087.2, 823.3, 5, 2.4],
    [1111.6, 772, 3.86, 5.5],
    [1138, 773, 2, 2.1],
  ])
    s.flat(0xd1ccc4, rect(x, z, w, d), 0.087)
  s.flat(0xd1ccc4, apron(11.7, -5.7, 15, -2.3), 0.087)

  // Compact beds follow the lounge glazing and the return of the porch.
  // Leave the central avenue and its tall palms to the common grounds.
  function bed(a, b, width, n) {
    const f = axis(a, b),
      d = length(a, b)
    s.flat(0x665342, [a, b, f(d, width), f(0, width)], 0.06)
    for (let i = 0; i < n; i++) {
      const p = f(((i + 0.5) * d) / n, width * 0.55)
      plant(2, ...p, 0.56 + 0.12 * Math.sin(3 * p[0]))
    }
  }
  for (let i = 0; i < lounge.length - 1; i++) bed(lounge[i], lounge[i + 1], 1.05, 4)
  bed([1119, 791.5], [1127, 791.4], 0.84, 9)
  bed([1130.8, 791.3], [1138.8, 791.2], 0.88, 9)
  bed([1079.7, 773.1], [1084.1, 768.9], 0.8, 6)
  bed([1071.9, 826.1], [1084, 826.42], 0.8, 12)
  plant(0, 1125.6, 793.7, 5.2)
  plant(0, 1135.2, 793.4, 4.65)
  plant(0, 1081.7, 773.6, 4.85)
}

function roofs(s) {
  // Close the raised arc with a flat return behind the window stacks.
  const crown = upperMain.slice(1, 9)
  s.wall(0x878b8a, crown.at(-1), crown[0], highRoof, highRoof + 0.91)
  s.flat(0xb8b8b1, crown, highRoof + 0.91)
  // Coping seen from above with seams along the long direction of each roof.
  for (const [ring, y] of [
    [upperMain, highRoof],
    [upperWest, lowRoof],
  ]) {
    s.sides(ring, (a, b) => {
      const f = axis(a, b),
        w = length(a, b)
      s.flat(coping, [a, b, f(w, -0.2), f(0, -0.2)], y + 0.025)
    })
  }
  for (const [a, b, y] of [
    [[1054, 815], [1082, 815], lowRoof],
    [court(-12, 3), court(10, 3), lowRoof],
    [[1113, 782.3], [1145, 782.3], highRoof],
    [[1088, 760], [1107, 779], highRoof],
  ]) {
    const f = axis(a, b),
      w = length(a, b)
    for (const r of [-4.6, -2.3, 0, 2.3, 4.6])
      s.flat(0x858681, [f(0, r), f(w, r), f(w, r + 0.064), f(0, r + 0.064)], y + 0.014)
  }
  // Half-round screens, with the service equipment set below the lip.
  for (const [x, z, r, heading, y] of [
    [1078, 814, 6.8, -0.34, lowRoof],
    [1103, 781, 6.1, 2.05, highRoof],
  ]) {
    const pt = (a, d) => [x + d * Math.cos(a), z + d * Math.sin(a)]
    for (let i = 0; i < 14; i++) {
      const a = heading + (i * Math.PI) / 14,
        b = heading + ((i + 1) * Math.PI) / 14
      s.wall(cream, pt(b, r), pt(a, r), y, y + 1.63)
      s.wall(0x8a8881, pt(a, r - 0.22), pt(b, r - 0.22), y, y + 1.63)
      s.flat(coping, [pt(a, r), pt(b, r), pt(b, r - 0.22), pt(a, r - 0.22)], y + 1.63)
    }
    const f = axis(pt(heading + Math.PI, r), pt(heading, r))
    s.block(cream, [f(0, -0.2), f(0, 0.18), f(2 * r, 0.18), f(2 * r, -0.2)], y, y + 1.63)
    for (const t of [r - 1.55, r + 1.55]) {
      const ring = [f(t - 1, 0.55), f(t - 1, 3.5), f(t + 1, 3.5), f(t + 1, 0.55)]
      s.block(0xbfc1bb, ring, y, y + 1.3)
      s.wall(0xffffff, f(t - 1, 3.52), f(t + 1, 3.52), y + 0.28, y + 1.18, vent)
      s.flat(0x5b6061, circle(...f(t, 2), 0.71, 12), y + 1.32)
    }
  }
}

export function lakeviewNorth(root, plant, rings, mainFaces) {
  // The original campus used one LH entrance. Keep the generic South
  // fallback unchanged while this hall is assembled independently.
  mainFaces?.add('LH')
  const s = panels(root, paint())
  const bays = panels(root, paint())
  shell(s, bays)
  arcade(root, s)
  approaches(root, s, plant)
  roofs(s)
  s.finish()
  bays.finish(false)
}
