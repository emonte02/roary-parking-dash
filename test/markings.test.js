import test from 'node:test'
import assert from 'node:assert/strict'
import offsets from '../scripts/lane-offsets.json' with { type: 'json' }
import { terrain } from '../src/shuttle.js'
import { lotSpaces } from '../src/route.js'
import {
  paintStreets,
  inCrossing,
  crossings,
  paintCrossings,
  paintArrows,
  paintBays,
} from '../src/markings.js'
import {
  corridors,
  lanes,
  onStreet,
  clearVerge,
  bridgePiers,
  northGate,
  areas,
  streetAt,
} from '../src/streets.js'

test('Yellow, white and reflector strips stay on pavement and clear of zebra crossings', () => {
  assert.ok(crossings.length >= 15)
  let count = 0
  const paint = {
    add(a, b, start, width, end = start) {
      count++
      for (const side of [-width / 2, 0, width / 2])
        for (const t of [0, 0.5, 1]) {
          const x = (a[0] + a[2] * (start + side)) * (1 - t) + (b[0] + b[2] * (end + side)) * t
          const z = (a[1] + a[3] * (start + side)) * (1 - t) + (b[1] + b[3] * (end + side)) * t
          assert.ok(onStreet(x, z), 'Off-road paint at ' + [x, z])
          assert.ok(!inCrossing(x, z), 'Lane paint on crosswalk at ' + [x, z])
        }
    },
  }
  paintStreets(paint, paint, paint)
  assert.ok(count > 25000)
})
test('Changing lane count keeps a continuous divider and a gradual taper', () => {
  const joins = new Map()
  for (const [name, n, oneway, , path] of lanes) {
    if (!name || oneway) continue
    for (const p of [path[0], path.at(-1)]) {
      const key = String(p)
      if (!joins.has(key)) joins.set(key, [])
      joins.get(key).push([name, n])
    }
  }
  const seams = new Set(
    [...joins]
      .filter(([, arms]) => arms.length === 2 && arms[0][0] === arms[1][0] && arms[0][1] !== arms[1][1])
      .map(([k]) => k),
  )
  assert.ok(seams.size >= 15)
  const visited = new Set()
  for (const [, oneway, pts] of corridors) {
    if (oneway) continue
    for (let i = 1; i < pts.length - 1; i++) {
      const key = String(pts[i].slice(0, 2))
      if (!seams.has(key)) continue
      visited.add(key)
      for (const [x, z, w, median] of [pts[i - 1], pts[i + 1]]) {
        const [a, b, edge, m] = pts[i]
        const length = Math.hypot(a - x, b - z)
        assert.ok(Math.abs(median - m) < length * 0.16 + 0.002, key)
        assert.ok(Math.abs(edge - w) < length * 0.16 + 0.002, key)
      }
    }
  }
  assert.deepEqual(visited, seams)
})
test('Entrance piers and footbridge supports stay outside traffic', () => {
  for (const dx of northGate.piers) assert.ok(clearVerge(northGate.x + dx, northGate.z, 1.18))
  for (const [x, z] of bridgePiers) assert.ok(clearVerge(x, z, 0.66))
})
test('The median stays full width at adjoining three-lane sections on SW 117th', () => {
  const road = corridors.find(([name]) => name === 'Southwest 117th Avenue')[2]
  const join = road.filter(([x, z]) => Math.hypot(x - 281, z - 284.8) < 4)
  assert.ok(join.length >= 3)
  assert.ok(join.every(([, , , half]) => half === 1.37))
})
test('The minimap locates the north entrance, PG6 and East Campus Circle', () => {
  assert.equal(streetAt(areas.find((a) => a.code === 'GATE')), 'SW 112th Ave')
  assert.equal(streetAt({ x: 1188, z: 214, angle: 1.6 }), 'University Dr')
  assert.equal(streetAt({ x: 1466, z: 513, angle: 0 }), 'E Campus Cir')
})

