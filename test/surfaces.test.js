import assert from 'node:assert/strict'
import test from 'node:test'
import adjustments from '../scripts/surface-adjustments.json' with { type: 'json' }
import { ShapeUtils, Vector2 } from 'three'
import { paths } from '../src/court-site.js'
import { inCrossing } from '../src/markings.js'
import { nearby } from '../src/route.js'
import { onStreet, roads, stalls } from '../src/streets.js'

// Bucket edges by northing so route sweeps can test the full campus mesh,
// including holes, without iterating over every vertex for each step.
function contains(polygons) {
  const rows = new Map()
  for (const rings of polygons) {
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        for (let z = Math.floor(Math.min(b, v)); z <= Math.floor(Math.max(b, v)); z++) {
          if (!rows.has(z)) rows.set(z, new Map())
          const row = rows.get(z)
          if (!row.has(rings)) row.set(rings, [])
          row.get(rings).push([a, b, u, v])
        }
        a = u
        b = v
      }
    }
  }
  return (x, z) => {
    const row = rows.get(Math.floor(z))
    if (!row) return false
    for (const edges of row.values()) {
      let inside = false
      for (const [a, b, u, v] of edges)
        if (z > b !== z > v && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
      if (inside) return true
    }
    return false
  }
}
const paved = contains(paths)

function follow(points, check) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i]
    const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.25)
    for (let j = 0; j <= steps; j++) {
      const a = x + ((u - x) * j) / steps,
        b = z + ((v - z) * j) / steps
      assert.ok(check(a, b), 'Surface break at ' + [a, b])
    }
  }
}

test('Ryder garden and the lake walk reach the west library arcade on pavement', () => {
  follow(
    [
      [934, 504],
      [954, 502.4],
      [974, 500],
      [975.4, 497],
      [975, 495],
      [991, 493.5],
      [1001, 493.3],
      [1010, 496.2],
      [1025, 503.4],
      [1045, 514],
      [1062, 514.5],
      [1072, 513.4],
      [1086, 513],
      [1097, 512],
      [1104, 510],
      [1132, 510],
    ],
    paved,
  )
  follow(
    [
      [937, 487.7],
      [943, 485.8],
      [949, 485.2],
      [954, 484.8],
    ],
    paved,
  )
  assert.equal(paved(1084, 509), false, 'No second path ending in turf')
  assert.equal(paved(954, 510), false, 'Keep the garden inside the loop')
})

test('The arena crossing, Wertheim turn and east palm walk meet their landings', () => {
  follow(
    [
      [534, 441.6],
      [538, 448],
      [546, 461],
    ],
    paved,
  )
  follow(
    [
      [1351, 974.2],
      [1357.4, 974.2],
      [1357.4, 958],
    ],
    paved,
  )
  follow(
    [
      [1610, 826.6],
      [1632, 827.4],
      [1660, 828.2],
      [1701, 830.4],
    ],
    paved,
  )
  follow(
    [
      [1632, 827.4],
      [1634, 850],
      [1635, 860],
    ],
    paved,
  )
  assert.equal(paved(1629, 844), false, 'Single lawn spur')
})

test('PG6 exit and PC service approach have continuous asphalt and no parked cars', () => {
  const clear = (x, z) => onStreet(x, z) && !nearby(x, z, false, 2.25)
  follow(
    [
      [1163, 149],
      [1170, 151],
      [1176, 153],
      [1180, 156],
      [1180, 162],
    ],
    clear,
  )
  follow(
    [
      [1199, 720],
      [1198, 712],
      [1199, 709],
      [1202, 709],
    ],
    clear,
  )
  assert.ok(inCrossing(1168, 153))
  assert.equal(onStreet(1169, 162), false)
  const row = stalls.filter(([x, z, , h]) => !h && x > 1163 && x < 1175 && z > 150 && z < 187)
  assert.equal(row.length, 4)
  for (const [x, z, a] of row) {
    assert.ok(z > 169)
    for (const l of [-2.675, 2.675])
      for (const w of [-1.38, 1.38])
        assert.ok(onStreet(x + l * Math.sin(a) + w * Math.cos(a), z + l * Math.cos(a) - w * Math.sin(a)))
  }
})

