import { box, group } from '../../art.js'
import { center, halfLength as x, halfDepth as z } from './plan.js'

const wall = 0xb6b7ac,
  base = 0x696e6a,
  roof = 0x65737a,
  fold = 0xa5afad,
  reveal = 0x444e51,
  edging = 0xd4d4c9

// The north hardstand is the likely working side. The leaf finish and
// fittings are estimates. Stop the landing before the shared driving mask.
function threshold(g) {
  const door = 0.42,
    half = 1.07,
    back = -z + 0.17
  box(g, 0xa09d91, 0, -0.007, -z - 1.175, 9.1, 0.124, 2.35)
  box(g, 0xbdbab1, door, 0.06, -z - 0.1, 2.34, 0.1, 0.54)
  box(g, reveal, door, 1.166, back, 2 * half, 2.14, 0.04)
  box(g, wall, door, 2.405, -z + 0.085, 2 * half, 0.37, 0.17)
  box(g, edging, door, 2.226, -z, 2.36, 0.085, 0.21)
  for (const side of [-1, 1]) {
    const jamb = door + side * half,
      edge = side * x,
      leaf = door + side * half * 0.5
    box(g, wall, (jamb + edge) / 2, 1.265, -z + 0.085, Math.abs(edge - jamb), 2.65, 0.17)
    box(g, fold, jamb + side * 0.04, 1.15, -z + 0.035, 0.08, 2.14, 0.16)
    box(g, 0x657e87, leaf, 1.16, back - 0.05, half - 0.026, 2.055, 0.056)
    box(g, 0x879595, leaf, 0.285, back - 0.083, half - 0.046, 0.26, 0.016)
    box(g, reveal, door + side * 0.091, 1.16, back - 0.113, 0.053, 0.29, 0.086)
    box(g, 0x77766d, door + side * 1.57, 0.055, -z - 1.175, 0.022, 0.007, 2.35)
  }
}

function shade(g) {
  // Many pulses pass through this short upper return. Space the metal
  // strips apart and leave the approach open below them.
  for (const j of [-1, 0, 1]) box(g, roof, 1.38, 3.055, -3.13 + j * 0.52, 5.04, 0.1, 0.46)
  for (const side of [-1, 1]) {
    const mount = 1.38 + side * 2.32
    box(g, reveal, mount, 2.95, -3.04, 0.095, 0.12, 1.68)
    box(g, base, mount, 2.73, -2.26, 0.095, 0.56, 0.14)
  }
  box(g, fold, 1.38, 3.02, -3.88, 5.04, 0.17, 0.055)
}

export function artAnnex(root, plant) {
  const g = group(root, center[0], 0, center[1])
  box(g, base, 0, 0.08, 0.085, 2 * x, 0.28, 2 * z - 0.17)
  box(g, wall, 0, 1.405, 0.085, 2 * x, 2.37, 2 * z - 0.17)
  box(g, reveal, 0, 2.61, 0, 2 * x, 0.12, 2 * z)
  threshold(g)
  shade(g)

  // Two very shallow falls on the low roof. Leave daylight between
  // these eaves and the shorter, higher projection on the north.
  for (const side of [-1, 1]) {
    box(g, roof, 0, 2.669, side * 1.24, 9.38, 0.075, 2.49).rotation.x = side * Math.atan(0.06 / 2.48)
    box(g, fold, 0, 2.619, side * 2.48, 9.38, 0.108, 0.045)
    box(g, fold, side * x, 1.4, 0, 0.04, 2.38, 0.055)
    for (const end of [-1, 1]) box(g, edging, end * (x - 0.045), 1.4, side * (z - 0.045), 0.126, 2.38, 0.126)
  }
  box(g, fold, 0, 2.733, 0, 9.4, 0.035, 0.16)
  for (const seam of [-2.27, 0, 2.27]) box(g, fold, seam, 1.4, z, 0.059, 2.38, 0.044)
}
