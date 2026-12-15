import { rect } from './plan-ring.js'

// Public lake walk between CASE, VH, Green Library and Owa Ehan.
// The north/south connections are missing from the original path polygons.
export const jets = [
  [1179.3, 389.8, 3.0],
  [1197.6, 390.2, 7.85],
  [1218.25, 390.2, 3.2],
]
export const isLibraryLake = ([shore]) => shore.every(([x, z]) => x > 1155 && x < 1232 && z > 343 && z < 426)

// Round only the last few metres of a bend. Long straight tangents stay
// straight and every end of a junction stays fixed.
export function roundBends(points, loop = false) {
  const n = points.length
  const curve = []
  for (const [i, [x, z]] of points.entries()) {
    if (!loop && (!i || i === n - 1)) {
      curve.push([x, z])
      continue
    }
    const [a, b] = points[(i + n - 1) % n],
      [c, d] = points[(i + 1) % n]
    const u = Math.min(0.4, 3 / Math.hypot(a - x, b - z))
    const v = Math.min(0.4, 3 / Math.hypot(c - x, d - z))
    for (let j = 0; j <= 4; j++) {
      const t = j / 4,
        l = (1 - t) ** 2 * u,
        r = t * t * v
      curve.push([x + (a - x) * l + (c - x) * r, z + (b - z) * l + (d - z) * r])
    }
  }
  return curve
}

// Start and finish on the existing plaza paving, overlapping at junctions.
export function ribbon(width, controls) {
  const points = roundBends(controls)
  const left = [],
    right = []
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i]
    const [a, b] = points[Math.max(0, i - 1)]
    const [u, v] = points[Math.min(points.length - 1, i + 1)]
    const k = (width * 0.5) / Math.hypot(v - b, u - a)
    left.push([x + (v - b) * k, z - (u - a) * k])
    right.push([x - (v - b) * k, z + (u - a) * k])
  }
  return left.concat(right.reverse())
}
export const northPaths = [
  // Only the two CASE portico walks meet this promenade. Keep the lawn open.
  rect(1099, 334.23, 1213.3, 337.37),
  ribbon(3.8, [
    [1173.7, 335.1],
    [1165, 345.6],
    [1159.7, 354],
    [1156, 369],
    [1153.4, 386],
    [1153.5, 399],
    [1157.3, 410],
    [1163.9, 421.5],
    [1172, 432],
    [1172, 446],
  ]),
  ribbon(3.7, [
    [1211, 335.4],
    [1223, 346.6],
    [1231.7, 358.7],
    [1234, 371],
    [1235.6, 389.8],
    [1238, 411],
    [1238.1, 421],
    [1237.3, 424.3],
  ]),
  // The existing diagonal walk owns the southeast bend and the GL–OE
  // cross section. End both new strips on its edge.
  [
    [1170.7, 430.15],
    [1170.7, 433.75],
    [1221.06, 433.75],
    [1226.52, 430.15],
  ],
  // Threshold strips bridge the last bit of turf up to the GL terrace.
  rect(1123.32, 438.54, 1124.08, 442.28),
  rect(1222.2, 433.72, 1227.9, 435.08),
  // Pedestrian links from the east and west arcades to the lawn
  rect(1082, 507.65, 1139, 511.55),
  rect(1207, 506.85, 1274, 512.35),
  ribbon(3.06, [
    [1255, 442],
    [1254, 459],
    [1257, 472],
    [1264, 489],
    [1268, 500],
    [1271.4, 510],
  ]),
  ribbon(2.86, [
    [1121.6, 439.3],
    [1123, 442],
    [1124.15, 446],
    [1124.45, 453.8],
  ]),
  // Lake-side diagonal cutting past the grove to the VH arcade
  ribbon(3.14, [
    [1124, 335.7],
    [1130, 349],
    [1138.6, 368],
    [1146.4, 386],
    [1153.7, 401.6],
  ]),
]
// Explicitly placed planting replaces both generic verge systems in the
// forecourts. Keep the lane beside the west pond clear to the waterline.
export const northReserves = [
  [1016, 455, 17, 16],
  [1020, 357, 38, 9],
  [1062.9, 348, 63.1, 99],
  [1098, 440, 27, 14],
  [1126, 436, 102, 119],
  [1240, 315, 55, 128],
  [1099, 332, 138, 7],
  [1126, 339, 114, 97],
  [1114, 436, 12.25, 21],
  [1228, 435, 64, 75],
  [1057, 496, 219, 26],
]
