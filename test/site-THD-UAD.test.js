import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { landingAt } from '../src/teleport.js'
import { nearby } from '../src/route.js'
import { floorAt } from '../src/garages.js'
import { onStreet } from '../src/streets.js'
import { trace } from '../scripts/sites/checks.mjs'
import {
  apartmentDFloor,
  point,
  porches,
  stair,
  UAD,
  view,
  lowWing,
  wings,
} from '../src/sites/THD-UAD/plan.js'

const name = 'University Apartments · D'

test('The D perimeter follows the rendered blocks without internal walls across the four recesses', () => {
  assert.equal(UAD.length, 1)
  const [ring] = UAD
  assert.equal(new Set(ring.map((p) => p.join())).size, ring.length)
  const area = ring.reduce((sum, [x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length]
    return sum + (z * a - x * b) / 2
  }, 0)
  const blocks = [...wings, lowWing].reduce((sum, [x, z, a, b]) => sum + (a - x) * (b - z), 0)
  assert.ok(Math.abs(area - blocks) < 1e-5)
  const { floor } = walkingMap()
  for (const [x, z, u, v] of [...wings, lowWing])
    assert.equal(floor(...point((x + u) / 2, (z + v) / 2)), null)
  assert.equal(floor(...point(20, 16)), 0)
})

test('D has a clear parking aisle beside the NE opening', () => {
  assert.equal(groundPlans.UAD, UAD)
  assert.equal(coreViews.UAD, view)
  const { x, z, angle } = landingAt(1621, 458, name)
  assert.ok(x >= 1637 && x < 1644 && z >= 434 && z < 440)
  for (let d = -2; d <= 10; d += 0.2) {
    const u = x + d * Math.sin(angle),
      v = z + d * Math.cos(angle)
    for (const side of [-1.1, 0, 1.1])
      assert.ok(onStreet(u + side * Math.cos(angle), v - side * Math.sin(angle)))
    assert.equal(nearby(u, v, false, 2.25), null)
  }
  // The combined lot shifts this row slightly. Use the actual open stall.
  const bay = nearby(1633.6, 436.5, true, 1)
  assert.ok(bay)
  for (const dx of [-0.45, 0, 0.45]) {
    const pts = [
      [1639 + dx, 423],
      [1639 + dx, bay.z - 3.5],
      [1638.4 + dx, bay.z - 1.65],
      [1636.7, bay.z - 0.35],
      [bay.x, bay.z],
    ]
    for (const points of [pts, pts.toReversed()]) {
      assert.equal(
        trace({ mode: 'drive', points }, null, (x, z) => (nearby(x, z, false, 2.25) ? null : floorAt(x, z))),
        null,
      )
    }
  }
})

test('D keeps both doors on every level reachable, with paving across the parking turn', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ scale() {}, fillText() {} }) }) }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { apartmentD } = await import('../src/sites/THD-UAD/model.js')
  const root = new Group(),
    trees = new Group()
  apartmentD(root, (kind, x, z, h) => {
    if (kind < 2) cyl(trees, 0, x, h / 2, z, kind === 0 ? 0.19 : 0.32, h)
  })
  batch(root)
  root.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const map = walkingMap(root, trees)
  // The integrator adds the hook before generic mesh collisions. Exercise
  // the same return contract on the isolated branch as well.
  const floor = (x, z, y) => {
    const h = apartmentDFloor(x, z, y, 0.4)
    return h === undefined ? map.floor(x, z, y) : h
  }
  const start = map.landing(1621, 458, null, name)
  assert.deepEqual([start.x, start.z, start.y], [view[0], view[2], 0])
  assert.ok(map.cameraDistance(start, start.angle, 4, 2.6) >= 4)
  function height([x, z], y = 10) {
    const hits = new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0), 0, y + 0.1).intersectObject(root)
    return hits[0]?.point.y
  }
  for (const coords of [
    [14, 3],
    [3.5, 16],
    [38, 15],
    [16, 33],
  ]) {
    assert.ok(Math.abs(height(point(...coords)) - 5.68) < 0.02)
    assert.equal(map.floor(...point(...coords)), null)
  }
  assert.ok(Math.abs(height(point(23.6, 8)) - 3.1) < 0.02)
  assert.equal(map.floor(...point(23.6, 8)), null)
  const arrival = [start.x, start.z]
  const path = [
    [1629.5, 436.52],
    [1629.65, 443.1],
    [1636.3, 443.1],
    arrival,
    [1633, 450.3],
    point(26.5, 11.8),
  ]
  function clear(points) {
    assert.equal(trace({ mode: 'walk', points }, map.floor), null)
    assert.equal(trace({ mode: 'walk', points: points.toReversed() }, map.floor), null)
  }
  clear(path)
  clear([arrival, point(26.5, 11.8), point(26.5, 8.2), point(26, 8)])
  const branches = [
    [
      [23, 13.6],
      [18.15, 13.6],
    ],
    [
      [23, 13.6],
      [18.15, 13.6],
      [14.2, 17.4],
    ],
    [
      [23, 13.6],
      [20, 13.6],
      [20, 21],
      [17.6, 24.2],
    ],
    [[30.8, 12]],
  ]
  assert.equal(porches.length, 4)
  const { run, top, steps } = stair
  for (const [j, { x, z, dx, dz }] of porches.entries()) {
    const at = (u, d) => point(x + u * dz + d * dx, z - u * dx + d * dz)
    const walk = [path.at(-1), ...branches[j].map(([a, b]) => point(a, b)), at(0, 4.1)]
    clear(walk)
    for (const points of [path, walk]) {
      assert.equal(
        trace({ mode: 'walk', points }, (x, z) => {
          const h = height([x, z], 0.14)
          assert.ok(h > 0.02 && h < 0.11, `uncovered walk at ${x},${z}`)
          return 0
        }),
        null,
      )
    }
    for (let i = 0; i < steps; i++) {
      const q = at(0, run * (1 - (i + 0.5) / steps))
      const h = ((i + 1) * top) / steps
      assert.ok(Math.abs(height(q, 4.5) - h) < 0.02)
      assert.ok(Math.abs(floor(...q, h) - h) < 0.1)
    }
    for (const side of [-1, 1]) {
      const end = at(1.65 * side, -0.71)
      clear([walk.at(-1), at(side * 1.65, 4.1), end])
      assert.equal(map.floor(...at(1.65 * side, -1.17)), null)
      assert.equal(floor(...at(1.65 * side, -1.17), top), null)
      assert.equal(floor(...at(0.62 * side, 1.7), top / 2), null)
      assert.equal(floor(...at(1.7 * side, -0.08), top), null)
      const climb = [walk.at(-1), at(0, -0.71), end]
      for (const [points, y] of [
        [climb, 0],
        [climb.toReversed(), top],
      ])
        assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      assert.equal(floor(...end, top), top)
      assert.equal(floor(...end, 0), 0)
    }
  }
})
