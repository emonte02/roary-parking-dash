import { box, mesh, labelPanel } from '../../art.js'
import { face } from '../../core-art.js'
import { center, music, theatre, pitch, stage } from './plan.js'

const half = Math.PI / 2
const metal = 0xe8e6df,
  glass = 0x35535b
const gray = 0x7d8686,
  joint = 0xc5bba9,
  sill = 0xece4d7

// Recessed appearance in raking light without a second row of collision
// boxes for panes or moldings. The solid wall remains just behind the glass.
function panel(g, c, x, y, w, h, z = 0.025) {
  return mesh(g, labelPanel, c, x, y, z, w, h)
}

function light(g, x, y, w = 1.25, h = 1.25) {
  panel(g, 0x71695d, x, y, w + 0.14, h + 0.16)
  panel(g, glass, x, y - 0.035, w, h, 0.045)
  panel(g, 0x65858b, x + 0.035, y - 0.1, w - 0.12, h - 0.22, 0.059)
  panel(g, sill, x, y - h / 2 - 0.08, w + 0.17, 0.09, 0.07)
}

function entry(g, x, width = 2.4, base = stage) {
  const y = base + 1.55
  panel(g, 0x5e584d, x, y, width + 0.42, 3.26)
  panel(g, 0x203942, x, y, width, 3.1, 0.045)
  for (const sign of [-1, 1]) {
    panel(g, glass, x + sign * width * 0.24, base + 1.1, width * 0.45, 2.14, 0.062)
    panel(g, metal, x + sign * width * 0.24, base + 1.05, width * 0.37, 0.055, 0.075)
    panel(g, gray, x + (sign * width) / 2, y, 0.09, 3.1, 0.08)
  }
  panel(g, metal, x, y, 0.074, 3.1, 0.085)
  panel(g, gray, x, base + 2.29, width, 0.09, 0.09)
  box(g, metal, x, base + 3.23, 0.19, width + 0.46, 0.13, 0.44)
}

export function arcadeWall(g, { side, start, bays, wall, height }) {
  const inside = face(g, side * wall, start, -side * half)
  const out = face(g, -side * 2, start, -side * half)
  const len = bays * pitch
  panel(out, joint, (side * len) / 2, height - 0.56, len, 0.048)
  for (let j = 0; j <= bays; j++) {
    const x = side * j * pitch
    const diamond = panel(out, 0xa89781, x, height - 1.02, 0.38, 0.38, 0.035)
    diamond.rotation.z = Math.PI / 4
    if (j === bays) continue
    const at = x + side * 0.5 * pitch
    if (j === 3 || j === bays - 3) entry(inside, at, 2.16)
    else if (j % 3 !== 1) light(inside, at, stage + 1.54, 0.94, 0.95)
  }
  box(g, 0xcabda7, -side * 1.72, 0.36, start + len / 2, 0.6, 0.72, len + 0.65)
  box(g, 0xf4efe3, -side * 1.72, 0.73, start + len / 2, 0.64, 0.08, len + 0.69)
  // Narrow contact line against the shaded soffit.
  panel(inside, 0xa59886, (side * len) / 2, height - 1.07, len, 0.28)
  const head = face(g, 0, start, Math.PI)
  for (const x of [3.6, 8.85]) light(head, -side * x, 2.14, 1, 1.05)
  panel(head, 0xbeb29f, -side * 6.4, 0.48, 9.6, 0.96)
  panel(head, joint, -side * 6.4, 3.76, 9.6, 0.06)
}

export function elevations(root) {
  const east = face(root, ...center, music),
    west = face(root, ...center, theatre)
  const hall = face(east, 9.85, 0, -half)
  const house = face(west, -9.7, 0, half)
  // The larger of the two high boxes has five clerestory openings
  // above the silver connector. Both door groups face into the drum.
  for (const g of [hall, house]) {
    for (const x of [-3, 0, 3]) entry(g, x)
    box(g, 0xadada9, 0, 4.28, 0.75, 11.7, 0.23, 1.56)
    panel(g, joint, 0, 6.63, 15.9, 0.08)
  }
  for (let j = -2; j <= 2; j++) light(hall, j * 2.82, 13.18, 1.2, 1.25)
  panel(hall, joint, 0, 11.45, 15.9, 0.1)
  const angled = face(east, 9.55, -21.45, -half)
  for (let i = -1; i <= 1; i++) light(angled, i * 2.53, 7.95, 1.1, 1.18)
  const north = face(east, 0, -40.9, Math.PI)
  for (let x = 17; x <= 38; x += 3) light(north, -x, 2.1, 1.18, 0.92)
  const side = face(east, 13.5, -67.4, half)
  for (let i = 0; i < 8; i++) light(side, -(i + 0.5) * pitch, 2.06, 0.96, 0.98)
  // Breaks between the service court, chamfered auditorium and low dock.
  const south = face(east, 0, 10.6)
  for (const y of [4.8, 10.1, 15.75]) panel(south, joint, 31.36, y, 37.1, 0.09)
  entry(south, 16, 2.1, 0)
  const rear = face(east, 0, 12.4)
  entry(rear, 40.5, 2, 0)
  for (const x of [36, 48, 51, 54]) panel(rear, gray, x, 2.4, 1.36, 1.15)
  const dock = face(east, 52, -25.1, Math.PI)
  panel(dock, 0x575b5a, 0, 1.88, 5.25, 3.76)
  panel(dock, gray, 0, 1.8, 4.87, 3.6, 0.045)
  for (let i = 1; i < 9; i++) panel(dock, 0x646767, 0, i * 0.4, 4.87, 0.035, 0.06)
  box(dock, sill, 0, 4, 0.46, 5.55, 0.16, 0.95)
  const end = face(east, 59, 0, half)
  for (const y of [2.2, 7.7]) for (let x = -1; x <= 1; x++) panel(end, gray, x * 2.66, y, 2, 1.42)
  const yard = face(east, -53.4, 0, -half)
  for (let i = 0; i < 5; i++) light(yard, -16 + i * 3, 2.15, 0.96, 0.98)
  for (const z of [8, 16, 24]) {
    panel(yard, joint, z, 3.5, 0.1, 7)
    panel(yard, gray, z + 2.5, 5, 2.1, 1.32)
  }
  entry(face(east, -48, -18.8, Math.PI), 0, 2.2, 0)
  entry(face(east, -47, 32.6), 0, 2.1, 0)
  const fly = face(west, -42.35, 0, -half)
  for (const y of [6, 12.2, 17.55]) panel(fly, joint, 0, y, 21.28, 0.1)
  for (const z of [-6, 0, 6]) box(west, 0x94877b, -36, 19.04, z, 1.55, 0.16, 2.48)
}
