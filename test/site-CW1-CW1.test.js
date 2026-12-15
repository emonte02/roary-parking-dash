import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { dmArcade } from '../src/sites/CW1-CW1/model.js'
import { dmWalk } from '../src/sites/CW1-CW1/plan.js'
import dm from '../src/sites/002-DM/edges.json' with { type: 'json' }
import pc from '../src/sites/001-PC/edges.json' with { type: 'json' }

const root = new Group()
dmArcade(root, dmWalk)
batch(root)
root.updateMatrixWorld(true)
const { floor, cameraDistance } = walkingMap(root)
const hit = (from, dir, far = 10) =>
  new Raycaster(new Vector3(...from), new Vector3(...dir), 0, far).intersectObject(root, true)[0]?.distance ??
  Infinity
const near = (got, expected, tolerance = 0.005) =>
  assert.ok(Math.abs(got - expected) < tolerance, `Measured ${got} m, expected ${expected} m`)

function both(points) {
  for (const route of [points, points.slice().reverse()]) {
    assert.equal(trace({ points: route, mode: 'walk' }, floor), null)
  }
}

test('CW1 keeps the two declared DM/PC interfaces and their physical section', () => {
  const [edge] = dm
  assert.deepEqual(
    pc.find(({ id }) => id === edge.id),
    { ...edge, heading: 270 },
  )
  const [x, y, z] = edge.point
  assert.deepEqual(dmWalk, [
    [1109, 639],
    [1109, 657],
    [1139, 657],
    [1139, 670],
    [1143, 670],
  ])
  for (const s of [-1, 1]) {
    near(hit([x, y + 0.03, z + 4 * s], [0, 0, -s]), 4 - edge.width / 2)
    near(hit([x, 0.4, z], [0, 0, s]), 1.395)
    near(hit([x, 1.6, z], [0, 0, s]), 1.43)
    assert.equal(floor(x, z + s * 1.01), null)
    both([
      [1119, z + s * 0.98],
      [1134, z + s * 0.98],
    ])
    both([
      [1109 + s * 0.92, 639],
      [1109 + s * 0.92, 657],
    ])
    both([
      [1139 + s * 0.92, 657],
      [1139 + s * 0.92, 670],
    ])
  }
  near(hit([x, 1.7, z], [0, 1, 0]), 1.24)
})

test('flat heads, splayed DM corner and both open PC returns carry continuous shelter', () => {
  for (const [x, z] of [
    [1109, 640],
    [1109, 657],
    [1111.16, 654.91],
    [1124, 657],
    [1134.2, 666],
    [1139, 665],
    [1135, 670],
    [1142, 670],
  ]) {
    near(6 - hit([x, 6, z], [0, -1, 0]), 3.76, 0.025)
    near(hit([x, 1.7, z], [0, 1, 0]), 1.24, 0.012)
    near(hit([x, 1, z], [0, -1, 0]), 0.932, 0.01)
  }
  // The former arch shoulders must also clear a transverse sight line.
  for (const x of [1114, 1116, 1121, 1126, 1131]) {
    assert.equal(hit([x, 2.8, 653], [0, 0, 1], 8), Infinity)
    near(hit([x, 3.4, 653], [0, 0, 1]), 1.985)
  }
  assert.equal(hit([1136.3, 0.6, 664], [0, 1, 0]), Infinity)
  assert.equal(floor(1136.3, 664), null)
  for (const x of [1132.873, 1135.56]) assert.equal(floor(x, 663.5), null)
  for (const [x, z] of [
    [1110.69, 653.75],
    [1112.25, 655.31],
    [1137.31, 658.69],
    [1140.69, 668.31],
  ]) {
    assert.equal(floor(x, z), null)
    assert.ok(hit([x + 1, 1, z], [-1, 0, 0]) < 1)
  }
})

test('walkers can round both elbows, pass through the divided landing and turn into PC', () => {
  both(dmWalk)
  both([
    [1109, 643],
    [1109, 653.6],
    [1112.4, 657],
    [1139, 657],
  ])
  both([
    [1124, 657],
    [1134.2, 657],
    [1134.2, 670],
    [1141.6, 670],
    [1141.6, 667.15],
    [1143.1, 667.15],
  ])
  for (const s of [-1, 1])
    both([
      [1134.2 + s * 0.63, 657],
      [1134.2 + s * 0.63, 670],
    ])
  both([
    [1141.6, 681],
    [1141.6, 646],
  ])
})

test('the elevated camera retracts under the lid and the chase camera sees down the walk', () => {
  for (const [x, z, angle] of [
    [1109, 648, 0],
    [1124, 657, Math.PI / 2],
    [1134.2, 664, 0],
    [1139, 664, 0],
  ]) {
    for (const a of [angle, angle + Math.PI]) {
      const p = { x, y: 0, z }
      near(cameraDistance(p, a, 5.65, 2.55), 5.65)
      const d = cameraDistance(p, a, 8, 5.6)
      assert.ok(d > 2.15 && d < 3)
      const dy = ((5.6 - 1.3) * d) / 8
      const line = new Vector3(-d * Math.sin(a), dy, -d * Math.cos(a))
      const length = line.length()
      assert.equal(hit([x, 1.3, z], line.normalize().toArray(), length + 0.18), Infinity)
    }
  }
})
