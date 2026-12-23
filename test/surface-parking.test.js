import { fitsGarage, floorAt } from '../src/garages.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { lotSpaces } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { drive } from './drive.js'

const half = carLength / 2
const width = carWidth / 2
const bays = lotSpaces.map((b) => ({ ...b, u: Math.sin(b.angle), v: Math.cos(b.angle) }))

// The swept footprint of a straight pullout is an elongated car rectangle.
// Test both pairs of separating axes, including skewed and end-on neighbours.
function intersects(b, other, travel) {
  const length = half + Math.abs(travel) / 2
  const x = b.x + (b.u * travel) / 2 - other.x,
    z = b.z + (b.v * travel) / 2 - other.z
  const cos = Math.abs(b.u * other.u + b.v * other.v)
  const sin = Math.abs(b.u * other.v - b.v * other.u)
  return (
    Math.abs(x * b.u + z * b.v) < length + half * cos + width * sin &&
    Math.abs(x * b.v - z * b.u) < width + half * sin + width * cos &&
    Math.abs(x * other.u + z * other.v) < half + length * cos + width * sin &&
    Math.abs(x * other.v - z * other.u) < width + length * sin + width * cos
  )
}

function paved(b, travel) {
  const start = Math.min(travel, 0) - half
  const length = Math.abs(travel) + carLength
  const steps = Math.ceil(length / 0.24)
  for (let i = 0; i <= steps; i++) {
    const d = start + (length * i) / steps
    for (const w of [-width, 0, width])
      if (!onStreet(b.x + d * b.u + w * b.v, b.z + d * b.v - w * b.u)) return false
  }
  return true
}

test('Every surface stall fits a car and has a clear five-metre pullout', () => {
  assert.ok(bays.length >= 4631)
  for (const b of bays) {
    const close = bays.filter((c) => c !== b && Math.abs(c.x - b.x) < 11 && Math.abs(c.z - b.z) < 11)
    const name = [b.x, b.z].join(', ')
    assert.ok(!close.some((c) => intersects(b, c, 0)), 'Overlapping stalls at ' + name)
    assert.ok(
      [5, -5].some((d) => paved(b, d) && !close.some((c) => !c.open && intersects(b, c, d))),
      'Blocked pullout at ' + name,
    )
  }
})

test('Surface aisles and row ends clear the entire car in both directions', () => {
  const paths = [
    // Studio, support and athletic lots
    [
      [186, 495],
      [186, 548],
    ],
    [
      [244, 549.7],
      [279, 549.7],
    ],
    [
      [241, 686],
      [241, 780],
    ],
    [
      [303, 659.8],
      [315, 659.8],
    ],
    [
      [367, 701],
      [367, 734],
    ],
    [
      [377, 515],
      [377, 541],
    ],
    [
      [383.3, 515],
      [383.3, 541],
    ],
    [
      [447, 425.4],
      [511, 425.4],
    ],
    [
      [520, 425],
      [539, 425],
    ],
    [
      [477, 937],
      [516, 937],
    ],
    [
      [316, 1085],
      [319, 1205],
    ],
    [
      [267.6, 1015],
      [268.9, 1080],
    ],
    [
      [677, 1135.9],
      [707, 1135.9],
      [738, 1133],
      [781, 1131.6],
      [864, 1131],
    ],
    [
      [653, 1373],
      [894, 1367],
    ],
    [
      [651, 1390.8],
      [855, 1385.6],
    ],
    // Law, library and medical courts
    [
      [694, 360],
      [694, 305],
    ],
    [
      [769, 413],
      [796, 380],
    ],
    [
      [1115, 472],
      [1115, 490],
    ],
    [
      [1495, 125],
      [1495, 175],
    ],
    [
      [1377, 487],
      [1448, 487],
    ],
    [
      [1390, 495.6],
      [1444, 495.6],
    ],
    [
      [1386.4, 519],
      [1386.4, 552],
    ],
    [
      [1123, 963],
      [1100, 963],
    ],
    // SW 16th and the southern parking rows
    [
      [1488.6, 756],
      [1531.6, 702],
    ],
    [
      [1667, 770],
      [1610, 770],
    ],
    [
      [1404, 900],
      [1453, 837],
    ],
    [
      [1408, 922],
      [1424, 921.8],
      [1435, 920.3],
      [1446, 917.5],
      [1457, 912.7],
      [1470, 903.3],
      [1498, 869],
    ],
    [
      [1372, 1005.6],
      [1615, 993.7],
    ],
    [
      [1376, 987],
      [1457, 983],
    ],
    [
      [1375, 970],
      [1456, 966],
    ],
    [
      [1492, 964],
      [1618, 958],
    ],
    [
      [1495, 981.5],
      [1615, 975.7],
    ],
    [
      [1388, 1069.1],
      [1685, 1053.5],
    ],
    [
      [1660, 1019],
      [1681, 1018],
    ],
    [
      [1617, 1039.7],
      [1680, 1037],
    ],
  ]
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.2)
      const angle = Math.atan2(u - x, v - z)
      for (let j = 0; j <= steps; j++) {
        const a = x + ((u - x) * j) / steps,
          b = z + ((v - z) * j) / steps
        for (const heading of [angle, angle + Math.PI])
          assert.equal(drive(a, b, 0, heading), 0, 'Blocked at ' + [a, b])
      }
    }
  }
})

