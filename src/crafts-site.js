import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// A westbound approach in the studio lot. Both service lane entries
// keep the player's car out of the short work bays on the south.
export const craftArrivals = {
  W9: [282.1, 548.65, -Math.PI / 2],
  W01: [325.91, 960.25, Math.PI / 2],
  W01C: [407.91, 959.53, Math.PI / 2],
}

export const craftReserves = [
  [263, 942, 113, 68],
  [374, 956, 62, 54],
  [276, 497, 32, 47],
  [546, 787, 26, 75],
  [568.6, 758.5, 9.8, 8.7],
]

export const craftPaths = [
  // Two separate thresholds, one looking onto the west lawn and
  // the other opening onto the long fence walk.
  ribbon(1.73, [
    [278.27, 540.7],
    [278.4, 535],
    [280, 530],
    [280, 502.4],
    [280.9, 497.92],
  ]),
  ribbon(1.65, [
    [278.35, 535.04],
    [282.6, 534.0],
  ]),
  ribbon(1.57, [
    [302.31, 515.4],
    [304.3, 515.4],
    [307.32, 517.14],
  ]),
  ribbon(1.79, [
    [304.05, 497.5],
    [306.88, 511.25],
    [307.13, 518.3],
    [307.85, 540.51],
  ]),

  // Shared concrete follows the six barrel ends. Leave room on
  // the east side of the smaller detached studio for the return.
  rect(266.66, 947.5, 295.84, 952.74),
  rect(266.7, 993.14, 295.89, 996.84),
  rect(295, 951, 295.81, 993.83),
  rect(298.92, 963.12, 301.1, 993.84),
  rect(299.12, 991.22, 319.55, 994.75),
  rect(328.8, 946.51, 337.97, 946.99),
  rect(308.02, 962.01, 313.7, 965.41),
  rect(313.34, 961.78, 359.76, 962.28),

  // The open metal shade supplies its own finish and posts. These
  // concrete returns meet the walk just beyond the fence.
  rect(351.85, 977.44, 365.42, 990.23),
  rect(359.55, 963.05, 371.73, 979.63),
  rect(370.99, 978.6, 372.04, 990.16),
  rect(362.33, 989.96, 365.04, 992.85),
  ribbon(1.71, [
    [375.27, 963.19],
    [375.95, 992.66],
  ]),
  ribbon(1.66, [
    [375.16, 963.5],
    [427.94, 963.23],
    [428.1, 973.74],
  ]),
  ribbon(1.81, [
    [428, 968.87],
    [431.29, 966.84],
    [435.3, 964.67],
    [438.53, 962.41],
  ]),
  ribbon(2.21, [
    [547.65, 845],
    [547.91, 853.32],
  ]),
  ribbon(2.16, [
    [544.76, 849.7],
    [550.66, 849.7],
  ]),
]
