import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Keep the garage openings and the three parallel planting strips free of
// generated verge props. The avenue on the west has its own surveyed palms.
export const arcadeReserves = [
  [1206, 699, 101, 16],
  [1269.5, 695, 7, 48],
  [1297, 694, 113.5, 208],
  [1410.5, 738, 23.5, 110],
  [1102, 525, 44, 38],
  [1194, 531, 20, 24],
  [1132, 655, 9.5, 17.5],
]

export const arcadePaths = [
  // Plaza between the north palm parade and the corner towers.
  ribbon(3.42, [
    [1310.56, 702.42],
    [1319.02, 693.69],
  ]),
  ribbon(3.6, [
    [1394.82, 702.38],
    [1384.14, 694.1],
  ]),
  rect(1349.2, 693.3, 1352.42, 702.26),
  // Continue the library avenue past the stair, and close the narrow
  // gap on the court side of the diagonal.
  ribbon(3.5, [
    [1136.2, 509.6],
    [1136.2, 523.9],
    [1138, 527],
    [1142.98, 527.9],
  ]),
  ribbon(2.5, [
    [1116.1, 552.6],
    [1123.9, 544.9],
  ]),
  ribbon(3.06, [
    [1193.97, 555.09],
    [1196.55, 560.11],
    [1197.6, 563.53],
  ]),
  // The exposed diagonal runs alongside the library cover.
  ribbon(4.12, [
    [1106, 558],
    [1136, 527],
    [1144, 527],
  ]),
  ribbon(4.12, [
    [1193, 533],
    [1213, 554],
  ]),
  // Through the high bay of CW7 and north to the sculpture walk.
  ribbon(3.6, [
    [1272.25, 754],
    [1272.8, 719],
    [1272.8, 693.05],
  ]),
  rect(1304.74, 692.6, 1307.12, 756.12),
  rect(1304.42, 771.83, 1307.21, 776.7),
  // West approaches to the two facing entrances. The sidewalks on the
  // opposite side of each zebra diverge slightly towards the east.
  rect(1305.84, 776.79, 1314.18, 790.41),
  rect(1305.84, 809.4, 1314.18, 817.59),
  rect(1325.56, 777.93, 1328.51, 790.77),
  ribbon(3.3, [
    [1325.58, 788.98],
    [1396.43, 789.36],
    [1432.52, 789.44],
  ]),
  ribbon(3.05, [
    [1325.28, 811],
    [1328.5, 813.31],
    [1396.43, 813.4],
    [1432, 813.48],
  ]),
  rect(1325.57, 810.95, 1328.3, 815.23),
  rect(1394.05, 777.91, 1397.21, 790.05),
  rect(1394.05, 812.11, 1397.21, 815.18),
  // East sidewalk. Split at each curb so the asphalt and the two halves
  // of the divided crossing stay visible on the map.
  rect(1403.76, 704.22, 1406.86, 724.94),
  rect(1403.76, 736.31, 1406.86, 791.27),
  rect(1403.52, 799.39, 1407.07, 803.5),
  rect(1403.76, 811.39, 1406.86, 855.09),
  rect(1403.76, 866.59, 1406.86, 882.65),
  ribbon(3.38, [
    [1405.3, 882],
    [1394, 898.2],
    [1305.25, 898.2],
  ]),
  rect(1392.1, 888.55, 1395.03, 898.5),
  rect(1305.89, 888.67, 1311.76, 891.48),
]
