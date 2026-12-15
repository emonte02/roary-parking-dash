import { box } from '../../art.js'
import { face } from '../../core-art.js'
import { panel } from './entrance.js'

const rim = 0xe7e2d8,
  shadow = 0x827b71,
  blue = 0x243b59

function exit(g, x, width = 2.15) {
  box(g, shadow, x, 1.23, 0.05, width + 0.32, 2.46, 0.14)
  panel(g, blue, x, 1.19, 0.13, width, 2.38)
  panel(g, 0x121c28, x, 1.15, 0.14, 0.047, 2.3)
  panel(g, 0x969ea2, x, 1.12, 0.15, width - 0.16, 0.067)
  box(g, rim, x, 2.5, 0.21, width + 0.4, 0.15, 0.51)
}

function clerestory(g, x, w, y, h, n) {
  panel(g, 0x374f62, x, y, 0.074, w, h)
  panel(g, 0x536b78, x, y + h * 0.16, 0.09, w, h * 0.6)
  for (let j = 1; j < n; j++) panel(g, rim, x + w * (j / n - 0.5), y, 0.14, 0.073, h)
  panel(g, shadow, x, y + h / 2 - 0.06, 0.14, w, 0.12)
}

function ends(root, s) {
  const front = s > 0 ? 554.4 : 472,
    angle = s > 0 ? 0 : Math.PI
  const g = face(root, 598.25, front, angle)
  const wall = face(root, 598.25, s > 0 ? 552.45 : 477.55, angle)
  for (const x of [-6.7, 6.7]) {
    box(g, rim, x, 2.03, s > 0 ? -0.26 : -0.42, 0.56, 4.06, s > 0 ? 0.46 : 0.65)
    exit(wall, x * 0.78)
  }
  if (s < 0) {
    // Set the loading shutter back behind the shadow of the high hall.
    panel(wall, 0x576473, 0, 1.83, 0.05, 4.4, 3.66)
    for (let j = 1; j < 14; j++) panel(wall, 0x929798, 0, 0.25 * j, 0.07, 4.34, 0.039)
  } else exit(wall, 0)
  box(g, shadow, 0, 4.19, -0.05, 21.5, 0.29, 0.28)
  box(g, rim, 0, 8.22, 0, 38.6, 0.18, 0.37)
  for (let i = -15; i <= 15; i += 3) panel(g, 0xb9b2a6, i, 6.2, 0.016, 0.044, 3.85)
  for (let i = -18; i <= 18; i++) panel(g, 0x344565, i, 11.88, 0.017, 0.046, 6.97)

  const side = face(root, 629.75, s > 0 ? 541.52 : 484.88, (s * Math.PI) / 4 + (s < 0 ? Math.PI : 0))
  clerestory(side, 0, 9.2, 5.32, 2.54, 8)
  exit(side, s * 1.32, 2.6)
  // Rounded window wrapping the stair, beside the oblique pair of doors.
  const corner = face(root, 625.85, s > 0 ? 546.8 : 479.6, Math.PI / 2)
  clerestory(corner, 0, 2.45, 4.48, 4.8, 2)
  for (const [x, z, yaw, length] of [
    [625.7, 477.82, 0.21, 1.42],
    [625.12, 476.37, 0.54, 1.55],
    [624.02, 475.17, 0.98, 1.56],
  ]) {
    const bay = face(root, x, s > 0 ? 1026.4 - z : z, Math.PI / 2 - s * yaw)
    panel(bay, 0x43586a, 0, 4.48, 0.037, length, 4.8)
  }
  const end = face(root, 546.35, s > 0 ? 552.9 : 473.5, angle)
  exit(end, 0, 1.7)
  const spur = face(root, 557.2, s > 0 ? 544.57 : 481.83, s > 0 ? Math.PI / 4 : (Math.PI * 3) / 4)
  box(spur, shadow, 0, 3.62, 0.9, 12, 0.22, 2.2)
  box(spur, rim, 0, 3.82, 0.9, 12.05, 0.22, 2.28)
  exit(spur, 0, 1.8)
  for (const x of [-4.7, 4.7]) box(spur, rim, x, 1.78, 1.73, 0.24, 3.56, 0.24)
}

export function elevations(root) {
  for (const s of [-1, 1]) ends(root, s)
  const office = face(root, 519.35, 486.95, Math.PI)
  clerestory(office, 0, 15.9, 5.45, 1.78, 10)
  clerestory(office, -3.5, 8.7, 1.78, 1.67, 5)
  exit(office, 4.55)
  const annex = face(root, 509.7, 493.45, -Math.PI / 2)
  clerestory(annex, 0, 9.9, 5.45, 1.78, 6)
  exit(annex, -1.5)
  const court = face(root, 542, 500, Math.PI)
  exit(court, 9)
  clerestory(court, -9.3, 10.5, 4.1, 1.4, 7)
  const rear = face(root, 539, 526.25)
  exit(rear, 11)
  clerestory(rear, 12.4, 11.8, 4.1, 1.4, 7)
  for (let i = -16; i <= 4; i += 4) panel(rear, 0xb1a79b, i, 2.89, 0.01, 0.06, 5.73)
  // Deep navy ribbed wall above the lower east roof.
  const high = face(root, 624.4, 513.25, Math.PI / 2)
  for (let j = -28; j <= 28; j++) panel(high, 0x354864, j * 0.51, 14, 0.025, 0.054, 3.17)
  panel(high, 0x58667c, 0, 13.5, 0.04, 2.05, 2.22)
  box(high, rim, 0, 15.28, 0.59, 9.8, 0.16, 1.26)
}