test('Every shared surface triangulates to its area with planting and curb holes removed', () => {
  const area = (ring) => Math.abs(ShapeUtils.area(ring))
  for (const rings of [...paths, ...roads]) {
    const [outer, ...holes] = rings.map((r) => r.map((p) => new Vector2(...p)))
    const expected = area(outer) - holes.reduce((sum, h) => sum + area(h), 0)
    const faces = ShapeUtils.triangulateShape(outer, holes)
    const vertices = outer.concat(...holes)
    const actual = faces.reduce((sum, face) => sum + area(face.map((i) => vertices[i])), 0)
    assert.ok(
      expected > 0 && Math.abs(actual - expected) < 0.001,
      'Folded or missing surface near ' + rings[0][0],
    )
  }
})

// Sample both shoulders as well as the centre. A corner contact between
// polygons leaves grass in the route even if the centre line is continuous.
function sidewalk(points) {
  follow(
    points,
    (x, z) => paved(x, z) && paved(x - 0.4, z) && paved(x + 0.4, z) && paved(x, z - 0.4) && paved(x, z + 0.4),
  )
}

test('Graham court forks reach both Gold arcade passages without lawn spurs', () => {
  sidewalk([
    [1247.5, 689],
    [1247.3, 710],
    [1246.9, 754],
  ])
  sidewalk([
    [1257, 691],
    [1247.5, 699.6],
    [1256.3, 708],
    [1256.3, 710],
  ])
  sidewalk([
    [1272.8, 689],
    [1272.8, 710],
    [1272.25, 758.5],
    [1306, 721],
  ])
  for (const x of [1262, 1283]) assert.equal(paved(x, 692), false)
})

test('University Drive connects the PG6 loop, PCA canopy and CASE bridge approaches', () => {
  sidewalk([
    [1030, 217.4],
    [1035, 216],
    [1046, 205.5],
    [1053.4, 210.5],
    [1057, 214],
    [1062, 216],
    [1070, 216.6],
    [1079, 216.1],
    [1086, 215.1],
    [1091, 213.6],
    [1102, 207],
    [1110, 209],
    [1124, 209.7],
    [1140, 207.3],
    [1157, 205.3],
  ])
  sidewalk([
    [1035, 216],
    [1038, 220.4],
    [1044, 221.8],
    [1050, 221.4],
    [1054, 219.5],
    [1057, 214],
  ])
  sidewalk([
    [1036, 253],
    [1043, 253.2],
    [1052, 250.2],
    [1074, 245.5],
    [1092, 241],
    [1106, 236.8],
  ])
  sidewalk([
    [1047, 252],
    [1050.5, 258.5],
    [1067.7, 275.8],
    [1068, 277.5],
    [1082, 243.5],
  ])
  sidewalk([
    [1112, 235.6],
    [1130, 232],
    [1145, 229.6],
    [1168, 227],
    [1168, 236.6],
    [1162.75, 236.6],
    [1162.75, 239],
  ])
  sidewalk([
    [1130, 232],
    [1141, 238],
    [1152.9, 241.1],
  ])
  assert.equal(paved(1046, 215), false)
})

test('Maison lake walk and Lot 15 garden routes have continuous paving', () => {
  sidewalk([
    [1001, 619],
    [1015, 605],
    [1034, 587],
    [1050, 571],
    [1066, 555],
  ])
  sidewalk([
    [1011, 673],
    [1024, 658.8],
    [1047, 658.1],
    [1047, 630],
    [1049, 624],
    [1053, 620],
    [1065, 610.3],
    [1067.5, 610.3],
    [1067.5, 642],
  ])
  sidewalk([
    [1053, 709],
    [1099, 662],
    [1099, 651],
  ])
  assert.equal(paved(1040, 635), false)
})

test('Campus connections keep both shoulders paved up to each curb and threshold', () => {
  const asphalt = contains(roads)
  const hardscape = (x, z) => paved(x, z) || asphalt(x, z)
  for (const [width, ...points] of adjustments.links) {
    assert.ok(width >= 1.2)
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      const length = Math.hypot(u - x, v - z)
      const dx = (u - x) / length,
        dz = (v - z) / length
      // Stay just inside the flat caps. At a curb the road clips the landing.
      for (const offset of [-0.4, 0, 0.4]) {
        const point = (t) => [x + t * dx - offset * dz, z + t * dz + offset * dx]
        follow([point(0.04), point(length - 0.04)], hardscape)
      }
    }
  }
})

