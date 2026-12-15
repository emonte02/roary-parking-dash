import { at, shoe, southPier } from './sites/074-74/plan.js'
import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

export const utilityReserves = [
  [970.3, 364, 53.3, 60.7],
  [1559, 200, 137, 83],
  [1214, 0, 161, 62.8],
  [1251, 62, 89.2, 41],
]

// The canal runs parallel to the highway. End each bank at the road
// bridge, leaving the existing footbridge east of SW 109th separate.
const banks = [
  [
    [73, 26.1],
    [510, 15.8],
    [817, 9.52],
    [1278, -2.17],
    [1307.66, -3.08],
    [1308.25, 10.72],
    [1284, 11.3],
    [816, 22.6],
    [510, 29.9],
    [73, 40.1],
  ],
  [
    [1329.23, -3.76],
    [1689.39, -14.81],
    [1689.52, 1.6],
    [1330.08, 10.27],
  ],
  [
    [1733.2, -15.36],
    [2013, -22.34],
    [2013, -6.45],
    [1733.3, 0.83],
  ],
]
export const canal = banks.map((ring) => [ring])

// Break the long water surface at bank stations so a camera looking away
// from the canal can reject it without testing a campus-wide triangle.
export const canalTiles = banks.flatMap((ring) => {
  const strips = []
  for (let i = 1; i < ring.length / 2; i++) {
    const a = ring[i - 1],
      b = ring[i],
      c = ring.at(-i),
      d = ring.at(-i - 1)
    const count = Math.ceil((b[0] - a[0]) / 55)
    const at = (p, q, k) => p.map((v, j) => v + ((q[j] - v) * k) / count)
    for (let k = 0; k < count; k++)
      strips.push([[at(a, b, k), at(a, b, k + 1), at(c, d, k + 1), at(c, d, k)]])
  }
  return strips
})

const central = [
  // Follow the shaded service walk to the rear of Building Ten.
  ribbon(1.94, [
    [977.45, 368.92],
    [977.29, 362.8],
    [977.36, 353.14],
  ]),
  ribbon(1.95, [
    [977.25, 363.63],
    [987.32, 363.7],
    [1002.18, 363.76],
    [1023.46, 363.8],
  ]),
  rect(1000.48, 363.45, 1002.79, 365.37),
  rect(1022.61, 363.71, 1024.39, 366.42),
  ribbon(2.08, [
    [977.61, 411.07],
    [977.19, 413.8],
    [975.58, 415.36],
  ]),
]
const chiller = [
  // Match the roundabout footpaths and join both north pads.
  ribbon(2.34, [
    [1572.96, 203.92],
    [1580.31, 206.08],
    [1585.68, 207.39],
    [1593.8, 207.19],
  ]),
  ribbon(2.25, [
    [1581.46, 227.07],
    [1581.8, 230.23],
    [1580.18, 231.42],
    [1577.69, 232.57],
  ]),
  ribbon(2.23, [
    [1581.53, 230.74],
    [1592.3, 228.98],
    [1605.3, 224.12],
    [1614, 221.7],
    [1635.56, 221.7],
    [1648.52, 222.23],
    [1661.38, 224.18],
    [1662.35, 230.28],
    [1666.15, 230.28],
  ]),
  rect(1611.4, 221.67, 1617.63, 222.79),
  rect(1633.97, 221.61, 1637.25, 222.77),
  ribbon(2.15, [
    [1671.55, 230.35],
    [1678.55, 230.84],
    [1694.75, 230.5],
  ]),
  ribbon(2.21, [
    [1637.48, 200.98],
    [1647.51, 201.89],
    [1660.32, 205.5],
    [1672.36, 208.51],
    [1681.09, 210.06],
  ]),
]
const bridge = [
  // Keep two continuous sidewalks around the fenced work. Neither
  // landing provides a route onto the unfinished deck.
  ribbon(2.36, [
    [1234.44, 21.88],
    [1272, 20.98],
    [1299.91, 20.28],
    [1308.62, 19.1],
    [1317, 17.66],
  ]),
  ribbon(2.5, [
    [1325.13, 16.38],
    [1330.75, 16.17],
    [1342.81, 16.19],
    [1351.35, 16.05],
  ]),
  rect(1339.15, 15.86, 1342.7, 19.12),
  rect(1339.61, 56.38, 1343.24, 59.2),
  ribbon(2.81, [
    [1333.26, 59.6],
    [1341.08, 58.27],
    [1351, 57.98],
  ]),
  ribbon(2.51, [
    [1251.25, 62.02],
    [1281.22, 61.44],
    [1307.21, 60.6],
    [1312.24, 59.94],
  ]),
  ribbon(2.22, [
    [1302.12, 90.69],
    [1306.06, 92.72],
    [1312.16, 92.32],
  ]),
  ribbon(2.21, [
    [1306.14, 92.57],
    [1302.39, 101.35],
    [1298.52, 106.78],
  ]),
  // The north leg beyond the map edge is scenery.
  ribbon(2.35, [
    [1309.1, -33],
    [1309.9, -4],
    [1310.67, 12],
    [1314.15, 17.87],
  ]),
  ribbon(2.51, [
    [1327.52, -32],
    [1328.45, 8.78],
    [1330.48, 15.95],
  ]),
  ribbon(2.12, [
    [1210, -19.1],
    [1309.47, -21.6],
  ]),
]
// The same smooth bend sampler supplies the avenues and the tighter
// corners here. Keep the ends of each path edge fixed and retain only
// the samples needed to follow the concrete within 40 mm.
function pathEdge(points, first, last) {
  const [x, z] = points[first],
    [a, b] = points[last]
  const dx = a - x,
    dz = b - z
  let split = first,
    limit = 0.04 * Math.hypot(dx, dz)
  for (let i = first + 1; i < last; i++) {
    const [u, v] = points[i]
    const offset = Math.abs(dx * (v - z) - dz * (u - x))
    if (offset > limit) {
      split = i
      limit = offset
    }
  }
  if (split === first) return [points[first]]
  return [...pathEdge(points, first, split), ...pathEdge(points, split, last)]
}
export const utilityPaths = [...central, ...chiller, ...bridge].map((ring) => {
  const mid = ring.length / 2,
    end = ring.length - 1
  return [[...pathEdge(ring, 0, mid - 1), ring[mid - 1], ...pathEdge(ring, mid, end), ring[end]]]
})