test('Tire clearance at the utility gate, PG5 turn, library and visitor drive preserves the verges', () => {
  // The front axle stops before the gate. The bumper can overhang the curb.
  for (const [x, z, dx, dz] of [
    [1012, 377, 0, 1],
    [1014, 377, 0, 1],
    [1058, 464.5, 1, 0],
    [1326, 213.6, 7.5, -9],
    [1329.2, 209.76, 7.5, -9],
    [916.27, 158.52, -4, 1.5],
    [918.81, 192.47, 3.2, 1],
  ]) {
    const y = floorAt(x, z, 0)
    assert.notEqual(y, null)
    for (const angle of [Math.atan2(dx, dz), Math.atan2(-dx, -dz)])
      assert.ok(fitsGarage(x, z, angle, y), 'Wheel off pavement at ' + [x, z])
  }
  for (const [x, z] of [
    [1012, 375],
    [1325, 208],
    [917, 170],
    [1057, 467],
    [380.5, 520],
  ])
    assert.ok(!onStreet(x, z), 'Missing curb at ' + [x, z])
})

test('West frontage sidewalks have continuous curbs and paved driveway openings', () => {
  for (const [top, bottom, sidewalk, parking] of [
    [695, 718, 232, 230],
    [726, 751, 233, 231],
    [761, 783, 234, 232],
  ]) {
    for (let z = top; z <= bottom; z += 0.5) {
      assert.ok(!onStreet(sidewalk, z), 'Missing NOAA divider at ' + z)
      assert.ok(onStreet(parking, z), 'Grass in NOAA row at ' + z)
    }
  }
  for (const z of [691, 722, 756])
    for (let x = 223; x < 240; x += 0.5) assert.ok(onStreet(x, z), 'Blocked entrance at ' + [x, z])
  for (let x = 240; x < 287; x += 0.5) {
    assert.ok(!onStreet(x, 560), 'Missing studio sidewalk at ' + x)
    assert.ok(onStreet(x, 550), 'Grass in studio aisle at ' + x)
  }
  for (const x of [241.5, 255, 265])
    for (let z = 554; z <= 560; z += 0.5) assert.ok(!onStreet(x, z), 'Split planting bed at ' + [x, z])
})

test('Straight curb runs stay clear on the pavement side and retain the verge', () => {
  // Probe both sides at half-metre intervals so wholesale paving also fails.
  for (const [x, z, end, bottom, sign] of [
    [722, 400.56, 757, 379.71, -1],
    [749, 451.77, 791, 453.62, -1],
    [541, 945.15, 560, 952.46, 1],
    [566, 962.9, 640, 962.52, 1],
    [450, 416.94, 504, 416.94, 1],
  ]) {
    for (let u = x; u <= end; u += 0.5) {
      const v = z + ((bottom - z) * (u - x)) / (end - x)
      assert.ok(onStreet(u, v + sign), 'Curb obstruction at ' + [u, v])
      assert.ok(!onStreet(u, v - sign), 'Paved verge at ' + [u, v])
    }
  }
})

test('Tennis medians remain continuous between facing rows', () => {
  for (const [z, start, end] of [
    [435.25, 451, 511],
    [454.25, 427, 487],
    [473.3, 422, 468],
    [492.75, 395, 452],
    [512.2, 392, 445],
    [531.75, 392, 437],
  ]) {
    for (let x = start; x <= end; x += 0.5) {
      assert.ok(!onStreet(x, z), 'Break in tennis divider at ' + [x, z])
      for (const side of [-1, 1]) assert.ok(onStreet(x, z + side * 9), 'Blocked tennis aisle at ' + [x, z])
    }
  }
})

test('Lot 9 leaves the unmarked apron open between the last two north rows', () => {
  for (let x = 792; x <= 806; x += 0.5) {
    for (let z = 296; z <= 321; z += 0.5) assert.ok(onStreet(x, z), 'Unexpected curb at ' + [x, z])
  }
  assert.ok(!bays.some(({ x, z }) => x >= 792 && x <= 806 && z >= 296 && z <= 321))
  for (let z = 286; z < 321; z += 0.5) assert.ok(!onStreet(818.5, z), 'Break in east divider at ' + z)
})
