import assert from 'node:assert/strict'
import test from 'node:test'
import { inCrossing, paintArrows, paintCrossings, paintStreets } from '../src/markings.js'
import { roadAlignment } from '../src/road-alignment.js'
import { corridors, lanes, onStreet, roads } from '../src/streets.js'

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

test('both University Drive edges continue smoothly past the turn at the north entrance', () => {
  const runs = []
  for (const { a, b, width } of stripes) {
    if (width !== 0.13) continue
    if (runs.at(-1)?.at(-1) !== a) runs.push([a])
    runs.at(-1).push(b)
  }
  for (const [x, z] of [
    [1011, 229.5],
    [1012.8, 244.8],
  ]) {
    const near = (p) => Math.hypot(p[0] - x, p[1] - z)
    const matches = runs.filter((run) => run.some((p) => near(p) < 3))
    assert.equal(matches.length, 1)
    const [run] = matches
    assert.ok(near(run[0]) > 5 && near(run.at(-1)) > 5)
    for (let i = 1; i < run.length - 1; i++) {
      if (near(run[i]) > 5) continue
      const [a, b, c] = run.slice(i - 1, i + 2)
      const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0])
      assert.ok(Math.cos(heading(a, b) - heading(b, c)) > Math.cos((5 * Math.PI) / 180))
    }
  }
})

test('campus edge lines and lane dividers never cut through each other', () => {
  // Bin the drawn segments, including the actual offsets of dashes and double yellows.
  const bins = new Map()
  const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
  const straddles = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < -1e-10
  for (const { a, b, r, s, width } of stripes) {
    if (![0.13, 0.135, 0.145].includes(width)) continue
    const p = point(a, r),
      q = point(b, s)
    for (let i = Math.floor(Math.min(p[0], q[0]) / 5); i <= Math.floor(Math.max(p[0], q[0]) / 5); i++) {
      for (let j = Math.floor(Math.min(p[1], q[1]) / 5); j <= Math.floor(Math.max(p[1], q[1]) / 5); j++) {
        const key = i + ',' + j
        if (!bins.has(key)) bins.set(key, [])
        const bin = bins.get(key)
        for (const [u, v] of bin) {
          if (straddles(p, q, u, v) && straddles(u, v, p, q)) assert.fail('Crossed stripes near ' + p)
        }
        bin.push([p, q])
      }
    }
  }
})

test('the University Drive pavement itself rounds the north return and keeps the south curb straight', () => {
  const vertices = roads.flat().flatMap((ring) =>
    ring.map(([x, z], i) => {
      const [a, b] = ring.at(i - 1),
        [u, v] = ring[(i + 1) % ring.length]
      const turn = Math.atan2(v - z, u - x) - Math.atan2(z - b, x - a)
      return { x, z, angle: (Math.acos(Math.cos(turn)) * 180) / Math.PI }
    }),
  )
  const north = vertices.filter(({ x, z }) => x > 1006 && x < 1015 && z > 225 && z < 230)
  const south = vertices.filter(({ x, z }) => x > 1004 && x < 1020 && z > 246 && z < 248)
  assert.ok(north.length >= 6 && north.every((p) => p.angle < 10))
  assert.ok(south.length >= 2 && south.every((p) => p.angle < 2))
  // Measure clearance to the actual asphalt edge on both sides of the bend.
  for (let x = 1009; x <= 1017; x += 0.5) {
    assert.ok(onStreet(x, 246.4))
    assert.ok(!onStreet(x, 247.6))
  }
})

test('long curb spans transition through bends along every campus street', () => {
  // A short return around an island can turn quickly. Two straight runs
  // several metres long should never meet in a sharp point beside traffic.
  const corners = []
  for (const ring of roads.flat()) {
    for (const [i, [x, z]] of ring.entries()) {
      const [a, b] = ring.at(i - 1),
        [u, v] = ring[(i + 1) % ring.length]
      if (Math.min(Math.hypot(x - a, z - b), Math.hypot(u - x, v - z)) < 3) continue
      const turn = Math.atan2(v - z, u - x) - Math.atan2(z - b, x - a)
      if (Math.cos(turn) < Math.cos(Math.PI / 18)) corners.push([x, z])
    }
  }
  for (const [name, , , , path, width] of lanes) {
    const limit = width + 1
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const dx = u - x,
        dz = v - z
      for (const [a, b] of corners) {
        if (
          a < Math.min(x, u) - limit ||
          a > Math.max(x, u) + limit ||
          b < Math.min(z, v) - limit ||
          b > Math.max(z, v) + limit
        )
          continue
        const t = Math.max(0, Math.min(1, ((a - x) * dx + (b - z) * dz) / (dx * dx + dz * dz || 1)))
        assert.ok(
          Math.hypot(a - x - dx * t, b - z - dz * t) >= limit,
          'Abrupt curb on ' + name + ' at ' + [a, b],
        )
      }
    }
  }
})