test('The north, west and health walks stay connected beyond the old lawn ends', () => {
  sidewalk([
    [850.13, 270],
    [850.96, 305],
  ])
  sidewalk([
    [1083.4, 312.9],
    [1088.4, 323.7],
    [1089, 335.4],
  ])
  sidewalk([
    [1332.9, 429.3],
    [1325.5, 427.6],
    [1308.5, 426.84],
  ])
  sidewalk([
    [280.9, 499.6],
    [282.2, 496.9],
    [302.7, 496.5],
  ])
  sidewalk([
    [736.1, 889.84],
    [715.5, 894.86],
  ])
  // Adjacent paths can bound separate planting strips. Preserve these gaps.
  for (const [x, z] of [
    [496.8, 120.8],
    [574.5, 415.2],
  ]) {
    assert.equal(paved(x, z), false)
    assert.equal(onStreet(x, z), false)
  }
  assert.equal(paved(1157, 242), false, 'Keep the bridge tower out of the path mesh')
  assert.equal(paved(1106, 888), false, 'Leave the asphalt crossing exposed')
  assert.ok(onStreet(1106, 888))
})

test('West, north and housing approaches carry a pedestrian through each turn', () => {
  sidewalk([
    [661, 475.1],
    [659.2, 475.1],
    [657.4, 476.1],
    [648.6, 476.1],
    [647, 477.2],
  ])
  sidewalk([
    [1253, 227.4],
    [1244.4, 227],
    [1242.6, 225.2],
    [1242.6, 221],
  ])
  sidewalk([
    [1096.2, 926],
    [1101.5, 926.1],
  ])
  sidewalk([
    [715.55, 594],
    [715.55, 590.6],
  ])
  sidewalk([
    [1206.4, 191.9],
    [1206.4, 190.3],
  ])
})

test('Shared landing outlines meet the walk mesh without covering adjacent asphalt', () => {
  const landing = contains(adjustments.landings)
  const asphalt = contains(roads)
  for (const [ring] of adjustments.landings) {
    const xs = ring.map(([x]) => x)
    const zs = ring.map(([, z]) => z)
    let samples = 0
    for (let x = Math.min(...xs) + 0.25; x < Math.max(...xs); x += 0.5)
      for (let z = Math.min(...zs) + 0.25; z < Math.max(...zs); z += 0.5) {
        if (!landing(x, z)) continue
        assert.ok(!asphalt(x, z))
        assert.ok(
          paved(x, z) || paved(x + 0.01, z) || paved(x - 0.01, z) || paved(x, z + 0.01) || paved(x, z - 0.01),
        )
        samples++
      }
    assert.ok(samples > 0)
  }
})

test('Short separations at the west and housing curbs keep the asphalt visible', () => {
  const asphalt = contains(roads)
  for (const segment of [
    [
      [343.59, 583.44],
      [343.8, 583.44],
    ],
    [
      [1043.66, 901.97],
      [1045.92, 903.64],
    ],
  ])
    follow(segment, (x, z) => asphalt(x, z) && !paved(x, z))
})

test('Open passages at Deuxième Maison and Primera Casa connect on both sides of the old breaks', () => {
  sidewalk([
    [1068.9, 587.6],
    [1069.6, 587.6],
    [1072.5, 589],
    [1072.75, 589.05],
  ])
  sidewalk([
    [1141.7, 663],
    [1141.7, 655.9],
  ])
})

test('The northeast diagonal and the east approach join their receiving walks', () => {
  sidewalk([
    [1505.4, 260.1],
    [1524, 241.2],
  ])
  sidewalk([
    [1488.4, 543.2],
    [1488, 545],
    [1472.6, 551.6],
  ])
  sidewalk([
    [548.2, 414.2],
    [552.86, 424.1],
  ])
  sidewalk([
    [608.2, 1296.2],
    [600.45, 1306.34],
  ])
})

test('Panther’s southeast exit goes straight to East Campus Circle with no loop to SW 11th', () => {
  for (const z of [368.5, 370, 371.5])
    follow(
      [
        [627, z],
        [655, z],
      ],
      onStreet,
    )
  for (const z of [345, 360, 380, 390, 400]) {
    follow(
      [
        [632, z],
        [646, z],
      ],
      (x, z) => !onStreet(x, z),
    )
  }
  follow(
    [
      [645, 345],
      [645.5, 360],
      [646.4, 366],
    ],
    paved,
  )
  follow(
    [
      [649, 377],
      [652, 391],
      [654, 399],
    ],
    paved,
  )
})
