import { box } from '../../art.js'
import { face, windowGrid } from '../../core-art.js'
import { half, pale, pearl, silver, alloy } from '../../health-art.js'
import { flights, halfWidth, levels, middle } from './plan.js'

function climb(root, { x, z, end, north, steps }, base, rise) {
  const g = face(root, x, z, Math.atan2(x - end, z - north))
  const run = Math.hypot(x - end, z - north)
  const slope = Math.atan2(rise, run)
  const length = Math.hypot(rise, run)
  for (let j = 0; j < steps; j++) {
    box(
      g,
      pale,
      0,
      base + ((j + 1) * rise) / steps - 0.1,
      (-(j + 0.5) * run) / steps,
      halfWidth * 2,
      0.2,
      run / steps + 0.012,
    )
  }
  box(g, silver, 0, base + rise / 2 - 0.13, -run / 2, halfWidth * 2, 0.19, length).rotation.x = slope
  for (const s of [-1, 1]) {
    const edge = s * (halfWidth - 0.035)
    for (const t of [0.04, 0.35, 0.65, 0.96])
      box(g, alloy, edge, base + rise * t + 0.5, -run * t, 0.057, 1.06, 0.057)
    for (const y of [0.45, 1.02])
      box(g, silver, edge, base + rise / 2 + y, -run / 2, 0.074, 0.072, length).rotation.x = slope
  }
}

export function stairs(root) {
  // Meet the Chemistry link over the walk. Set the outside face back
  // from the south screen, with no extra pier in the pedestrian route.
  box(root, pale, 1314.65, 5.28, 259.1, 5.3, 0.34, 11.46)
  box(root, pale, 1314.65, 9.13, 259.1, 5.3, 0.36, 11.46)
  windowGrid(face(root, 1317.26, 259.1, half), 0, 7.2, 0.01, 11.4, 3.55, 6, 2, silver)
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i],
      base = levels[i - 1],
      rise = y - base
    const mid = base + rise * middle
    climb(root, flights[0], base, mid - base)
    climb(root, flights[1], mid, y - mid)
    box(root, pearl, 1315.45, mid - 0.15, 244.7, 2.04, 0.3, 2.26)
    box(root, pearl, 1317.35, y - 0.17, 239.25, 10.7, 0.34, 1.7)
    box(root, pearl, 1315.25, y - 0.17, 252.425, 6.5, 0.34, 1.95)
    box(root, pale, 1317.73, y - 0.15, 245.78, 1.54, 0.3, 11.39)
    for (const x of [1316.99, 1318.47]) {
      box(root, silver, x, y + 0.97, 245.78, 0.065, 0.072, 11.39)
      for (let k = 0; k < 6; k++) box(root, alloy, x, y + 0.5, 240.25 + k * 2.21, 0.063, 1, 0.063)
    }
    for (const x of [1314.48, 1316.42]) box(root, pearl, x, mid + 0.43, 244.7, 0.13, 1.08, 1.72)
    box(root, pearl, 1320.54, y + 0.43, 240.04, 4.2, 1.06, 0.13)
    box(root, pearl, 1318.44, y + 0.43, 252.4, 0.13, 1.06, 1.95)
    box(root, pearl, 1317.35, y + 0.4, 238.48, 10.7, 0.87, 0.21)
    box(root, silver, 1317.35, y + 1, 238.48, 10.7, 0.065, 0.079)
    box(root, pearl, 1314.5, y + 0.45, 253.31, 5, 0.93, 0.16)
  }
}
