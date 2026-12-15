import * as T from 'three'
import { box, group, label, mesh, navy, white, yellow } from '../../art.js'
import { coping, lift, lobby, stair, top, walls } from './plan.js'
import { screens } from './screens.js'

const sand = 0xe6d9c7,
  shellStone = 0xd1c4b1,
  lip = 0xf2e4cd,
  seam = 0xac987f,
  shadow = 0x28282b,
  steel = 0x89847a
const half = Math.PI / 2

// One instanced profile for the small arches at grade and the broad
// lunettes above the screen. The curved underside is visible on foot.
const curve = new T.Shape()
curve.moveTo(-0.5, 0)
curve.quadraticCurveTo(0, 2, 0.5, 0)
curve.lineTo(0.5, 1.01)
curve.lineTo(-0.5, 1.01)
curve.closePath()
// Only the outside face and curved soffit are exposed. The backs meet
// the opaque recess, and the jambs and header cover the other edges.
function archProfile() {
  const geo = new T.ExtrudeGeometry(curve, { depth: 1, bevelEnabled: false, curveSegments: 10 })
  const { normal } = geo.attributes
  const visible = []
  for (let i = 0; i < normal.count; i += 3) {
    if (normal.getZ(i) > 0.5 || normal.getY(i) < -0.01) visible.push(i, i + 1, i + 2)
  }
  geo.clearGroups()
  return geo.setIndex(visible)
}
const arch = archProfile()
// Backed by dark masonry, the fine bars never show their rear faces.
const bar = new T.PlaneGeometry()

function elevation(root, { x, z, angle }) {
  const p = group(root, x, 0, z)
  p.rotation.y = angle
  return p
}

function upperArcade(root, wall, screen) {
  const { length, bays, shoulder = 0 } = wall
  const p = elevation(root, wall)
  const mid = length / 2
  box(p, sand, mid, 6.8, -0.24, length, 6.66, 0.45)
  screen.field(wall)
  for (const x of [0.18, length - 0.18]) box(p, sand, x, 6.81, 0, 0.36, 6.68, 0.46)
  box(p, shellStone, mid, 3.54, 0, length, 0.3, 0.49)
  box(p, lip, mid, 3.72, 0, length, 0.08, 0.54)
  box(p, sand, mid, 10.17, 0, length, 0.29, 0.52)
  box(p, shadow, mid, 11.43, -0.49, length, 2.5, 0.16)
  box(p, 0xd3c8b7, mid, 10.46, -0.06, length, 0.06, 0.065)
  if (shoulder) box(p, sand, shoulder / 2, 12.01, -0.07, shoulder, 3.46, 0.61)
  const pitch = (length - shoulder) / bays
  for (let i = 0; i <= bays; i++) {
    const x = shoulder + i * pitch
    box(p, sand, x, 11.29, -0.07, 0.66, 1.96, 0.61)
    if (i === bays) break
    mesh(p, arch, sand, x + pitch / 2, 10.31, -0.37, pitch - 0.64, 1.95, 0.6)
    box(p, sand, x + pitch / 2, 12.99, -0.07, pitch - 0.024, 1.48, 0.61)
    for (const u of [0.25, 0.5, 0.75]) box(p, 0xd3c8b7, x + pitch * u, 10.38, -0.06, 0.044, 0.2, 0.055)
  }
  box(p, seam, mid, 13, -0.18, length, 1.46, 0.6)
  box(p, lip, mid, coping - 0.09, -0.04, length + 0.48, 0.18, 0.93)
}

