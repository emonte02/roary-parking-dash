import { AHC1, view as viewAHC1 } from './sites/021-AHC1/plan.js'
import { AHC2, view as viewAHC2 } from './sites/021A-AHC2/plan.js'
import { AHC3, view as viewAHC3 } from './sites/039-AHC3/plan.js'
import { CASE, view as viewCASE } from './sites/008-CASE/plan.js'
import { ASTRO, view as viewASTRO } from './sites/038-ASTRO/plan.js'
import { AHC4, view as viewAHC4 } from './sites/042-AHC4/plan.js'
import { AHC5, view as viewAHC5 } from './sites/043-AHC5/plan.js'

// Exterior wall lines from the seven first-floor sheets, registered against
// the MMC roof survey. X points east, Z south. Keep elevated spans out of
// these rings so the map and walking collision agree about covered plazas.
export const sciencePlans = { CASE, AHC1, AHC2, AHC3, AHC4, AHC5, ASTRO }
export const scienceViews = {
  CASE: viewCASE,
  AHC1: viewAHC1,
  AHC2: viewAHC2,
  AHC3: viewAHC3,
  AHC4: viewAHC4,
  AHC5: viewAHC5,
  ASTRO: viewASTRO,
}

// Keep both the curb and the general campus vegetation generators out of
// the custom palm courts, colonnades and paths in these rectangles.
export const scienceGardens = [
  [1336, 56, 132, 156], // ACC drop-off and Market Station approaches.
  [1127, 225, 92, 116],
  [1295, 389, 25, 37],
  [1280, 225, 207, 46],
  [1382, 265, 100, 51],
  [1394, 304, 70, 60],
  [1390, 347, 74, 63.5],
  [1464, 395, 15, 18], // Clear the sightline to the east entrance across the loop.
  [1373, 410.5, 101, 45.5],
  [1377, 456, 90, 18], // AHC1 lot hedge, shade tree, access aisles and curb ramps.
]
