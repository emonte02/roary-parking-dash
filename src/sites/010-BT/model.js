import { box, cyl, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { BT, stair, walks } from './plan.js'

const stone = 0xdad2b8,
  cap = 0xe9e6d9,
  trim = 0xbab59f
const frame = 0x232c34,
  rail = 0xadb7b8
const turn = Math.PI / 2

function transom(g, x, y, w, h, leaves) {
  box(g, frame, x, y, 0.023, w + 0.11, h + 0.11, 0.09)
  box(g, glazing, x, y, 0.086, w, h, 0.075)
  for (let i = 0; i <= leaves; i++) box(g, frame, x + w * (i / leaves - 0.5), y, 0.155, 0.074, h, 0.086)
  box(g, frame, x, y + h / 2 - 0.52, 0.15, w, 0.08, 0.1)
  if (leaves === 5) {
    box(g, frame, 0, y + 0.67, 0.159, w, 0.052, 0.082)
    for (const s of [-1, 1]) {
      box(g, frame, s * 1.46, y - 0.46, 0.16, 1.84, 0.05, 0.055)
      box(g, rail, s * 1.34, y - 0.45, 0.19, 0.68, 0.044, 0.074)
    }
    for (const k of [-1, 1]) box(g, frame, x + k * 0.46, y - 0.2, 0.157, 0.06, h - 0.37, 0.09)
    box(g, rail, x + 0.29, y - 0.43, 0.2, 0.038, 0.38, 0.068)
  }
}

function westDoor(g) {
  for (const level of [0, stair.top]) transom(g, 0, level + 1.46, 4.74, 2.9, 5)
  transom(g, -6.76, 2.01, 1.71, 1.7, 2)
  transom(g, -3.93, 2.01, 0.63, 0.85, 1)
  box(g, trim, 7.02, 1.21, 0.061, 1.14, 2.42, 0.12)
  box(g, 0xc9c3ac, 7.02, 1.18, 0.134, 1.06, 2.36, 0.07)
  box(g, frame, 6.69, 1.01, 0.19, 0.21, 0.04, 0.05)
  // Folded blue awning with a smaller projecting gable at the center.
  box(g, 0x2a4768, 0, 6.81, 0.61, 4.98, 0.083, 1.36).rotation.x = 0.49
  box(g, 0x1d304a, 0, 6.46, 1.19, 4.99, 0.21, 0.09)
  for (const s of [-1, 1]) {
    box(g, 0x233953, 0.32 * s, 6.84, 0.72, 0.949, 0.099, 1.11).rotation.z = -s * 0.92
    box(g, frame, 3.06 * s, 6.32, 0.116, 0.44, 0.29, 0.23)
    box(g, 0xffefc7, 3.06 * s, 6.32, 0.245, 0.34, 0.19, 0.06)
  }
  for (let i = 0; i < 10; i++) box(g, 0x1b3049, 0, 6.47 + i * 0.078, 1.25, 1.28 - i * 0.125, 0.099, 0.058)
}

function flight(root) {
  const { toe, run, z, halfWidth, top, steps } = stair
  const end = toe + run
  const pitch = Math.atan2(top, run)
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps
    const w = halfWidth * 2 + Math.max(0, 3 - i) * 0.24
    const x = toe + run * t,
      y = (top * (i + 1)) / steps
    box(root, 0xbcb9ae, x, y - 0.156, z, run / steps + 0.025, 0.3, w)
    box(root, cap, x - 0.018, y - 0.026, z, run / steps + 0.055, 0.054, w + 0.025)
  }
  box(root, trim, (993.4 + end) / 2, top - 0.119, z, 993.4 - end, 0.23, halfWidth * 2)
  box(
    root,
    0xaaa698,
    toe + run / 2,
    top / 2 - 0.13,
    z,
    Math.hypot(run, top),
    0.18,
    halfWidth * 1.89,
  ).rotation.z = pitch
  for (const side of [-1, 1]) {
    const edge = z + side * halfWidth
    for (let i = 0; i <= 4; i++)
      box(root, frame, toe + (run * i) / 4, (top * i) / 4 + 0.48, edge, 0.063, 1.15, 0.063)
    for (const dy of [0.34, 0.66, 1.02]) {
      box(
        root,
        rail,
        toe + run / 2,
        top / 2 + dy,
        edge,
        Math.hypot(run, top) + 0.04,
        0.055,
        0.055,
      ).rotation.z = pitch
      box(root, rail, (993.4 + end) / 2, top + dy, edge, 993.4 - end, 0.055, 0.055)
    }
  }
}

