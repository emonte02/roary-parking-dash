import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { box, group, label, labelPanel, mesh, oval } from '../../art.js'
import { concrete, bronze, face, coffers, windowGrid } from '../../core-art.js'
import { glazing } from '../../materials.js'

const frame = 0x433730
const halfTurn = Math.PI / 2

// The banner covers one light of the curtain wall. Keep all three letters
// on one surface so they remain aligned at a grazing angle.
function banner(g) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#a88443'
  ctx.fillRect(0, 0, 192, 1024)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, letter] of [...'FIU'].entries()) {
    const y = 178 + i * 330
    ctx.fillStyle = '#14264a'
    ctx.fillRect(0, y - 116, 192, 232)
    ctx.fillStyle = '#fffbec'
    ctx.font = '900 184px Georgia, serif'
    ctx.fillText(letter, 96, y + 8, 162)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  mesh(g, labelPanel, new MeshBasicMaterial({ map }), 1.81, 11.03, 0.28, 1.71, 13.6).name =
    'PC east FIU banner'
}

function bench(g, x, z) {
  for (const s of [-1, 1]) box(g, frame, x + s * 0.72, 0.28, z, 0.08, 0.56, 0.48)
  box(g, 0x994e39, x, 0.47, z, 2.07, 0.1, 0.52)
  for (const y of [0.67, 0.87]) box(g, 0x873d30, x, y, z - 0.24, 2.07, 0.18, 0.072)
}