function roofDeck(p) {
  const concrete = 0xb7b6ae
  function slab(x0, z0, x1, z1) {
    box(p, concrete, (x0 + x1) / 2, top - 0.18, (z0 + z1) / 2, x1 - x0, 0.36, z1 - z0)
  }
  // Keep the shared paint on the flat parking strips. The two central
  // scenic lanes descend in opposite directions between those strips.
  slab(1313.25, 702.28, 1393, 708.5)
  slab(1309.25, 708.5, 1396.8, 710.8)
  slab(1307, 710.8, 1396.8, 711.5)
  slab(1307, 711.5, 1397, 729.55)
  slab(1307, 733.4, 1397, 746.95)
  slab(1307, 751.15, 1397, 771.5)
  slab(1310, 771.5, 1393, 777.72)
  for (const [z0, z1, sign] of [
    [729.55, 733.4, -1],
    [746.95, 751.15, 1],
  ]) {
    slab(1307, z0, 1329, z1)
    slab(1377, z0, 1397, z1)
    const ramp = group(p, 1353, top - 1.6, (z0 + z1) / 2)
    ramp.rotation.z = sign * Math.atan(3.2 / 48)
    box(ramp, 0xa7a599, 0, -0.13, 0, 48.12, 0.26, z1 - z0)
    box(ramp, 0xe4bb59, 0, 0.012, 0, 48.12, 0.018, 0.11)
    for (const z of [z0, z1]) box(p, 0x7b766e, 1353, top - 1.7, z, 48.2, 3.4, 0.21)
    box(p, shadow, 1353 - 24 * sign, top - 1.75, (z0 + z1) / 2, 0.15, 3.45, z1 - z0)
  }
  for (const z of [722, 740, 757.8]) {
    box(p, 0xb1ab9f, 1353, top + 0.29, z, 62, 0.58, 0.32)
    box(p, lip, 1353, top + 0.61, z, 62, 0.07, 0.34)
    for (let i = 0; i < 10; i++) box(p, shellStone, 1322 + (62 * i) / 9, top + 0.59, z, 0.49, 1.18, 0.54)
  }
  for (const z of [711.8, 765.1]) {
    box(p, 0xe4bb59, 1352, top + 0.012, z, 58, 0.017, 0.11)
    for (const x of [1322, 1342, 1362, 1382]) {
      box(p, steel, x, top + 3, z + 4.6, 0.12, 6, 0.12)
      box(p, shadow, x, top + 6, z + 4.6, 0.49, 0.12, 0.42)
    }
  }
}

// Flat caps turn the corners. Twin recessed vents and the openwork
// frieze on the long wall return as a single panel on the short wall.
function stairTower(root, screen, x, z, w, d, side, end) {
  box(root, shellStone, x, (stair + 3.28) / 2, z, w, stair - 3.65, d)
  box(root, lip, x, stair - 0.11, z, w + 0.62, 0.22, d + 0.65)
  for (const long of [true, false]) {
    const angle = long ? half * side : end === 1 ? 0 : Math.PI
    const length = long ? d : w
    const x0 = x + (long ? (side * w) / 2 : 0)
    const z0 = z + (long ? 0 : (end * d) / 2)
    const p = elevation(root, { x: x0, z: z0, angle })
    const grille = (u, y, width, height) => {
      screen.grille(
        x0 + Math.cos(angle) * u + Math.sin(angle) * 0.02,
        y,
        z0 - Math.sin(angle) * u + Math.cos(angle) * 0.02,
        angle,
        width,
        height,
      )
    }
    const count = long ? 2 : 1
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count - 0.5) * length
      const width = Math.min(1.85, length / count - 0.74)
      for (const y of [5.08, 8.22, 11.36]) {
        grille(u, y, width, 1.61)
        box(p, seam, u, y + 0.91, 0.025, width + 0.19, 0.058, 0.08)
        box(p, lip, u, y - 0.83, 0.04, width + 0.09, 0.076, 0.15)
      }
    }
    grille(0, 14.47, length - 0.38, 1.94)
    if (long) box(p, seam, 0, 8.4, 0, 0.036, 9.8, 0.04)
    for (const y of [3.56, 6.69, 9.83, 12.97]) box(p, seam, 0, y, 0, length, 0.04, 0.045)
  }
}

function windows(root, y) {
  for (const x of [1314.82, 1317.78]) {
    box(root, 0x475360, x, y, 700.37, 2.39, 2.08, 0.13)
    for (const dx of [-1.18, 1.18]) box(root, 0x222226, x + dx, y, 700.27, 0.078, 2.1, 0.1)
    for (const dy of [-1.02, 0, 1.02]) box(root, 0x222226, x, y + dy, 700.26, 2.4, 0.085, 0.11)
    box(root, 0x222226, x, y, 700.26, 0.1, 2.1, 0.11)
  }
}

function liftTower(root, screen) {
  box(root, 0xdad2c5, 1316.3, (lift + 3.48) / 2, 703.48, 6.6, lift - 3.48, 6.16)
  for (const y of [4.97, 8.11, 11.25, 14.39]) {
    windows(root, y)
    box(root, shadow, 1312.99, y, 704.44, 0.075, 2.13, 1.83)
    screen.grille(1312.93, y - 0.47, 704.44, -half, 1.84, 1.17)
    box(root, seam, 1312.99, y + 1.57, 703.48, 0.035, 0.038, 6.16)
    box(root, seam, 1316.3, y + 1.57, 700.39, 6.6, 0.038, 0.04)
  }
  box(root, lip, 1316.3, lift - 0.08, 703.48, 6.68, 0.16, 6.24)
}

