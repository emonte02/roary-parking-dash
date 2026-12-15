import { elevations, sign } from './elevations.js'
import { group, combinePanels, box, cyl, labelPanel, mesh } from '../../art.js'
import { mass, face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { arc, west, east, south, hub, lobby, portal, apron, canopy, rows, wing } from './plan.js'

const pearl = 0xefece6,
  sand = 0xceb397,
  trim = 0xfcfaf6,
  tan = 0xcfad91
const aluminium = 0xacaaa5,
  steel = 0x455566,
  roof = 19.93
const diagonal = Math.PI / 4
const atPortal = (root, u, d, yaw = 0) => face(root, ...portal(u, d), diagonal + yaw)
const atWing = (root, u, d, yaw = 0) => face(root, ...wing(u, d), -diagonal + yaw)

function shell(root, solids) {
  // The two angular ends lap the hub. Keep their caps off the same plane.
  for (const [i, ring] of [west, east, south, hub].entries()) {
    const top = roof - i * 0.012
    mass(solids, ring, -0.04, top - 0.14, sand)
    mass(solids, ring, top - 0.14, top, aluminium)
  }
  const g = atPortal(root, 0, 0)
  // Real box soffits give the walking camera a ceiling to follow, while
  // the sheltered volume below stays off the minimap.
  box(g, 0x887568, -1.55, 3.81, 0.62, 18.35, 0.82, 13.8)
  box(g, sand, -1.55, 11.98, 0.72, 18.35, 15.62, 12.63)
  box(g, aluminium, -1.55, 19.86, 0.72, 18.35, 0.14, 12.63)
  for (const [u, d, side] of [
    [-5.55, 9.28, 1],
    [6.35, 9.28, 1],
    [-8.6, -7.85, -1],
    [3.18, -7.85, -1],
  ]) {
    const mid = d - side * 1.21
    box(g, trim, u, 4.24, mid, 8, 0.18, 2.42)
    box(g, pearl, u, 12.06, mid, 8, 15.46, 2.42)
    box(g, aluminium, u, 19.86, mid, 8, 0.14, 2.42)
  }
  // North side extends a little beyond the squared beam.
  box(g, trim, -1.55, 4.24, 0.62, 18.35, 0.18, 13.9)
  for (const { posts, d } of rows) {
    box(g, tan, (posts[0] + posts.at(-1)) / 2, 3.78, d, posts.at(-1) - posts[0] + 4, 0.78, 0.92)
    for (const u of posts) box(g, tan, u, 1.72, d, 0.85, 3.44, 0.85)
  }
  cyl(g, 0xa8a399, -0.48, 3.37, 0.32, 4.75, 0.18)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    cyl(g, 0x665c55, -0.48 + 3 * Math.cos(a), 3.27, 0.32 + 3 * Math.sin(a), 0.115, 0.029)
  }
  // Low equipment courts read as dark crescents from the aerial camera.
  // Keep the three vents and the small raised covers below the skyline.
  for (const [x, z, r, start] of [
    [1137.8, 823.24, 6.55, 2.84],
    [1109.9, 855.46, 5.96, -2.34],
    [1113.1, 849, 7.37, 2.44],
  ]) {
    mass(solids, arc(x, z, r, start, Math.PI, 16), 19.91, 19.98, 0x706f6b)
    const a = start + Math.PI / 2
    const cover = face(root, x + r * 0.42 * Math.cos(a), z + r * 0.42 * Math.sin(a), Math.PI / 2 - a)
    box(cover, 0xc8c5bb, 0, 20.09, 0, 3.8, 0.24, 2.98)
    box(cover, 0x959997, 0, 20.22, 0.03, 2.22, 0.08, 1.8)
  }
  for (const [x, z] of [
    [1109.4, 847.9],
    [1110.6, 846.75],
    [1111.8, 845.6],
  ]) {
    cyl(root, 0x626465, x, 20.22, z, 0.62, 0.52)
    cyl(root, 0xb6b6b0, x, 20.49, z, 0.66, 0.08)
  }
  // Keep the camera below the outer lip of the bowed west canopy.
  box(root, 0xb0a18b, 1070, 3.38, 865.98, 9.35, 0.12, 7.1)
  mass(solids, canopy, 3.38, 3.7, pearl)
  mass(solids, canopy, 3.7, 3.83, aluminium)
  for (const [x, z] of [
    [1065.7, 863.1],
    [1065.7, 869.2],
    [1070.2, 870.15],
    [1074.45, 869.2],
  ])
    box(root, tan, x, 1.7, z, 0.58, 3.4, 0.58)
}