test('Ziff crossings break the paint on both sides of the median and meet the parking walk', () => {
  const island = crossings.filter((c) => c.style === 'spaced' && c.x < 1000 && c.z < 345)
  assert.equal(island.length, 5)
  for (const [x, z] of [
    [846, 290],
    [926.6, 270.6],
    [964, 270.6],
    [927, 331.4],
    [965.4, 331.4],
    [810, 332.4],
    [902, 240],
    [902, 249],
  ]) {
    assert.ok(inCrossing(x, z))
    assert.ok(onStreet(x, z))
  }
  for (const c of crossings.filter((c) => c.style)) {
    for (const offset of c.bars) {
      for (const t of [-1.7, 1.7])
        assert.ok(onStreet(c.x - offset * c.s + t * c.c, c.z + offset * c.c + t * c.s))
    }
  }
})

test('The three east health crossings meet both edges of the driving lanes', () => {
  for (const [x, z] of [
    [1480.55, 324.2],
    [1482.98, 382.1],
    [1483.48, 398.2],
  ]) {
    const crossing = crossings.find((c) => Math.hypot(c.x - x, c.z - z) < 0.1)
    assert.ok(crossing?.bars.length >= 9)
    for (const dx of [-3.8, 0, 3.8]) {
      assert.ok(inCrossing(x + dx, z))
      assert.ok(onStreet(x + dx, z))
    }
  }
})

test('The service drive zebra runs diagonally along the inside of the loop', () => {
  const crossing = crossings.find((c) => Math.abs(c.z - 461.77) < 0.01)
  assert.equal(crossing.style, 'spaced')
  assert.equal(crossing.bars.length, 7)
  assert.ok(inCrossing(1463.53, 459.1))
  assert.ok(inCrossing(1462.35, 464.2))
  assert.ok(!inCrossing(1466, 462))
})

test('Crossing borders and entire directional arrows fit the asphalt, including their outer corners', () => {
  function verify(draw, isCrossing) {
    let count = 0
    draw({
      add(a, b, offset, width, end = offset) {
        count++
        for (let j = 0; j <= 20; j++) {
          const t = j / 20
          for (const side of [-0.5, 0, 0.5]) {
            const startOffset = offset + width * side,
              endOffset = end + width * side
            const x = (a[0] + a[2] * startOffset) * (1 - t) + (b[0] + b[2] * endOffset) * t
            const z = (a[1] + a[3] * startOffset) * (1 - t) + (b[1] + b[3] * endOffset) * t
            assert.ok(onStreet(x, z), 'Paint over curb at ' + [x, z])
            if (!isCrossing) assert.ok(!inCrossing(x, z), 'Arrow inside zebra at ' + [x, z])
          }
        }
      },
    })
    return count
  }
  assert.ok(verify(paintCrossings, true) > 2000)
  assert.ok(verify(paintArrows, false) > 300)
})

test('Adjusted lane stations follow the same geometry as the paint through long curves', () => {
  for (const [index, x, z, u, v] of offsets) {
    const [name, , oneway, , points] = lanes[index]
    assert.deepEqual(points[0], [x, z])
    assert.deepEqual(points.at(-1), [u, v])
    const runs = corridors.filter(([, direction]) => direction === oneway)
    for (const [a, b] of points) {
      const matches = runs.some(([, , path]) => path.some(([px, pz]) => Math.hypot(px - a, pz - b) < 0.05))
      assert.ok(matches, 'Detached lane on ' + name + ' at ' + [a, b])
    }
  }
})

test('Standard parking stripes use their own bay edge, including shorter ends at curbs', () => {
  const standard = lotSpaces.filter((space) => !space.width)
  let count = 0
  paintBays(
    {
      add(a, b, offset, width) {
        const space = standard[Math.floor(count / 2)]
        const sign = count % 2 ? 1 : -1
        count++
        const length = Math.hypot(b[0] - a[0], b[1] - a[1])
        assert.ok(length >= 4.58 && length <= 5.351)
        assert.ok(sign * offset > 1.05 && sign * offset < 1.61)
        assert.equal(width, 0.105)
        assert.ok(Math.hypot(a[0] - space.x, a[1] - space.z) <= 2.676)
        assert.ok(Math.hypot(b[0] - space.x, b[1] - space.z) <= 2.676)
      },
    },
    lotSpaces,
  )
  assert.equal(count, standard.length * 2)
})

