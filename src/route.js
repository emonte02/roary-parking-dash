import { CatmullRomCurve3, Vector3 } from 'three'
import { clearVerge, point, stalls, scale, north, west } from './streets.js'
import { garages, garageAt, floorAt, fitsGarage, rampAt, rampHeight } from './garages.js'
export { garages }
export function clearForProp(x, z, radius) {
  return clearVerge(x, z, radius) && !garageAt(x, z, radius + 1)
}
export const lotSpaces = stalls
  .filter((b) => !b[3])
  .map(([x, z, angle, , width, use], i) => ({ x, z, angle, width, use, open: (i * 179) % 13 < 3 }))
// Keep three actual stripe pairs open along the introductory Lot 9 aisle.
// Their coordinates stay fixed even when new rows are added to the survey.
for (const row of [218, 223, 237]) {
  const dist = (bay) => Math.hypot(bay.x - 626 * scale, bay.z - row * scale)
  const closest = lotSpaces.reduce((a, b) => (dist(a) < dist(b) ? a : b))
  if (dist(closest) < 2) closest.open = true
}
// Keep the parking approaches open after a resurvey. Reserved spaces stay
// clear of parked cars and remain excluded from scoring in nearby().
for (const [x, z] of [
  // Lot 27 has perpendicular end stalls in the same turning envelope
  // as the side rows. Keep those corners open for the accessible pair.
  [261.1, 706.16],
  [254.71, 732.28],
  [254.77, 735.02],
  [387.728, 920.54],
  [295.58, 920.148],
  [307.06, 919.896],
  [181.88, 490.61],
  [187.17, 490.61],
  [267.89, 543.87],
  [1541.31, 179.07],
  [989.16, 619.04],
  // Lot 15's west row is empty in the survey. Both shared hatches
  // stay legible on approach, including from the Duplicating Center.
  [973.56, 614.46],
  [974.95, 619.24],
  [975.93, 622.63],
  [977.31, 627.42],
  [1582.38, 773.68],
  [1499.75, 407.23],
  [1511.99, 443.03],
  [1514.66, 442.95],
  [1519.26, 422.99],
  [1527.19, 442.62],
  [1531.38, 428.29],
  [1555.43, 385.58],
  [1557.79, 384.31],
  [1633.39, 419.05],
  [1633.55, 429.12],
  [1633.66, 434.46],
  [1644.84, 412.3],
  [1645.32, 444.55],
  [1650.18, 412.11],
  [1655.51, 411.93],
  [1666.66, 443.61],
  [1698.2, 458.42],
  [1163.91, 778.38],
  [1147.95, 857.99],
  [839.07, 750.38],
  [1102.91, 957.05],
  [1007.2, 977.65],
  [895.02, 728.59],
  [1036.58, 900.87],
  [1047.36, 847.12],
  [952.85, 717.39],
  [924.91, 730.13],
  [837.12, 636.56],
  [429.53, 469],
  [346.4, 580.1],
  [346.4, 590.94],
]) {
  const space = lotSpaces.find((bay) => bay.x === x && bay.z === z)
  if (space) space.open = true
}
export const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
const cells = new Map()
const key = (x, z) => Math.floor(x / 12) * 1000 + Math.floor(z / 12)
for (const bay of lotSpaces) {
  const id = key(bay.x, bay.z)
  if (!cells.has(id)) cells.set(id, [])
  cells.get(id).push(bay)
}
export function nearby(x, z, open, radius) {
  let best = null,
    d = radius
  for (let u = -1; u <= 1; u++)
    for (let v = -1; v <= 1; v++) {
      const group = cells.get(key(x, z) + 1000 * u + v)
      if (!group) continue
      for (const bay of group) {
        // Reserved bays keep their visual occupancy and collision checks.
        if (open !== bay.open || (open && bay.use)) continue
        const dist = Math.hypot(x - bay.x, z - bay.z)
        if (dist < d) {
          d = dist
          best = bay
        }
      }
    }
  return best
}
export function drivable(x, z) {
  return floorAt(x, z) !== null
}
export function route(points, keepOnRoad = false, garage = null) {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)))
  curve.arcLengthDivisions = 900
  const length = curve.getLength()
  return {
    length,
    sample(m, side = 0) {
      const t = clamp(m / length, 0, 1)
      const p = curve.getPointAt(t),
        f = curve.getTangentAt(t)
      // Tight turns need a narrower lateral range than the straights.
      // Funnel the guided lane into the actual entrance, independent of
      // obstacle dodging on the approach. Use the inbound lane on split ramps.
      if (garage && keepOnRoad) {
        const gate = garage.gates[0]
        const distance = Math.hypot(p.x - gate.x, p.z - gate.z)
        const inside = garageAt(p.x, p.z) === garage
        const ramp = garage.ramps[0]
        const run = ramp ? Math.abs(ramp.end - ramp.x) : 0
        const blend = inside ? clamp((distance - run - 1) / 12, 0, 1) : clamp((distance - 4) / 19, 0, 1)
        const weight = blend * blend * (3 - 2 * blend)
        side = (inside ? 0 : side * weight) + gate.offset * (1 - weight)
      }
      if (keepOnRoad) {
        const inside = (offset) => drivable(p.x - f.z * offset, p.z + f.x * offset)
        const angle = Math.atan2(f.x, f.z)
        const fits = (offset) => {
          const x = p.x - f.z * offset,
            z = p.z + f.x * offset
          return fitsGarage(x, z, angle, floorAt(x, z))
        }
        const direction = Math.sign(side)
        while (
          Math.abs(side) > 0.1 &&
          !(inside(side) && inside(side + direction * 1.15) && inside(side - direction * 1.15) && fits(side))
        )
          side -= direction * 0.1
        if (!inside(side) || !fits(side)) side = 0
      }
      const x = p.x - f.z * side,
        z = p.z + f.x * side
      const ramp = garage?.y && rampAt(garage, x, z)
      const y =
        ramp && ramp === garage.ramps[0]
          ? rampHeight(ramp, x)
          : garage?.y && garageAt(x, z) === garage
            ? garage.y
            : 0
      return { x, y, z, angle: Math.atan2(f.x, f.z) }
    },
  }
}
export function driveRoute(g, mode) {
  let pts
  if (g.number === 3) {
    pts = [
      ...west.slice(0, 9),
      [572, 426],
      [594, 415],
      [611, 415],
      // Turn onto East Campus Circle at the scramble. The first
      // driveway on the left is exit-only. Enter at the north loop.
      [632, 416],
      [649, 414],
      [663, 408],
      [667, 404],
      [667, 398],
      [658, 371],
      [655, 359],
      [655, 337],
      [653, 331],
      [649, 329],
      [644, 328],
      [642, 325],
      [641, 316],
      [638, 309],
      [633, 307],
    ]
  } else if (g.number >= 4) {
    const start = mode === 'class' ? 8 : 0
    pts = north.slice(start).filter(([x]) => x < g.turn - 9)
    const bends = {
      6: [
        [1017, 236],
        [1022, 221],
        [1022, 166],
        [1022, 140],
        [1025, 130],
        [1033, 127],
      ],
      4: [
        [1176, 214],
        [1181.5, 202],
        [1181.5, 172],
        [1182, 164],
        [1186, 159],
        [1191, 158],
      ],
      5: [
        [1324, 216],
        [1331.5, 207],
        [1331.4, 176],
        [1331.1, 164],
        [1331.6, 157],
        [1335, 152.5],
        [1339, 151.5],
      ],
    }
    pts.push(...bends[g.number])
  } else if (g.number === 1) {
    pts = [
      [1245, 345],
      [1236, 401],
      [1227, 470],
      [1234, 496],
      [1245, 516],
      [1265, 533],
      [1288, 548],
      [1309, 572],
      [1316, 598],
      [1312, 626],
      [1304, 651],
      [1297, 665],
      [1275, 669],
      [1208, 669],
      [1146, 668],
      [1118, 668],
      [1109, 660],
    ].map(point)
  } else {
    pts = [
      [1464, 670],
      [1416, 669],
      [1351, 670],
      [1321, 669],
      [1308, 664],
      [1294, 667],
      [1276, 669],
      [1208, 669],
      [1146, 668],
      [1112, 670],
      [1109, 680],
    ].map(point)
  }
  const gate = g.gates[0]
  const indoor = [[gate.x, gate.z], ...g.approach, [g.x, g.z]]
  const path = route([...pts, ...indoor], true, g)
  path.entry = path.length - route(indoor).length
  return path
}
export function obstacles(length, day = 1, entry = Infinity) {
  const list = []
  const beforeTurn = Math.min(length - 59, entry - 30)
  for (let d = 38, i = 0; d < beforeTurn; d += 31, i++) {
    const side = [3, -3, 0, 3, 0, -3][(i + day - 1) % 6]
    list.push({ d, side, kind: i % 3 === 1 ? 'car' : 'cone', hit: false })
    for (let n = 0; n < 3; n++)
      list.push({ d: d - 8 + 4 * n, side: side > 0 ? -1 : 3, kind: 'coin', hit: false })
  }
  return list
}

