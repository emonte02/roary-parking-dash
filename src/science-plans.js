import { rect } from './plan-ring.js'
import { CASE, view as viewCASE } from './sites/008-CASE/plan.js'
import { ASTRO, view as viewASTRO } from './sites/038-ASTRO/plan.js'
import { AHC4, view as viewAHC4 } from './sites/042-AHC4/plan.js'
import { AHC5, view as viewAHC5 } from './sites/043-AHC5/plan.js'

// Exterior wall lines from the seven first-floor sheets, registered against
// the MMC roof survey. X points east, Z south. Keep elevated spans out of
// these rings so the map and walking collision agree about covered plazas.
// The long axes of AHC2 and AHC3 run southeast. Draw both the walls
// and the facade bays in the same local metres, before the 45° turn.
export const origins = { AHC2: [1422.55, 352.5], AHC3: [1403.2, 265.4] }
export const diagonal = {
  AHC2: [
    [
      [0, 0],
      [0, 13],
      [-5.6, 13],
      [-5.6, 23.4],
      [0, 23.4],
      [0, 26.6],
      [49, 26.6],
      [54.4, 21.2],
      [54.4, 13.3],
      [58.1, 13.3],
      [58.1, 1.6],
      [54.5, 1.6],
      [54.5, 0],
    ],
    rect(30.1, -11, 49.9, 0),
  ],
  AHC3: [
    [
      [0, 5.65],
      [7.4, 5.65],
      [11.4, 3.9],
      [18, 2.65],
      [22.3, 2.53],
      [28.7, 3.35],
      [33.3, 4.6],
      [37, 6.1],
      [39.6, 6.1],
      [39.6, 0],
      [57.5, 0],
      [57.5, 22.3],
      [4, 22.3],
      [4, 15.35],
      [0, 15.35],
    ],
    [
      [71.2, 14.6],
      [97, 14.6],
      [97, 21.1],
      [95.4, 21.1],
      [95.4, 27.1],
      [97, 27.1],
      [97, 33.1],
      [71.2, 33.1],
    ],
  ],
}
function surveyed(code) {
  const [x, z] = origins[code]
  return diagonal[code].map((ring) =>
    ring.map(([u, v]) => [x + (u - v) * Math.SQRT1_2, z + (u + v) * Math.SQRT1_2]),
  )
}

const AHC1 = [
  [
    [1386.6, 424.1],
    [1386.6, 447.85],
    [1436.8, 447.85],
    [1436.8, 443.1],
    [1446.9, 443.1],
    [1446.9, 424.1],
  ],
  [
    [1450.6, 420.5],
    [1460.6, 420.7],
    [1456.1, 454.4],
    [1450.45, 453.5],
    [1450.9, 446.8],
    [1448.3, 446.4],
    [1450.55, 432.2],
    [1450.1, 432.1],
  ],
]
export const sciencePlans = { CASE, AHC1, AHC2: surveyed('AHC2'), AHC3: surveyed('AHC3'), AHC4, AHC5, ASTRO }
export const scienceViews = {
  CASE: viewCASE,
  AHC1: [1382, 3.1, 468, 1415, 8, 447],
  AHC2: [1478, 3.1, 418, 1451, 11.7, 401],
  AHC3: [1391, 3.2, 341, 1428, 10.2, 320],
  AHC4: viewAHC4,
  AHC5: viewAHC5,
  ASTRO: viewASTRO,
}

// Keep both the curb and the general campus vegetation generators out of
// the custom palm courts, colonnades and paths in these rectangles.
export const scienceGardens = [
  [1127, 225, 92, 116],
  [1295, 389, 25, 37],
  [1280, 225, 207, 46],
  [1382, 265, 100, 51],
  [1394, 304, 70, 60],
  [1390, 347, 74, 63],
  [1377, 411, 89, 45],
]
