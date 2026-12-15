import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

export const yardArrivals = {
  W7: [302, 580, 0],
  W10: [186.1, 522.7, Math.PI],
  W10A: [186.1, 505.5, Math.PI],
  W10C: [271, 548.5, -Math.PI / 2],
}

export const yardSigns = {
  'Lot 29': [193.6, 515.64, -0.24, 0.72],
  'Lot 30': [252.53, 538.65, 0.12, 0.72],
}

export const yardReserves = [
  [153.5, 465, 63.5, 90],
  [249, 496, 34, 46.3],
  [242, 571, 74.4, 71.3],
  [316.4, 589.2, 2.5, 8.4],
]

// Each pair shares a single hatched aisle. The western row faces east.
export function yardHatch({ x, z, use }) {
  if (use !== 'accessible') return
  if (x > 265 && x < 275 && z > 542 && z < 545) return x < 270 ? 1 : 0
  if (x > 178 && x < 189 && z > 488 && z < 493) return x < 185 ? 1 : 0
  if (x > 178 && x < 181 && z > 501 && z < 509) return z > 505 ? 1 : 0
}

// Finish the yard right up to the sheds and beneath the open spans.
// The lane stops short of the posts. The slab tops are slightly higher.
export const yardAprons = [
  [
    [246.11, 610.7],
    [279.6, 610.7],
    [282, 615.53],
    [282.31, 640.02],
    [249.63, 640.02],
    [248.31, 635.03],
  ],
  rect(246.83, 579.73, 251.04, 583.3),
  rect(289.92, 591.05, 314.37, 595.17),
].map((r) => [r])

export const yardPaths = [
  // Three doors open off the walk across the head of Lot 29.
  rect(173.68, 483.66, 191.55, 487.08),
  rect(191.25, 483.7, 196.83, 490.46),
  rect(196.62, 488.75, 200.32, 490.22),
  ribbon(1.84, [
    [196.27, 489.36],
    [199.05, 491.6],
    [202.58, 491.6],
    [202.88, 494.53],
    [203.22, 510.56],
  ]),
  rect(201.91, 498.11, 203.96, 499.37),
  rect(202.17, 509, 204.12, 510.43),
  rect(174.42, 494.28, 175.26, 500.39),
  rect(174.94, 500.26, 176.88, 501.5),
  ribbon(1.87, [
    [176.36, 548.95],
    [176.55, 555.7],
  ]),
  // The covered return on the east joins the painting studio walk.
  rect(248.76, 539.04, 279.39, 541.25),
  rect(277.54, 501.19, 280.28, 502.81),
  rect(277.54, 514.18, 280.28, 515.82),
]

// Place the culling planes just inside long, opaque exterior walls.
// Keep the porches, ramps, gate recesses and both shelters outside.
export const yardWalls = [
  [290, 596.52, 313.67, 595.85, 0, 4.08, 105],
  [290.57, 626.58, 314.45, 625.89, 0, 4.08, 105],
  [289.75, 596.8, 290.64, 626.62, 0, 4.08, 105],
  [313.62, 596.2, 314.47, 625.98, 0, 4.08, 105],
  [177.21, 483.91, 212.78, 482.43, 0, 3.89, 86],
  [176.68, 470.41, 212.24, 468.93, 0, 3.89, 86],
  [169.56, 481.18, 171.75, 548.4, 0, 3.25, 100],
  [204.84, 495.66, 205.25, 513.15, 0, 2.27, 70],
  [256.43, 508.22, 276.04, 507.87, 0.22, 3.24, 92],
  [256.89, 531.61, 276.45, 531.25, 0.22, 3.24, 92],
]
