import { ribbon } from './north-site.js'
import { rect } from './plan-ring.js'

// The zebra bars and both landings share an axis. Carry the sidewalk
// a short way under the asphalt so the verge never shows at the curb.
export const eastCrossings = [
  { x: 1480.55, z: 324.2, west: 1475.1, east: 1486.1 },
  { x: 1482.98, z: 382.1, west: 1477.1, east: 1488.55 },
  { x: 1483.48, z: 398.2, west: 1478.15, east: 1489.2 },
]
export const curbWalks = eastCrossings.flatMap(({ x, z, west, east }) => [
  rect(west, z - 1.7, x - 3.92, z + 1.7),
  rect(x + 3.92, z - 1.7, east, z + 1.7),
])
// The end wing of AHC3 faces the angled service court. Follow the
// curved tip of the drop-off, overlapping the road edge under the curb.
export const dropOffApron = [
  [1461.45, 346.4],
  [1466.88, 346.4],
  [1457.45, 356.32],
  [1456.4, 356.85],
  [1455.68, 357.01],
  [1454.12, 356.64],
  [1453.62, 356.9],
  [1451.35, 359.27],
  [1448.74, 356.61],
  [1457.3, 348.05],
]

// Follow the west verge of the loop road, turning out to the two
// crossings and back toward the south service apron. The buildings
// own the walk between them up to x1448.
export const eastWalk = [
  [1476.2, 381.6],
  [1476.95, 398.1],
  [1474.4, 399.05],
  [1471.8, 402.2],
  [1469.52, 407.65],
  [1469.2, 414],
  [1470.7, 425.4],
  [1468.65, 432.4],
  [1467.5, 442],
  [1464, 457.6],
]
export const medicalPaths = [
  // Extend the angled tip of the lawn path under the AHC1 arcade.
  rect(1373.55, 423.32, 1377.12, 426.05),
  // The surveyed sidewalk reaches the bend near the AHC1 tower.
  // Continue from the last apron without doubling the northern walk.
  ribbon(2.05, eastWalk.slice(5)),
  [
    // Overlap the stair portal apron at z405 across the whole entrance.
    [1447.89, 404.9],
    [1453.42, 404.9],
    [1469.12, 407.85],
    [1469.47, 415.37],
    [1455.68, 418.27],
    [1450.24, 420.22],
    [1447.89, 420.22],
  ],
]
