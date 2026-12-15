import { eastWalk } from './sites/006A-WC/paths.js'
import { ribbon } from './north-site.js'
import { studioWalk } from './sites/CW3-CW3/plan.js'
import { healthLink, groveLink } from './sites/CW5-CW5/plan.js'
import { rect } from './plan-ring.js'

export const southWalk = [eastWalk.at(-1), [1243.2, 317.5], [1243.4, 319.45]]
export const studioPaths = [
  ribbon(1.6, southWalk),
  // Pale walk at the southern portal of Cejas flares into the promenade.
  [
    [1029.8, 325.15],
    [1028.1, 334.4],
    [1037.32, 334.4],
    [1035.32, 325.15],
  ],
  ribbon(3.08, studioWalk),
  rect(1103.6, 275.75, 1110.85, 278.5),
  rect(1106.92, 257.5, 1109.05, 280.44),
  // Branches through the oak canopy northeast of Chemistry. The map
  // breaks off under the trees on all three sides of the junction.
  ribbon(1.9, [
    [1350.9, 312.2],
    [1367.94, 294.31],
    [1381.2, 280.86],
  ]),
  ribbon(1.48, [
    [1346, 286.08],
    [1354.87, 286.66],
    [1361.2, 289.4],
    [1367.94, 294.31],
    [1372.8, 299.4],
    [1377.42, 308.72],
  ]),
  ribbon(2.5, healthLink),
  ribbon(3.6, groveLink),
  ribbon(2.72, [
    [1394.6, 359],
    [1398.8, 363.1],
    [1403.92, 367.2],
  ]),
]
export const studioReserves = [
  [978, 245, 88, 88],
  [1066, 254, 45, 44],
  [1220, 225, 62, 85],
  [1298, 292, 81, 93],
  [1379, 352, 25, 18],
  [1313, 385, 66, 35],
]

// Keep the middle of the path and the view of the laboratory name open.
export function studioPlanting(plant) {
  for (const [i, x] of [1071, 1077, 1083].entries())
    for (const [j, z] of [287, 294, 301].entries())
      plant(0, x + 0.22 * j, z + 0.18 * i, 7.95 + ((i * 4 + j) % 5) * 0.47)
  for (const [x, z, h] of [
    [1094, 285.9, 8.4],
    [1104, 284.8, 7.2],
    [1097.3, 293.6, 9],
    [1106.4, 297.4, 8.9],
    [1092.4, 302.6, 8.1],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1069.9, 265.7, 9.5],
    [1080, 255, 8.4],
    [1067.85, 258.75, 8.6],
    // Clusters on the shaded side of the walk from the AHC4 bridge.
    [1348.55, 276.16, 9.8],
    [1356.77, 281.01, 10.7],
    [1363.69, 274.22, 9.52],
    [1366.18, 285.97, 10.64],
    [1347.34, 293.33, 8.97],
    [1357.28, 295.62, 10.46],
    [1377.12, 292.6, 9.5],
    [1368.8, 303.1, 9.87],
    [1363.84, 311.05, 8.79],
    [1372.9, 316.82, 10.35],
    [1323.5, 390.55, 9.4],
    [1331.65, 393.48, 10.2],
    [1328.1, 402.58, 10.65],
    [1347.58, 391.53, 10.3],
    [1353.8, 387.4, 9.08],
    [1358.66, 397.24, 9.62],
    [1369.45, 390.54, 9.35],
    [1355.18, 405.78, 8.74],
    [1350.4, 412.6, 9.32],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [1384.2, 363.38],
    [1388.7, 362.8],
    [1392.1, 355.45],
  ])
    plant(0, x, z, 8.35)
}