export function upper(roof, g, rise) {
  // Work in campus metres, then cancel the shared cutaway group's origin.
  const root = group(roof, -g.cx, -rise, -g.cz)
  const screen = screens(root)
  roofDeck(root)
  for (const wall of walls) upperArcade(root, wall, screen)
  stairTower(root, screen, 1311, 709.03, 4, 4.92, -1, -1)
  stairTower(root, screen, 1311.63, 774.13, 4.27, 7.74, -1, 1)
  for (const end of [-1, 1]) stairTower(root, screen, 1391.07, g.cz + end * 34, 4.16, 8, 1, end)
  liftTower(root, screen)
  // Step back from each street wall to the inset tower. End the returns
  // below the coping so the caps remain distinct in silhouette.
  const returnHeight = coping - 3.68
  for (const [x, z, width, depth = 0.48] of [
    [1308, 711.2, 2.2, 0.88],
    [1308.25, 771.3, 2.7],
    [1395, 771.3, 4.2],
    [1395, 708.7, 4.2],
  ]) {
    box(root, shellStone, x, 3.5 + returnHeight / 2, z, width, returnHeight, depth)
    box(root, lip, x, coping - 0.09, z, width, 0.18, depth + 0.33)
  }
  screen.finish()
  return top - rise + 0.034
}

function arcade(p, from, to) {
  if (to <= from) return
  const mid = (from + to) / 2
  const n = Math.round((to - from) / 3.15)
  const pitch = (to - from) / n
  box(p, shadow, mid, 2.11, -0.43, to - from, 2.59, 0.16)
  box(p, shellStone, mid, 3.34, -0.04, to - from, 0.33, 0.44)
  box(p, seam, mid, 3.4, 0.19, to - from, 0.072, 0.084)
  box(p, steel, mid, 1.93, -0.17, to - from, 0.047, 0.05)
  for (let j = 0; j <= n; j++) {
    const x = from + j * pitch
    const end = !j || j === n
    box(p, sand, x + (!j ? 0.1 : j === n ? -0.1 : 0), 1.72, -0.015, end ? 0.2 : 0.4, 3.44, 0.43)
    if (j === n) break
    mesh(p, arch, sand, x + pitch / 2, 2.6, -0.23, pitch - 0.38, 0.64, 0.43)
    for (let i = 1; i <= 8; i++)
      mesh(p, bar, steel, x + 0.2 + ((pitch - 0.4) * i) / 9, 1.94, -0.2, 0.052, 2.53)
  }
}

