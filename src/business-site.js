import { ribbon } from './north-site.js'
import { rect } from './plan-ring.js'

// Local gardens supply the planting inside each court. Keep generated
// street furniture out of the west arcade, the pool and the loading lane.
export const businessReserves = [
  [850, 240, 72, 102],
  [811, 345, 111, 90],
  [824, 431, 84, 69],
  [908, 435, 93, 58],
  [917, 422, 57, 13],
  [805, 329, 45, 21],
]
export const businessPaths = [
  ribbon(1.6, [
    [818, 345.06],
    [818, 335],
    [817.2, 333.2],
    [813.1, 332.37],
  ]),
  ribbon(4, [
    [820, 434.94],
    [820, 438],
    [819.3, 444.5],
    [819.3, 446.3],
  ]),
  rect(815.8, 453, 830.45, 455.26),
  rect(822.4, 451, 829.95, 453.6),
  ribbon(2.66, [
    [848.05, 289.38],
    [850.44, 288.56],
  ]),
  rect(920.9, 268.93, 922.91, 272.14),
  rect(930.01, 268.93, 939.88, 272.14),
  rect(959.19, 268.93, 961, 272.14),
  rect(969, 268.93, 973.14, 272.14),
  rect(920.75, 329.9, 924.56, 333.13),
  rect(930.96, 329.9, 961.25, 333.13),
  rect(968.88, 329.9, 979.1, 333.13),
  rect(916.48, 424.58, 921.04, 435.06),
  rect(917.99, 426.92, 971.22, 430.05),
  rect(932.56, 424.41, 936.48, 435.09),
  rect(958.51, 424.41, 962.39, 435.09),
]
export function businessPlanting(plant) {
  for (const [index, x] of [922.75, 927.25, 930.61, 939.33, 955.61, 964.83, 969.06].entries()) {
    plant(0, x, 431.65 + 0.37 * Math.cos(index * 2), 10.54 + Math.sin(index) * 0.9)
  }
}
