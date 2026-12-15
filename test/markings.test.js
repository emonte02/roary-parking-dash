import test from 'node:test'
import assert from 'node:assert/strict'
import { paintStreets, inCrossing, crossings } from '../src/markings.js'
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
      for (const t of [0, 0.5, 1]) {
        const x = (a[0] + a[2] * start) * (1 - t) + (b[0] + b[2] * end) * t
        const z = (a[1] + a[3] * start) * (1 - t) + (b[1] + b[3] * end) * t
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
    [904, 243],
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
