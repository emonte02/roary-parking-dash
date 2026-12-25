import assert from 'node:assert/strict'
import test from 'node:test'
import { inCrossing, paintArrows, paintCrossings, paintStreets } from '../src/markings.js'
import { roadAlignment } from '../src/road-alignment.js'
import { corridors, onStreet } from '../src/streets.js'

function point([x, z, nx, nz], offset) {
  return [x + nx * offset, z + nz * offset]
}

const stripes = []
const pen = {
  add(a, b, r, width, s = r) {
    stripes.push({ a, b, r, s, width })
  },
}
paintStreets(pen, pen, { add() {} })

test('both shoulders and double yellows stay parallel past the athletic fields', () => {
  for (const [x, z, slope, end] of [
    [386, 572, 5.65 / 251, 800],
    [234, 566.7, 8.4 / 297.6, 844],
  ]) {
    const lengths = new Map()
    for (const { a, b, r, s, width } of stripes) {
      if (width !== 0.135 && width !== 0.13) continue
      const offset = ([u, v]) => (u - x - slope * (v - z)) / Math.hypot(1, slope)
      const start = point(a, r)
      if (start[1] < z + 10 || start[1] > end || Math.abs(offset(start)) > 4) continue
      const expected = Math.sign(offset(start)) * (width === 0.135 ? 0.15 : 3.18)
      for (const p of [start, point(b, s)])
        assert.ok(Math.abs(offset(p) - expected) < 1e-7, [x, ...p, offset(p), expected].join())
      lengths.set(expected, (lengths.get(expected) || 0) + Math.abs(b[1] - a[1]))
    }
    for (const d of [-3.18, -0.15, 0.15, 3.18]) assert.ok(lengths.get(d) > 140)
  }
})

test('dividers stop at junctions and before the parking aisle across SW 17th', () => {
  const junctions = [
    [393, 865],
    [242, 864],
    [770, 910],
    [768, 734],
    [1484, 390],
  ]
  for (const { a, r, width } of stripes) {
    if (width !== 0.135) continue
    const [x, z] = point(a, r)
    for (const [u, v] of junctions) assert.ok(Math.hypot(x - u, z - v) > 3.3)
    assert.ok(x < 390 || x > 401 || z < 878 || z > 934)
  }
  const bars = []
  paintCrossings({
    add(a, b, r, width) {
      if (width === 0.36) bars.push(a)
    },
  })
  for (const [x, z] of [
    [386, 572],
    [389.2, 852.8],
    [401.5, 861],
    [238.7, 852.85],
  ])
    assert.ok(bars.some(([u, v]) => Math.hypot(u - x, v - z) < 0.3))
  const arrows = []
  paintArrows({ add: (a, b) => arrows.push([a, b]) })
  assert.ok(arrows.some(([[x, z], [u]]) => Math.hypot(x - 409, z - 863.3) < 0.2 && u < x - 2))
})

test('paint stays on pavement and out of crosswalks across campus', () => {
  for (const { a, b, r, s, width } of stripes) {
    for (const d of [-width / 2, 0, width / 2]) {
      const [x, z] = point(a, r + d)
      const [u, v] = point(b, s + d)
      for (const t of [0, 0.5, 1]) {
        const p = x + t * (u - x),
          q = z + t * (v - z)
        assert.ok(onStreet(p, q) && !inCrossing(p, q))
      }
    }
  }
})

test('a turn rounds progressively in either direction while retaining the lane taper', () => {
  for (const sign of [-1, 1]) {
    const line = roadAlignment('test', [
      [0, 0, 3.18, 0.15],
      [30, 0, 3.18, 0.15],
      [60, sign * 9, 6.36, 0.15],
    ])
    assert.deepEqual(line.at(-1), [60, sign * 9, 6.36, 0.15])
    let angle = 0
    for (let i = 1; i < line.length; i++) {
      const [x, z, w] = line[i - 1]
      const [u, v, width] = line[i]
      const next = sign * Math.atan2(v - z, u - x)
      assert.ok(next >= angle - 1e-8 && next - angle < 0.06)
      assert.ok(Math.hypot(u - x, v - z) <= 1.201 && width >= w)
      angle = next
    }
  }
})

test('University Drive stays striped continuously from the bend to the Solar House island', () => {
  const local = stripes.filter(({ a }) => a[0] > 850 && a[0] < 905 && Math.abs(a[1] - 245) < 10)
  // Slice across both sides of the traffic fork, including the gap in the old paint.
  for (let x = 863; x < 891.8; x += 0.125) {
    const cuts = []
    for (const { a, b, r, s, width } of local) {
      const [u, v] = point(a, r)
      const [p, q] = point(b, s)
      if (x < Math.min(u, p) || x >= Math.max(u, p)) continue
      cuts.push({ z: v + ((x - u) / (p - u)) * (q - v), width })
    }
    const edges = cuts
      .filter((c) => c.width === 0.13)
      .map((c) => c.z)
      .sort((a, b) => a - b)
    const yellow = cuts.filter((c) => c.width === 0.135).map((c) => c.z)
    assert.equal(edges.length, 2, 'shoulders at ' + x)
    assert.equal(yellow.length, 2, 'divider at ' + x)
    for (const z of yellow) assert.ok(z - edges[0] > 2.8 && edges[1] - z > 2.8, 'clear lanes at ' + x)
  }
})

test('split roads never paint white hooks into the shared traffic node', () => {
  const ends = new Map()
  for (const [, oneway, line, painted = true] of corridors) {
    if (!painted) continue
    for (const end of [line[0], line.at(-1)]) {
      const key = end.slice(0, 2).join()
      if (!ends.has(key)) ends.set(key, [])
      ends.get(key).push(oneway)
    }
  }
  let count = 0
  for (const [key, arms] of ends) {
    if (arms.length !== 3 || arms.filter(Boolean).length !== 2) continue
    count++
    const [x, z] = key.split(',').map(Number)
    for (const { a, b, width } of stripes) {
      if (width !== 0.13) continue
      for (const p of [a, b]) assert.ok(Math.hypot(p[0] - x, p[1] - z) > 2.5, 'inner hook at ' + key)
    }
  }
  assert.ok(count >= 12)
})