// Keep the lane arrows and low barriers when the camera removes the
// shell. Both gates run two ways. Local +Z points out towards the road.
function portal(base, shell, gate) {
  const angle = gate.face === 'S' ? 0 : half
  const wall = elevation(shell, { ...gate, angle })
  const apron = elevation(base, { ...gate, angle })
  const { width } = gate
  for (const side of [-1, 1]) {
    const x = side * (width / 2 + 0.34)
    box(wall, sand, x, 1.81, -0.04, 0.68, 3.62, 0.86)
    box(wall, navy, x, 0.69, 0.417, 0.61, 1.38, 0.06)
    for (let i = 0; i < 3; i++)
      box(wall, yellow, x, 0.31 + i * 0.32, 0.46, 0.58, 0.135, 0.05).rotation.z = side * 0.33
    box(apron, white, side * (width / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
    const arrow = group(apron, (side * width) / 4, 0.099, 2.49)
    if (side < 0) arrow.rotation.y = Math.PI
    box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
    for (const tip of [-1, 1])
      box(arrow, white, 0.34 * tip, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = tip * 0.65
  }
  box(apron, yellow, 0, 0.093, 1.1, 0.14, 0.022, 6.6)
  box(wall, shellStone, 0, 3.88, 0.03, width + 1.36, 0.86, 1.1)
  box(wall, navy, 0, 3.99, 0.58, width + 1.32, 1, 0.12)
  box(wall, yellow, 0, 4.5, 0.6, width + 1.32, 0.08, 0.22)
  // The inbound chase camera is laterally offset from the gate center.
  label(wall, 'PG1  GOLD GARAGE', gate.offset - 0.43, 3.99, 0.65, 6.3, 0.97, 0, '#092756', '#fffbee')
  for (const side of [-1, 1]) {
    const turn = side * 0.69
    box(wall, 0x00da97, width / 2 - 0.51 + side * 0.15, 3.98, 0.67, 0.51, 0.135, 0.07).rotation.z = turn
  }
  box(wall, 0xf6c73c, -width / 4, 3.99, 0.67, 3.6, 0.08, 0.06)
}

function threshold(base, shell) {
  const { x, z, width, landing } = lobby
  const length = 1320 - x + landing
  const mid = x - landing + length / 2
  box(base, 0xddd5c6, mid, 0.031, z, length, 0.087, width)
  for (const side of [-1, 1]) {
    const edge = z + side * (width / 2 + 0.17)
    box(shell, shellStone, x + 3.17, 1.75, edge, 5.45, 3.5, 0.34)
    box(shell, lip, x + 0.22, 1.75, edge, 0.46, 3.5, 0.34)
    box(shell, 0xffedba, x + 0.22, 2.51, edge, 0.48, 0.34, 0.16)
  }
  box(shell, sand, x + 3.2, 3.3, z, 6.4, 0.42, width + 0.8)
  for (const at of [1.3, 4.45]) box(shell, 0xffefca, x + at, 3.065, z, 0.43, 0.06, 1.2)
  box(shell, seam, 1306.96, 1.47, 707.15, 0.08, 0.91, 0.68)
  box(shell, 0x725746, 1306.91, 1.47, 707.15, 0.05, 0.84, 0.59)
  box(shell, shellStone, 1316.3, 1.74, 704.92, 6.6, 3.48, 5.84)
  for (const u of [1314.82, 1317.78]) {
    box(shell, 0x30383f, u, 1.63, 701.96, 2.39, 2.31, 0.11)
    box(shell, shadow, u, 1.63, 701.89, 0.09, 2.31, 0.06)
  }
}

export function front(base, shell, g) {
  // Continuous low barriers track the shared collision rectangle, with
  // one pedestrian break on the west and two vehicle breaks from g.
  for (const wall of walls) {
    const { face, length } = wall
    const p = elevation(shell, wall)
    const b = elevation(base, wall)
    const gate = g.gates.find((t) => t.face === face)
    const span = face === 'S' || face === 'N' ? g.w : g.h
    const offset =
      face === 'W'
        ? wall.z - g.top
        : face === 'E'
          ? g.bottom - wall.z
          : face === 'S'
            ? wall.x - g.left
            : g.right - wall.x
    let opening
    if (gate) {
      const u = gate.dx ? wall.z - gate.z : gate.x - wall.x
      opening = [u - gate.width / 2, u + gate.width / 2]
      portal(base, shell, gate)
    }
    if (face === 'W') {
      const center = lobby.z - wall.z
      opening = [center - lobby.width / 2, center + lobby.width / 2]
    }
    const spans = opening
      ? [
          [-offset, opening[0]],
          [opening[1], span - offset],
        ]
      : [[-offset, span - offset]]
    for (const [a, end] of spans) {
      if (end > a) {
        const mid = (a + end) / 2
        box(b, shellStone, mid, 0.39, -0.2, end - a, 0.78, 0.4)
        box(b, lip, mid, 0.8, -0.2, end - a, 0.08, 0.47)
        arcade(p, Math.max(0, a), Math.min(length, end))
      }
    }
    for (const [lo, hi] of [
      [-offset, face === 'W' ? opening[0] : 0],
      [length + (face === 'N' ? 6.6 : 0), span - offset],
    ]) {
      if (hi <= lo) continue
      const center = (lo + hi) / 2
      box(p, shellStone, center, 1.75, -0.26, hi - lo, 3.5, 0.46)
      box(p, lip, center, 3.41, -0.1, hi - lo, 0.14, 0.48)
      box(p, seam, center, 1.98, -0.025, 0.034, 2.7, 0.04)
    }
  }
  threshold(base, shell)
  box(shell, seam, 1307.21, 0.061, 774.1, 2.1, 0.12, 3)
  box(shell, shadow, 1306.97, 1.31, 774.1, 0.1, 2.62, 1.67)
  box(shell, lip, 1306.9, 2.72, 774.1, 0.44, 0.15, 2.03)
  box(shell, steel, 1306.9, 1.2, 774.1, 0.067, 2.4, 0.066)
  box(shell, 0xb6aea2, g.cx, 3.62, g.cz, g.w, 0.24, g.h)
  // A shallow lip along the raised inset corners keeps the shell closed
  // above the lower arcade while the roof group is visible.
  for (const [x, z, w, d] of [
    [1310, 705.25, 6, 6.5],
    [1308.25, 774.75, 2.5, 6.5],
    [1395, 705.25, 4, 6.5],
    [1395, 774.75, 4, 6.5],
  ]) {
    box(shell, lip, x, 3.78, z, w, 0.12, d)
  }
}
