import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { apartmentLFloor, approach, flights, stair, UAL, view, world } from '../src/sites/THL-UAL/plan.js'

const name = 'University Apartments · L'
const stop = landingAt(1519, 465, name)
const mouth = [approach.x, approach.z]

function travel(points, floor, y = 0) {
  assert.equal(trace({ mode: 'walk', points, y }, floor), null)
}

test('L uses the south parking aisle and a clear apron into its north-facing court', () => {
  assert.equal(groundPlans.UAL, UAL)
  assert.equal(coreViews.UAL, view)
  assert.equal(stop.view, view)
  assert.equal(approach.width, 1.45)
  for (let i = 0; i <= 55; i++) {
    const x = stop.x + 0.2 * i * Math.sin(stop.angle)
    const z = stop.z + 0.2 * i * Math.cos(stop.angle)
    assert.ok(fitsGarage(x, z, stop.angle, 0))
    assert.equal(floorAt(x, z, 0), 0)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const d of [-1.1, 1.1])
      assert.ok(onStreet(x + d * Math.cos(stop.angle), z - d * Math.sin(stop.angle)))
  }
  // The integration pass can shift the stripe pairs or change which one is open.
  const bay = lotSpaces
    .filter((b) => b.open && !b.use && b.z > 440 && b.z < 445 && Math.abs(b.x - mouth[0]) < 5)
    .sort((a, b) => Math.abs(a.x - mouth[0]) - Math.abs(b.x - mouth[0]))[0]
  assert.ok(bay)
  const walk = walkingMap()
  assert.ok(walk.exit(bay))
  const path = [[bay.x, bay.z], [bay.x, 447.1], mouth, world(-3, 5)]
  travel(path, walk.floor)
  travel(path.toReversed(), walk.floor)
})

test('L has two roof heights, unequal fronts, a paved court and four independent stair landings', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { apartmentL } = await import('../src/sites/THL-UAL/model.js')
  const root = new Group(),
    foliage = new Group()
  const trees = []
  apartmentL(root, (kind, x, z, h) => {
    if (kind >= 2) return
    trees.push([x, z])
    const radius = kind ? 0.32 : 0.19
    cyl(foliage, 0x554631, x, h / 2, z, radius, h).userData.trunk = radius
  })
  batch(root)
  root.updateMatrixWorld(true)
  foliage.updateMatrixWorld(true)
  const map = walkingMap(root, foliage)
  // Same precedence as walking.js when the integration thread adds the hook.
  function floor(x, z, y = 0) {
    const h = apartmentLFloor(x, z, y, 0.4)
    return h === undefined ? map.floor(x, z, y) : h
  }
  function height([x, z], y = 12) {
    const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0))
    return y - ray.intersectObject(root)[0].distance
  }
  for (const [x, z] of [
    [6, 6],
    [-19, 11],
    [17, 20],
    [-1, 30],
  ]) {
    assert.ok(Math.abs(height(world(x, z)) - 5.64) < 0.015)
    assert.equal(map.floor(...world(x, z)), null)
  }
  assert.ok(Math.abs(height(world(4, 17)) - 2.97) < 0.015)
  assert.equal(map.floor(...world(4, 17)), null)
  const windowRay = (x, y, z) => {
    const [a, b] = world(x, z - 2)
    const [u, v] = world(x, z)
    const hit = new Raycaster(new Vector3(a, y, b), new Vector3(u - a, 0, v - b).normalize()).intersectObject(
      root,
    )[0]
    return 2 - hit.distance
  }
  for (const y of [1.45, 4.17]) {
    for (const x of [1.7, 3.9, 9.9, 12.6]) assert.ok(windowRay(x + 0.18, y, 0.25) > 0.04)
    for (const x of [-14.5, -11.5, -9.5]) assert.ok(windowRay(x + 0.18, y, 3.5) > 0.04)
    assert.ok(windowRay(7.2, y, 0.25) < 0.02)
    assert.ok(windowRay(7.2, y + 0.45, 0.25) > 0.04)
  }
  assert.equal(flights.length, 4)
  assert.equal(trees.filter(([x, z]) => x > 1515 && x < 1531 && z > 461 && z < 474).length, 3)
  for (const p of trees) assert.equal(map.floor(...p), null)
  const arrival = map.landing(1519, 465, stop, name)
  assert.deepEqual([arrival.x, arrival.z], [view[0], view[2]])
  // Holding Walk from this named stop lines up with the south rail gap.
  const end = [arrival.x + 27 * Math.sin(arrival.angle), arrival.z + 27 * Math.cos(arrival.angle)]
  travel([[arrival.x, arrival.z], end], floor)
  assert.equal(floor(...end, stair.top), stair.top)
  assert.equal(apartmentLFloor(...end, stair.top), stair.top)
  for (const d of [-0.68, 0, 0.68]) assert.ok(height([mouth[0] + d, mouth[1] + 0.3], 0.5) > 0)
  for (const d of [-0.3, 0, 0.3])
    travel([[mouth[0] + d, mouth[1]], world(-3 + d, 6), world(-3 + d, 21.5)], floor)
  for (const u of [4.4, 6.55]) {
    const toService = [
      [-3, 5],
      [-3, 7.25],
      [-0.9, 9.5],
      [2, 10.3],
      [2, 13.4],
      [u, 14.15],
    ].map((p) => world(...p))
    travel(toService, floor)
    travel(toService.toReversed(), floor)
    assert.equal(floor(...world(u, 14.8)), null)
  }
  const paths = [
    [
      [-3, 6.9],
      [-0.9, 9.5],
      [2, 10.3],
    ],
    [[-3, 15.1]],
    [
      [-3, 17.8],
      [1.25, 22.2],
    ],
    [[-3, 15]],
  ]
  for (const [i, [x, z, dx, dz]] of flights.entries()) {
    const at = (along, offset = 0) => world(x + dx * along - dz * offset, z + dz * along + dx * offset)
    const start = at(-1.05)
    const approachPath = [...paths[i].map((p) => world(...p)), start]
    travel(approachPath, floor)
    // Both the landing and the protected strip under it must be usable.
    for (const offset of [0.15, 1.28]) {
      const door = at(3.92, offset)
      const upper = [start, at(3.92), door]
      const lower = [start, at(-1.05, 1.32), at(3.92, 1.32), door]
      travel(upper, floor)
      travel(upper.toReversed(), floor, stair.top)
      travel(lower, map.floor)
      travel(lower.toReversed(), floor)
      for (const level of [0, stair.top]) {
        assert.equal(floor(...door, level), level)
        assert.equal(floor(...at(4.42, offset), level), null)
      }
    }
    for (let j = 0; j < stair.steps; j++) {
      const p = at((stair.run * (j + 0.5)) / stair.steps)
      const h = ((j + 1) * stair.top) / stair.steps
      assert.ok(Math.abs(height(p, 4) - h) < 0.01)
      assert.ok(Math.abs(floor(...p, h) - h) < 0.11)
    }
    assert.equal(floor(...at(1.5), 0), null)
    assert.equal(floor(...at(1.5, 0.56), 1.22), null)
    assert.equal(floor(...at(3.92), 1.22), null)
    assert.equal(floor(...at(3.92, -0.9), stair.top), null)
    assert.equal(map.floor(...at(4.48)), null)
    assert.ok(height(at(-0.7), 0.5) > 0)
  }
})