export function walkRoute(g, dest) {
  const gate = g.gates[0]
  const via = {
    1: [
      [1320, 789],
      [1300, 790],
      [1297, 705],
    ],
    2: [
      [1320, 803],
      [1299, 806],
      [1296, 900],
    ],
    3: [
      [641, 307],
      [645, 331],
      [645, 359],
      [648, 375],
      [652, 391],
      [653.6, 400],
      [656, 404],
      [659, 416],
      [656, 419],
    ],
    4: [
      [1182, 158],
      [1181, 177],
      [1187, 209],
      [1187.5, 222],
      [1181, 241],
    ],
    5: [
      [1332, gate.z],
      [1331, 174],
      [1330, 219],
    ],
    6: [
      [1030, 127],
      [1022, 138],
      [1022, 200],
      [1022, 230],
    ],
  }[g.number]
  // Coming from Red Garage, cross at the stripes and follow the footpath
  // east from the CASE approach. Round the corner before the plaza.
  if (g.number === 4 && dest.number === 5)
    via.push([1193, 241], [1218, 229], [1248, 228], [1280, 226.5], [1317, 227])
  else if (g !== dest) via.push([dest.finish[0] - 12, 192 * scale])
  return route([[g.x, g.z], ...g.approach.slice().reverse(), [gate.x, gate.z], ...via, dest.finish], false, g)
}
