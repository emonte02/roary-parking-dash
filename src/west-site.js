import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Public approaches between Law, Labor, the two Green School wings and
// Student Health. The model builders supply the paving within their walls.
export const westReserves = [
  [730, 469, 98, 116],
  [789, 461, 13, 9],
  [827, 499, 120, 31],
  [827, 530, 165, 63],
  [857, 593, 50, 59],
  [847, 629, 51, 49],
  [906, 616, 21, 46],
]
export const westPaths = [
  rect(825.8, 484, 829.8, 586),
  ribbon(4.2, [
    [826.96, 506.4],
    [873, 506.4],
    [885.6, 509.1],
    [892.86, 509.1],
  ]),
  rect(862.04, 515.4, 865.04, 593.4),
  ribbon(3.35, [
    [863, 531.45],
    [909, 535.3],
    [918, 535.3],
  ]),
  // Entrance apron runs past the covered steps to the level return.
  rect(915.5, 533.6, 923.3, 541.2),
  rect(920.9, 539, 923.35, 549.9),
  rect(916.3, 515.4, 920.2, 535.3),
  // Continuous east-west route, including the former grass gap in
  // front of the West Wing and the path to the north stair of the tower.
  rect(827, 585.5, 864, 589.6),
  rect(861, 589.68, 916, 592.98),
  rect(862, 586.2, 865.37, 591.6),
  rect(908.1, 589.2, 945.4, 592.3),
  rect(886.48, 591.4, 890.2, 593.08),
  rect(905.5, 590, 909.2, 615.2),
  rect(905.65, 612.8, 919.6, 615.2),
  rect(917.9, 613, 919.7, 617.6),
  ribbon(2.85, [
    [853, 588.1],
    [859.1, 595.5],
    [859.1, 618.5],
    [854.5, 625.6],
    [850, 628],
  ]),
  // Curb returns for the two crossings into Student Health.
  ribbon(3.25, [
    [884.1, 678.4],
    [895.1, 670.1],
    [900.6, 665.7],
    [892.4, 655],
    [884.8, 648],
  ]),
  ribbon(3.32, [
    [899.9, 665.1],
    [904.2, 661.66],
    [915.25, 658.22],
    [926, 655],
    [933.1, 652.42],
  ]),
  ribbon(3.1, [
    [890.9, 668.5],
    [896.2, 675.4],
    [897.55, 678],
  ]),
]

// Three risers at the north entrance, followed by the long shallow fall
// back to courtyard grade. The path to the east is step free.
export const porch = {
  west: 915.1,
  east: 921.2,
  front: 536.74,
  run: 0.38,
  rise: 0.15,
  landing: 538.55,
  end: 544,
}
export function porchHeight(x, z) {
  const p = porch
  if (x < p.west || x > p.east || z < p.front || z >= p.end) return 0
  if (z < p.landing) return p.rise * Math.min(3, 1 + Math.floor((z - p.front) / p.run))
  return (3 * p.rise * (p.end - z)) / (p.end - p.landing)
}

// The pale drive around the tree is flush with the forecourt. Match the
// hole in the driving mask exactly, even when that grid is regenerated.
export function greenCourt(surface) {
  const island = surface
    .flat()
    .find((ring) => ring.every(([x, z]) => x > 954 && x < 970 && z > 577 && z < 589))
  return [
    [
      [942.8, 575.8],
      [942.7, 587.4],
      [947, 594.4],
      [985.86, 594.4],
      [983.2, 571.2],
      [957.4, 568.42],
      [951.6, 568.09],
    ],
    island,
  ]
}