// Aprons reach the wall while the driving mask stops short of it.
export const servicePaving = [
  [
    [1004.15, 365.33],
    [1023.31, 365.33],
    [1023.31, 377.22],
    [1008.01, 377.22],
    [1008.29, 397.84],
    [1010.2, 399.24],
    [1010.12, 410.48],
    [1005.68, 410.48],
    [1004.15, 407.95],
  ],
  rect(1626.79, 262.31, 1634.21, 265.17),
  [
    [1311.73, -47],
    [1325.75, -47],
    [1327.55, 12.49],
    [1331.18, 18.79],
    [1311.54, 20.46],
    [1313.05, 13.52],
  ],
  [
    [1220, -26.8],
    [1360, -30.95],
    [1360, -23.57],
    [1220, -19.78],
  ],
].map((r) => [r])

// Keep the ground visible at the fence and the PG7 approach unstriped.
export const works = [
  [
    [1241, 65.65],
    [1272, 64.7],
    [1289, 64.3],
    [1302, 75.8],
    [1304.8, 86],
    [1299.8, 95.6],
    [1291, 99],
    [1241, 100.32],
  ],
  [
    [1257, -18.42],
    [1296, -19.65],
    [1297, -3.48],
    [1257, -2.06],
  ],
  [
    [1271.72, 12],
    [1287.72, 11.64],
    [1287.72, 18.61],
    [1271.72, 18.75],
  ],
  [
    [1665.98, 234.22],
    [1693.8, 235],
    [1695.7, 272.65],
    [1687, 278.9],
    [1665, 274.54],
    [1663.49, 264.14],
  ],
  [
    [1559, 273.94],
    [1609, 272.17],
    [1633.1, 270.49],
    [1666, 268.57],
    [1669.3, 322],
    [1559.03, 319.12],
  ],
].map((r) => [r])

// Stay inside the opaque plant walls. CU2 has a low east parapet
// and an opening in the west screen. At 31A the roll-up is inset.
export const utilityWalls = [
  // The solid tower core, pier and lower cheeks of the leaning pylons
  // screen the north approaches. Limit their use to 55 m so all three
  // are still drawn as solids, even with the bridge's distance switch.
  [1278.37, 78.32, 1278.37, 86.08, 0.08, 12.74, 55],
  [1275.01, 86.08, 1278.37, 86.08, 0.08, 12.74, 55],
  [...at(-2.14, southPier + 1.1), ...at(2.14, southPier + 1.1), 0.08, 5.02, 55],
  ...[-1, 1].map((side) => [
    ...at((shoe + 0.66) * side, -1.24),
    ...at((shoe + 0.66) * side, 0.18),
    0.1,
    4.4,
    55,
  ]),
  // From the east end of SW 8th, the clinic masks the bridge approach
  // up to the roof line. The open gallery stays outside these planes.
  [1430.19, 68.82, 1430.19, 96.28, 0, 9.28],
  [1374.76, 68.82, 1374.76, 96.28, 0, 9.28],
  [1374.76, 68.82, 1430.19, 68.82, 0, 9.28],
  [987.51, 365.75, 987.51, 407.95, 0.02, 6.72],
  [987.39, 378.62, 987.39, 407.95, 0.02, 13.45],
  [1003.89, 365.78, 1003.89, 407.95, 0.02, 7.97],
  [987.62, 365.59, 1003.89, 365.59, 0.02, 13.45],
  [987.62, 408.11, 1003.89, 408.11, 0.02, 13.45],
  [1611.96, 226.43, 1611.68, 259.24, 0.02, 16.51],
  [1649.03, 226.71, 1648.76, 259.56, 0.02, 16.51],
  [1612.06, 226.44, 1649.02, 226.76, 0.02, 10.22],
  [1611.76, 258.41, 1648.66, 258.74, 0.02, 7.77],
]