// A recessed lobby connects the two stair towers. The opening between
// the bronze leaves keeps the public east-west crossing playable.
export function lobby(root, side) {
  const east = side === 1
  const g = face(root, east ? 1215.25 : 1154.4, 682.25, side * halfTurn)
  const front = east ? 6.45 : 9.12
  box(g, 0x332f2e, 0, 12.64, -0.34, 5.98, 18.56, 0.4)
  windowGrid(g, 0, 11.25, -0.11, 5.96, 16, 3, 8, frame, 0.086)
  box(g, concrete, 0, 18.76, 0.35, 6.06, 1.23, 1.08)
  windowGrid(g, 0, 20.31, -0.2, 5.88, 1.86, 3, 1, bronze, 0.072)
  box(g, concrete, 0, 23.2, 1.37, 6.15, 3.76, 3.6)
  coffers(g, 0, 1.23, 5.9, 2.45, 18.12)
  if (east) banner(g)
  // Portal, sidelights and the transom above the open doors.
  box(g, glazing, 0, 3.07, 0.06, 5.88, 0.61, 0.18)
  for (const y of [2.75, 3.38]) box(g, frame, 0, y, 0.18, 5.94, 0.087, 0.13)
  // The east lobby has two pairs of doors. The inner leaves open
  // parallel to one another on either side of the central mullion.
  const openings = east ? [-1.25, 1.25] : [-1.25]
  for (const s of [-1, 1]) {
    const jamb = (s < 0 ? openings[0] : openings.at(-1)) + s * 1.04
    const edge = s * 2.95
    box(g, glazing, (edge + jamb) / 2, 1.32, 0.04, Math.abs(edge - jamb), 2.55, 0.14)
  }
  if (east) box(g, frame, 0, 1.38, 0.15, 0.34, 2.76, 0.18)
  for (const center of openings)
    for (const s of [-1, 1]) {
      const jamb = center + s * 1.04
      box(g, frame, jamb, 1.38, 0.15, 0.095, 2.76, 0.18)
      const leaf = group(g, jamb, 0, 0.16)
      leaf.rotation.y = s * (east && s * center < 0 ? 0 : 0.32)
      box(leaf, glazing, 0, 1.31, 0.5, 0.075, 2.49, 1)
      for (const y of [0.12, 2.54]) box(leaf, frame, 0, y, 0.5, 0.11, 0.15, 1.08)
      box(leaf, frame, 0, 1.3, 1, 0.095, 2.55, 0.085)
      box(leaf, 0xbb9972, -s * 0.082, 1.21, 0.89, 0.05, 0.45, 0.052)
    }
  box(g, 0x543d36, 0, 0.062, front / 2, 5.82, 0.034, front)
  for (let i = 1; i < front / 0.58; i++) box(g, 0x402d28, 0, 0.081, i * 0.58, 5.82, 0.003, 0.015)
  for (let i = -4; i <= 4; i++) box(g, 0x402d28, i * 0.58, 0.082, front / 2, 0.012, 0.003, front)
  box(g, 0x423835, 0, 2.98, front / 2, 4.92, 0.021, front - 0.23)
  box(g, 0xd1cabc, 0, 3.14, front / 2, 6, 0.27, front)
  box(g, concrete, 0, 3.36, front, 6.2, 1.12, 0.43)
  box(g, concrete, -side * 2.94, 3.35, front / 2, 0.33, 1.1, front)
  for (const z of [front * 0.47, front * 0.73, front - 0.08])
    box(g, concrete, -side * 2.94, 1.5, z, 0.19, 3, 0.22)
  label(g, 'CHARLES E. PERRY BUILDING', -side * 0.28, 3.36, front + 0.224, 4.64, 0.39, 0, null, '#443930')
  for (const z of [2, 5.8]) box(g, 0xfff3d4, 0, 2.956, z, 1.16, 0.038, 0.31)
  if (!east) bench(g, 1.65, 0.48)
  bench(g, -side * 4.58, east ? 3.27 : 6.69)
  // The second seat belongs against the right-hand wall, clear of both doors.
  if (east) {
    bench(g, 4.14, 1.24)
    box(g, 0x203d78, 4.42, 0.56, 9.5, 0.62, 1.12, 0.47)
    box(g, 0x172849, 4.42, 1.13, 9.5, 0.65, 0.13, 0.5)
    box(g, 0xcac1b4, 3.1, 0.52, 9.83, 0.65, 1.04, 0.65)
    box(g, 0xe2d9ca, 3.1, 1.05, 9.83, 0.73, 0.12, 0.73)
    box(g, 0x302d2b, 3.1, 1.115, 9.83, 0.51, 0.02, 0.48)
  }
  // The tall blank sides of the stair towers have a narrow louvered slit.
  const wall = face(root, east ? 1217.91 : 1148.48, east ? 690.5 : 690.1, side * halfTurn)
  for (const y of [4.9, 9.2, 13.5, 17.8, 22.1]) box(wall, 0xbab3a6, 0, y, 0.014, 10.17, 0.037, 0.04)
  const slit = -side * 3.1
  windowGrid(wall, slit, 13.15, 0.03, 1.03, 16.28, 1, 4, frame, 0.05)
  for (const y of [1.66, 5.84]) vent(wall, slit, y, 1.04, 1.6)
  for (const s of [-1, 1]) {
    box(wall, frame, slit + s * 0.38, 3.27, 0.19, 0.065, 0.1, 0.39)
    oval(wall, 0xfff5df, slit + s * 0.38, 3.57, 0.36, 0.22, 0.22, 0.22)
  }
}

function vent(g, x, y, w, h) {
  box(g, 0x302f2d, x, y, 0.066, w, h, 0.14)
  for (let j = -3; j <= 3; j++) box(g, 0x605e58, x, y + (j * h) / 7, 0.157, w, 0.043, 0.09)
}

export function service(root) {
  const g = face(root, 1183.4, 691.5)
  windowGrid(g, 0, 2.23, 0.1, 8.31, 4.4, 6, 2, frame, 0.09)
  box(g, concrete, 0, 4.32, 1.14, 10.02, 0.83, 2.72)
  for (const s of [-1, 1]) {
    box(g, concrete, s * 4.38, 2, 0.37, 0.45, 4, 0.84)
    vent(g, s * 7.05, 3.57, 2.85, 0.84)
    vent(g, s * 10.43, 3.57, 2.85, 0.84)
    vent(g, s * 6, 1.18, 1.32, 2.32)
    box(g, 0x999991, s * 8.5, 1.35, 0.26, 1.5, 2.7, 0.55)
    box(g, bronze, s * 4.54, 4.93, 2.02, 0.27, 0.4, 0.31)
  }
  box(g, frame, -12.7, 2.9, 0.21, 14.7, 0.11, 0.14)
  box(g, frame, -2.43, 5.9, 0.75, 0.15, 2.43, 0.13)
  box(g, frame, 0.12, 7.08, 0.75, 5.22, 0.13, 0.14)
}
