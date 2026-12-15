import { ribbon } from './north-site.js'

// Follow the west verge of the loop road, turning out to the two
// crossings and back toward the south service apron. The buildings
// own the walk between them up to x1448.
export const eastWalk = [
  [1473.15, 381.6],
  [1476.45, 398.1],
  [1473.08, 398.8],
  [1470.4, 402.2],
  [1468.97, 407.65],
  [1469.2, 414],
  [1470.7, 425.4],
  [1468.65, 432.4],
  [1467.5, 442],
  [1464, 457.6],
]
export const medicalPaths = [
  ribbon(2.05, eastWalk),
  ribbon(2.05, [
    [1475.63, 398.2],
    [1478.91, 398.2],
  ]),
  ribbon(2.05, [
    [1473.15, 382.1],
    [1478.12, 382.1],
  ]),
  [
    [1447.89, 405.05],
    [1453.42, 405.05],
    [1469.12, 407.85],
    [1469.47, 415.37],
    [1455.68, 418.27],
    [1450.24, 420.22],
    [1447.89, 420.22],
  ],
]