test('SW 11th at Panther has four perimeter crossings and both diagonals', () => {
  const scramble = crossings.filter(({ x, z }) => Math.hypot(x - 665, z - 406) < 12)
  assert.equal(scramble.filter((c) => c.style === 'perimeter').length, 4)
  const diagonals = scramble.filter((c) => c.style === 'diagonal')
  assert.equal(diagonals.length, 2)
  assert.ok(Math.abs(Math.cos(diagonals[0].a - diagonals[1].a)) < 0.15)
  for (const c of scramble) assert.ok(c.bars.length >= 8)
  for (const [x, z] of [
    [658, 409],
    [663, 397],
    [671, 404],
    [669, 416],
    [665, 406],
  ]) {
    assert.ok(onStreet(x, z) && inCrossing(x, z))
  }
})

test('Unstriped service corridors retain their drive axes without adding centerlines', () => {
  const aisles = corridors.filter(([, , , painted]) => painted === false)
  assert.ok(aisles.length > 0)
  for (const [name, , points] of aisles) {
    assert.equal(name, '')
    assert.ok(points.every(([, , edge, median]) => edge <= 2.54 && median === 0))
  }
})

test('The two broad flush medians keep both through lanes and their shoulders on asphalt', () => {
  for (const [name, x, z] of [
    ['East Campus Circle', 1480.5, 324.2],
    ['Southwest 17th Street', 1191.9, 949.9],
  ]) {
    const [, , path] = corridors.find(
      ([road, , line]) => road === name && line.some(([u, v]) => x === u && z === v),
    )
    const wide = path.filter(([, , , m]) => m >= 1.79)
    assert.ok(wide.length > 15)
    for (const [u, v, edge, median] of wide) {
      assert.ok(edge - median >= 3)
      assert.ok(onStreet(u, v))
    }
    for (let j = 1; j < path.length; j++) {
      const [a, b, , m] = path[j - 1],
        [c, d, , n] = path[j]
      assert.ok(Math.abs(m - n) <= 0.16 * Math.hypot(c - a, d - b) + 0.003)
    }
  }
})

test('SW 107th keeps upstream arrows and leaves the two junction interiors free of duplicate arrows', () => {
  let north = 0,
    south = 0
  paintArrows({
    add([x, z]) {
      if (z > 11 && z < 49 && x > 1690 && x < 1734) {
        assert.ok(x <= 1708)
        north++
      }
      if (z > 795 && z < 826 && x > 1710 && x < 1758) {
        assert.ok(x <= 1734)
        south++
      }
    },
  })
  assert.ok(north > 0 && south > 0)
})

test('The two short garage dividers stop clear of pedestrian stripes', () => {
  const lines = []
  paintStreets(
    {
      add(a, b) {
        lines.push([a, b])
      },
    },
    { add() {} },
    { add() {} },
  )
  for (const [x, z] of [
    [1021.64, 209],
    [1181.4, 191],
  ]) {
    assert.ok(lines.some(([a, b]) => Math.abs(a[0] - x) < 0.1 && a[1] < z && b[1] > z))
  }
})

test('The six circle approaches meet the finished ring within coordinate rounding', () => {
  for (const [ring, ends] of [
    [
      43,
      [
        [66, -1],
        [71, -1],
        [135, -1],
      ],
    ],
    [
      48,
      [
        [132, 0],
        [133, 0],
        [145, -1],
      ],
    ],
  ]) {
    const points = lanes[ring][4]
    assert.deepEqual(points[0], points.at(-1))
    for (const [index, end] of ends) {
      const [x, z] = lanes[index][4].at(end)
      assert.ok(
        points.slice(1).some(([u, v], j) => {
          const [a, b] = points[j],
            dx = u - a,
            dz = v - b
          const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
          return Math.hypot(x - a - dx * t, z - b - dz * t) < 0.015
        }),
      )
    }
  }
})

test('The right turn onto SW 107th finishes southbound in the outside lane', () => {
  const [x, z] = lanes[202][4].at(-1)
  const [u, v] = lanes[202][4].at(-2)
  assert.ok(z > 245 && z > v && Math.abs(x - u) < 0.25)
  for (const side of [-1.2, 0, 1.2]) assert.ok(onStreet(x + side, z))
  assert.ok(x > 1721 && x < 1723)
})

