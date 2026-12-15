import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { shedB } from '../src/sites/017B-17B/model.js'
import { shedBPlan } from '../src/sites/017B-17B/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
shedB(model, () => assert.fail('Shared yard planting belongs to the center'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
const near = (a, b, tolerance = 0.002) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)
const hit = (from, direction) =>
  new Raycaster(new Vector3(...from), new Vector3(...direction)).intersectObject(model, true)[0]?.point
const down = (x, z, y = 5) => hit([x, y, z], [0, -1, 0])?.y
const east = (z, y = 1.4) => hit([328, y, z], [-1, 0, 0])?.x

test('17B has one rotated 126 ft² solid, separate from the roof, with no map pin', () => {
  assert.equal(groundPlans['17B'], shedBPlan)
  assert.equal(coreViews['17B'], undefined)
  assert.ok(!namedPlaces.some(([code]) => code === '17B'))
  assert.equal(shedBPlan.length, 1)
  const [ring] = shedBPlan
  assert.equal(ring.length, 4)
  const [[x, z], , [u, v], [e, n]] = ring
  near((x + u) / 2, 324.2)
  near((z + v) / 2, 550.85)
  near(Math.atan2(z - n, e - x), Math.PI / 180)
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % 4]
    return sum + x * v - u * z
  }, 0)
  near(Math.abs(area) / 2, 126 * 0.3048 ** 2, 0.02)
  for (const [x, z] of ring) {
    assert.equal(walk.floor(x, z), null)
    assert.equal(onStreet(x, z), false)
  }
  near(hit([320, 1.4, 550.85], [1, 0, 0]).x, 322.18)
  for (const sign of [-1, 1]) {
    near(hit([324.2, 1.4, 550.85 + 3 * sign], [0, 0, -sign]).z, 550.85 + sign * 1.45)
    near(down(324.2, 550.85 + 1.5 * sign), 2.45, 0.01)
    assert.equal(down(324.2, 550.85 + 1.68 * sign), undefined)
    near(down(324.2 + 2.32 * sign, 550.85 - 0.04 * sign), 2.98, 0.01)
    // Sample away from the east sill, which extends past the roof.
    assert.equal(down(324.2 + 2.4 * sign, 551.85), undefined)
  }
  near(down(324.2, 550.85), 2.98, 0.01)
  assert.equal(model.children.length, 1)
  assert.equal(model.children[0].material.map, null)
  assert.ok(model.children[0].geometry.index.count / 3 <= 230)
})

test('the single east leaf is recessed behind both jambs with a short beveled sill', () => {
  const z = 550.815
  near(east(z), 326.195)
  near(east(z, 2.15), 326.275)
  for (const s of [-1, 1]) {
    near(east(z + s * 0.55), 326.195 + s * 0.01)
    near(east(z + s * 0.6), 326.275 + s * 0.01)
    near(east(z + s * 0.72), 326.22 + s * 0.013)
    assert.equal(down(326.5, z + s * 0.68, 1), undefined)
    assert.equal(walk.floor(324.2, 550.85 + s * 1.84), null)
    assert.equal(walk.floor(324.2, 550.85 + s * 1.87), 0)
  }
  near(down(326.24, z, 1), 0.098)
  near(down(326.75, z, 1), 0.057)
  assert.equal(down(326.8, z, 1), undefined)
  assert.equal(walk.floor(324.2, 550.85), null)
  assert.equal(walk.floor(326.61, z), null)
  const at = { x: 326.72, y: 0, z, angle: -Math.PI / 2 }
  for (const [distance, height] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    assert.equal(walk.cameraDistance(at, at.angle, distance, height), distance)
    assert.ok(walk.cameraDistance(at, -at.angle, distance, height) < 0.5)
  }
  walk.move(at, null, 0.18)
  near(at.x, 326.72)
})

test('both parking approaches reach the gap between sheds and the east sill in both directions', () => {
  function both(points, car) {
    for (const path of [points, points.toReversed()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
      assert.equal(blocked, null, 'Blocked near ' + blocked)
    }
  }
  const bay = nearby(302, 552.83, true, 0.5)
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  both(
    [
      [exit.x, exit.z],
      [312, 552.83],
      [319.5, 555],
      [319.4, 548.2],
    ],
    bay,
  )
  const south = nearby(346.4, 574.8, true, 0.5)
  assert.ok(south)
  const crossing = walk.exit(south)
  assert.ok(crossing)
  both(
    [
      [crossing.x, crossing.z],
      [343, 570],
      [343, 559],
      [319.65, 559],
      [319.5, 555],
    ],
    south,
  )
  both([
    [343, 531],
    [338.6, 531],
    [333, 541],
    [332.25, 548.2],
    [328, 548.2],
  ])
  for (const offset of [-0.25, 0, 0.25]) {
    both([
      [319.4, 548.2 + offset],
      [328, 548.2 + offset],
      [328, 550.82 + offset],
      [326.72, 550.82 + offset],
    ])
  }
})

test('a full car clears both turns off SW 17th Street near the CCLC yard', () => {
  const turns = [
    [
      [353, 564],
      [330, 564],
      [315, 564],
      [302, 564],
      [299, 563.7],
      [297.2, 562.6],
      [296.2, 560.5],
      [296, 558],
      [296, 553],
    ],
    [
      [299, 566],
      [323, 566],
      [345, 566],
      [349, 566.4],
      [351, 568],
      [352, 570],
      [352, 574.8],
    ],
  ]
  for (const points of turns) {
    const bend = route(points)
    for (let d = 0; d < bend.length + 0.15; d += 0.15) {
      const { x, z, angle } = bend.sample(Math.min(d, bend.length))
      const c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'Corner off road near ' + [x, z])
    }
  }
})