function walkways(solids) {
  function pave(ring, top = 0.065) {
    mass(solids, ring, -0.02, top, 0xddd5c7)
  }
  pave(apron)
  pave([[1065.1, 862.4], [1076.8, 862.4], [1078.2, 867.5], [1075.4, 867.5], [1075, 870], ...canopy.slice(3)])
  pave([
    [1089, 862.4],
    [1093.1, 862.4],
    [1093.1, 864.5],
    [1100.6, 864.5],
    [1100.6, 866.3],
    [1097.4, 866.3],
    [1089, 865.75],
  ])
  pave(rect(1150.7, 828.6, 1159, 832.5))
  pave(rect(1153.75, 811, 1158.8, 814.85))
  pave([wing(4.4, -8.1), wing(7.55, -8.1), [1135, 866.95], [1133, 865.05]])
}

function door(g, width = 1.98) {
  const half = width / 2
  box(g, steel, 0, 1.47, 0.047, width + 0.2, 2.9, 0.105)
  mesh(g, labelPanel, glazing, 0, 1.47, 0.111, width, 2.73)
  for (const u of [-half, 0, half]) box(g, aluminium, u, 1.48, 0.125, 0.072, 2.81, 0.064)
  for (const y of [0.2, 2.3, 2.85]) box(g, aluminium, 0, y, 0.14, width, y < 1 ? 0.2 : 0.072, 0.05)
  for (const u of [-0.14, 0.14]) box(g, trim, u, 1.16, 0.201, 0.041, 0.47, 0.071)
}

function entrances(root) {
  const g = atPortal(root, 0, 0)
  // Behind the four posts, a curved storefront faces a squared return.
  for (let i = 1; i < lobby.length; i++) {
    const [x, z] = lobby[i - 1],
      [u, v] = lobby[i]
    const panel = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, x - u))
    const width = Math.hypot(u - x, v - z)
    mesh(panel, labelPanel, glazing, 0, 1.7, 0.035, width + 0.025, 3.3)
    box(panel, aluminium, -width / 2, 1.7, 0.07, 0.055, 3.28, 0.076)
    for (const y of [0.24, 2.43, 3.19]) box(panel, aluminium, 0, y, 0.076, width + 0.04, 0.065, 0.063)
  }
  const corner = atPortal(root, -8.98, 7.08)
  mesh(corner, labelPanel, glazing, 0, 1.69, 0.035, 4.18, 3.3)
  for (const u of [-2.06, -0.68, 0.68, 2.06]) box(corner, steel, u, 1.7, 0.091, 0.065, 3.32, 0.084)
  for (const y of [0.31, 1.4, 2.43, 3.25]) box(corner, aluminium, 0, y, 0.095, 4.16, 0.052, 0.052)
  door(atPortal(root, -7.9, 2.2, Math.PI / 2))
  door(atPortal(root, 7.55, 0.7, -Math.PI / 2))
  door(face(root, 1072.45, 862.4))
  door(face(root, 1091.1, 862.4))
  door(face(root, 1157.85, 828.7))
  door(face(root, 1157.1, 814.8, Math.PI))
  door(atWing(root, 5.95, -8.2, Math.PI))
  // Bench set against the east return, out of both door paths.
  for (const v of [-4.8, -2.9]) box(g, steel, 6.83, 0.27, v, 0.5, 0.49, 0.092)
  for (let i = 0; i < 4; i++) box(g, 0x5d655f, 6.63 + i * 0.14, 0.53, -3.85, 0.119, 0.075, 2.14)
  box(g, steel, 7.06, 0.8, -3.85, 0.08, 0.42, 2.14)
  cyl(g, steel, 6.68, 0.51, 4.1, 0.34, 0.91)
  cyl(g, 0x35404b, 6.68, 0.98, 4.1, 0.38, 0.1)
  for (const [u, d, yaw] of [
    [0.45, 7.62, 0],
    [-2.72, -7.98, Math.PI],
  ]) {
    mesh(g, labelPanel, sign(), u, 3.8, d, 5.05, 0.805).rotation.y = yaw
  }
}

export function lakeviewSouth(root, plant) {
  const solids = group(root)
  shell(root, solids)
  elevations(root)
  walkways(solids)
  combinePanels(solids)
  entrances(root)
  // Low planting against the stepped bays. Keep the trunks on the wall
  // side of the curved walk and outside the connectors to the loop.
  for (const [x, z, h] of [
    [1103.9, 865.25, 5.35],
    [1110.45, 873.46, 5.8],
    [1117.4, 881, 5.2],
    [1080.4, 864.93, 5.6],
    [1098.9, 846.4, 5.9],
    [1102, 839.6, 6.2],
    [1135.5, 831.9, 5.36],
  ])
    plant(0, x, z, h)
  for (const [x, z] of [
    [1081.3, 846.9],
    [1093.4, 846.5],
    [1100.1, 847.1],
    [1104, 837.7],
    [1136.4, 831.75],
    [1146.7, 830.05],
    [1162.4, 829.55],
    [1103.2, 864.2],
    [1107, 870.4],
    [1114.8, 878.2],
    [1128.4, 864.8],
  ]) {
    for (let i = -1; i <= 1; i++)
      plant(i === 0 ? 3 : 2, x + 0.83 * i, z + (x > 1102 && z > 860 ? 0.7 * i : 0), 0.85 + 0.18 * i)
  }
}