test('Both SW 8th carriageways carry four straight lanes through SW 112th', () => {
  const roads = corridors.filter(([name]) => name === 'Southwest 8th Street')
  assert.equal(roads.length, 2)
  for (const [, oneway, path] of roads) {
    assert.ok(oneway)
    const [x, z] = path[0],
      [u, v] = path.at(-1)
    assert.ok(Math.abs(u - x) > 1300)
    for (const [a, b, edge] of path) {
      assert.equal(edge, 6.36)
      assert.ok(Math.abs(b - z - ((a - x) * (v - z)) / (u - x)) < 0.002)
    }
  }
  for (const [name, count, , turns] of lanes) {
    if (name !== 'Southwest 8th Street') continue
    assert.equal(count, 4)
    if (turns) assert.equal(turns.split('|').length, 4)
  }
  // Count the three dashed separators on the northwest and northeast runs.
  for (const x of [822, 1050]) {
    const offsets = new Set()
    paintStreets(
      { add() {} },
      {
        add(a, b, offset, width) {
          if (a[1] < 42 && Math.abs(x - a[0]) < 10 && width === 0.145) offsets.add(+offset.toFixed(2))
        },
      },
      { add() {} },
    )
    assert.deepEqual(
      [...offsets].sort((a, b) => a - b),
      [-3.18, 0, 3.18],
    )
  }
})

test('SW 109th leaves its north leg and the southbound turn opening clear', () => {
  assert.ok(!inCrossing(1320.28, 18.6))
  assert.ok(inCrossing(1321.8, 59.6))
  const path = lanes[21][4]
  assert.ok(path.some(([x, z]) => x === 1316.95 && z === 78))
  let count = 0
  paintStreets(
    { add() {} },
    {
      add(a, b, offset, width) {
        if (a[0] < 1310 || a[0] >= 1320 || a[1] < 64 || a[1] > 106) return
        assert.ok(offset * a[2] >= -0.01, 'Unexpected outer stripe in turn lane')
        if (width === 0.145) count++
      },
    },
    { add() {} },
  )
  assert.ok(count > 4)
})

test('Both garage crossings run east-west across the drives', () => {
  for (const z of [789, 811]) {
    const cross = crossings.find((c) => Math.hypot(c.x - 1319.8, c.z - z) < 0.1)
    assert.ok(cross && Math.abs(cross.c) < 0.001)
    for (const x of [1316, 1320, 1324]) assert.ok(inCrossing(x, z) && onStreet(x, z))
    assert.ok(!inCrossing(1320, z + 3))
  }
})

test('Anchored crossings reach pedestrian paths at both ends of the painted run', () => {
  const anchored = crossings.filter(({ style }) => style === 'anchored')
  assert.ok(anchored.length >= 17)
  for (const { x, z, bars, step, s, c } of anchored) {
    for (const sign of [-1, 1]) {
      const edge = (sign < 0 ? bars[0] : bars.at(-1)) + (sign * step) / 2
      // Include the curb setback and the unpainted margin where a full bar would clip the verge.
      let connected = false
      for (let i = 0; i <= 30; i++) {
        const offset = edge + (sign * i) / 10
        if (terrain(x - offset * s, z + offset * c)[0] === 'Path') {
          connected = true
          break
        }
      }
      assert.ok(connected, 'Missing landing at ' + [x, z, sign])
    }
  }
})

test('Keep refuges, abandoned strips and the middle of the SW 16th junction clear', () => {
  for (const [x, z] of [
    [902, 244.5],
    [970, 240],
    [1036, 239],
    [1001, 445],
    [869, 933],
    [1437, 796],
    [1437, 808],
  ])
    assert.ok(!inCrossing(x, z), String([x, z]))
  for (const z of [787.55, 814.6]) {
    for (const x of [1436, 1441]) assert.ok(inCrossing(x, z))
  }
})

test('Lakeview crosses both lanes and leaves the parking row unpainted', () => {
  for (const distance of [-4, 0, 7, 13, 17]) {
    const x = 1157.03 - distance * Math.sin(1.03)
    const z = 863.61 + distance * Math.cos(1.03)
    if (distance === -4 || distance === 17) assert.equal(terrain(x, z)[0], 'Path')
    assert.equal(inCrossing(x, z), distance === 0 || distance === 13)
  }
})