export function buildingTen(root, plant) {
  mass(root, BT[0], 0, 7.1, stone)
  box(root, cap, 1006.37, 7.1, 353.15, 26.02, 0.16, 16.86)
  const west = face(root, 993.4, 353.1, -turn)
  const east = face(root, 1019.34, 353.1, turn)
  for (const g of [west, east]) {
    for (const [width, y] of [
      [12.18, 7.39],
      [4.69, 7.84],
    ]) {
      box(g, stone, 0, y, -0.14, width, 0.55, 0.28)
      box(g, cap, 0, y + 0.27, -0.11, width + 0.055, 0.095, 0.36)
    }
    for (const y of [3.48, 6.78]) box(g, trim, 0, y, 0.014, 16.7, 0.032, 0.034)
  }
  // Pale slab joints and the widened pad at each door sit over the
  // continuous walk. Keep their edges aligned to the game's map.
  for (const [[x, z], , [u, v]] of walks) {
    box(root, 0xdad2c3, (x + u) / 2, 0.011, (z + v) / 2, u - x, 0.045, v - z)
    const across = u - x > v - z
    const cuts = Math.round((across ? u - x : v - z) / 2.35)
    for (let i = 1; i < cuts; i++) {
      box(
        root,
        0xbab3a5,
        x + (u - x) * (across ? i / cuts : 0.5),
        0.035,
        z + (v - z) * (across ? 0.5 : i / cuts),
        across ? 0.021 : u - x,
        0.005,
        across ? v - z : 0.021,
      )
    }
  }
  westDoor(west)
  flight(root)
  transom(east, 0, 1.49, 3.38, 2.89, 4)
  box(east, cap, 0, 3.17, 0.48, 3.84, 0.2, 1.16)
  label(east, 'BT', 2.18, 1.84, 0.07, 0.54, 0.39)
  // Tall recessed panels with alternating salmon strips and round vents.
  for (const s of [-1, 1]) {
    const g = face(root, 1006.37, 353.15 + s * 8.4, s === 1 ? 0 : Math.PI)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 4.28
      box(g, 0xb3a997, x, 3.06, 0.05, 2.25, 4.26, 0.11)
      box(g, 0x888e8a, x, 3.06, 0.12, 2.06, 4.08, 0.052)
      for (const dx of [-1.12, 1.12]) box(g, trim, x + dx, 3.06, 0.124, 0.093, 4.35, 0.24)
      if (i % 4 === 0) {
        box(g, 0xd19d8c, x, 3.46, 0.32, 0.35, 6.92, 0.54)
        cyl(g, cap, x, 6.64, 0.31, 0.61, 0.61).rotation.x = turn
        cyl(g, frame, x, 6.64, 0.632, 0.49, 0.045).rotation.x = turn
        for (let j = -2; j <= 2; j++)
          box(g, 0x605851, x, 6.64 + j * 0.154, 0.662, Math.sqrt(0.9 - 0.1 * j * j), 0.047, 0.08)
      }
    }
    for (const y of [1.42, 2.84, 4.26, 5.68]) box(g, trim, 0, y, 0.009, 25.86, 0.039, 0.03)
  }
  cyl(root, 0xa99780, 986.9, 0.33, 351.55, 0.39, 0.66)
  cyl(root, 0xc6b39d, 986.9, 0.64, 351.55, 0.48, 0.135)
  plant(2, 986.9, 351.55, 0.56, 0.69)
  for (const [x, z, h] of [
    [981.6, 344.75, 8.4],
    [990.25, 346.6, 5.5],
    [1021.3, 340.3, 7.5],
    [1029.2, 353.4, 9.5],
  ])
    plant(1, x, z, h)
  for (const [i, x] of [995.2, 1001.6, 1007.3, 1012.5, 1026.5, 1034.5].entries())
    plant(0, x, 339.68, 8.5 + (i % 3) * 0.6)
}
