import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Keep the walking strips, corner stairs, drive openings and construction
// limits clear. The plantings on the street side have surveyed positions.
export const stationReserves = [
  [519, 284.1, 117.45, 104.9],
  [1043.5, 96.2, 126.9, 111.8],
  [1188.9, 102.1, 121.9, 102.9],
]

export const stationPaths = [
  // Panther. Join the trail and the two western segments through the
  // tree belt. Cross only the last few metres of each east apron.
  rect(521.1, 282.52, 523.15, 305.45),
  rect(521.16, 294.96, 630.67, 297.06),
  rect(520.88, 348.23, 522.98, 355.7),
  rect(520.57, 379.84, 522.8, 387.79),
  rect(624, 292.98, 625.8, 296.83),
  ribbon(2.14, [
    [624.95, 282.04],
    [629.6, 288.2],
    [629.6, 296.74],
  ]),
  rect(628.48, 295.45, 630.72, 304.56),
  rect(628.48, 309.39, 630.72, 324.1),
  rect(628.48, 333.91, 630.72, 367.57),
  rect(629.12, 317.06, 636.9, 319.62),
  ribbon(2.3, [
    [629.6, 372.43],
    [629.6, 378],
    [625.55, 384],
    [625.55, 387.8],
  ]),
  rect(521.1, 385.98, 626.64, 388.06),

  // Tech Station. The shops pave out to z196. Flare the walk to the
  // circle at the SW corner and take the east exit under the bridge.
  rect(1044.52, 193.5, 1048.51, 196.16),
  ribbon(3.28, [
    [1045.6, 207.25],
    [1047.5, 204.22],
    [1057.18, 194.65],
  ]),
  rect(1100.16, 195.78, 1103.89, 206.01),
  rect(1154.71, 195.75, 1159.19, 209.6),
  ribbon(3.1, [
    [1160.39, 194.83],
    [1163.68, 197.4],
    [1178.12, 197.4],
  ]),

  // The pedestrian connection between Red and Tech Station crosses the
  // short north stem of SW 112th before it flares into the junction.
  rect(1186.5, 195.89, 1299.65, 198.91),
  rect(1191.12, 113.61, 1193.68, 153.06),
  rect(1191.12, 162.93, 1193.68, 197.88),
  rect(1298.07, 105.2, 1300.63, 113.56),
  rect(1298.07, 118.44, 1300.63, 133.07),
  rect(1298.07, 142.93, 1300.63, 176.55),
  rect(1298.07, 181.44, 1300.63, 197.8),
  ribbon(2.52, [
    [1298.9, 197.4],
    [1305, 197.4],
    [1312.8, 204.29],
  ]),
  ribbon(2.71, [
    [1193.2, 197.4],
    [1187.5, 205],
    [1187.5, 207.65],
  ]),
]
