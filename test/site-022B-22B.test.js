import assert from 'node:assert/strict'
import test, { before } from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { cscPoint, site } from '../src/csc-site.js'
import { nearby } from '../src/route.js'
import { storagePlan } from '../src/sites/022B-22B/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
const local = new Group()
let walk
before(async (t) => {
  // Shared CSC finishes load the sky texture in a browser.
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { supportStorage } = await import('../src/sites/022B-22B/model.js')
  local.position.set(site.origin[0], 0, site.origin[1])
  local.rotation.y = site.angle
  model.add(local)
  supportStorage(local)
  batch(model)
  model.updateMatrixWorld(true)
  walk = walkingMap(model)
})
const point = ([x, z]) => cscPoint(x, z)

function ray(x, y, z, dx, dz) {
  const [u, v] = cscPoint(x, z)
  const direction = new Vector3(dx, dx || dz ? 0 : -1, dz).applyQuaternion(local.quaternion)
  const cast = new Raycaster(new Vector3(u, y, v), direction)
  return cast.intersectObject(model)[0]?.distance ?? Infinity
}

function near(actual, expected, tolerance = 0.025) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)
}

test('22B stays detached in the shops frame with a single low roof and no separate map stop', () => {
  assert.equal(groundPlans['22B'], storagePlan)
  assert.equal(coreViews['22B'], undefined)
  assert.equal(storagePlan.length, 1)
  for (const [x, z] of storagePlan[0]) {
    assert.ok(x > 369 && x < 377 && z > 723 && z < 734)
    assert.equal(onStreet(x, z), false)
  }
  const width = 17 - ray(62, 1.5, -62.16, 1, 0) - ray(79, 1.5, -62.16, -1, 0)
  const length = 16 - ray(73.94, 1.5, -70, 0, 1) - ray(73.94, 1.5, -54, 0, -1)
  near(width * length, 642 * 0.3048 ** 2, 0.25)
  for (const [x, z] of [
    [70.98, -62.16],
    [68.3, -66.2],
    [73.6, -58],
  ]) {
    near(10 - ray(x, 10, z, 0, 0), 5.62)
    assert.equal(walk.floor(...cscPoint(x, z)), null)
  }
  near(10 - ray(74.1, 10, -62, 0, 0), 5.72)
})

test('six recessed shutters and their piers stop walkers and shorten the camera arm at the wall', () => {
  const planOnly = walkingMap()
  for (const sign of [-1, 1]) {
    for (const long of [true, false]) {
      const dx = long ? sign : 0,
        dz = long ? 0 : sign
      const at = (offset, out) =>
        cscPoint(70.98 + dx * out + (long ? 0 : offset), -62.16 + dz * out + (long ? offset : 0))
      const distance = long ? 3.2 : 4.66
      for (const offset of long ? [-1.76, 1.76] : [0]) {
        const half = long ? 1.5 : 2.66
        for (const t of [offset - half + 0.15, offset, offset + half - 0.15]) {
          const x = 70.98 + dx * (distance + 2) + (long ? 0 : t),
            z = -62.16 + dz * (distance + 2) + (long ? t : 0)
          near(ray(x, 1.5, z, -dx, -dz), 2.205)
          near(ray(x, 4.4, z, -dx, -dz), 2)
          near(1 - ray(x - 1.7 * dx, 1, z - 1.7 * dz, 0, 0), 0.09)
        }
        for (const sampler of [planOnly, walk]) {
          assert.equal(sampler.floor(...at(offset, distance + 0.29)), 0)
          assert.equal(sampler.floor(...at(offset, distance + 0.11)), null)
          for (const edge of [offset - half - 0.12, offset + half + 0.12])
            assert.equal(sampler.floor(...at(edge, distance + 0.29)), null)
        }
        const [x, z] = at(offset, distance + 0.75)
        const angle = site.angle + Math.atan2(dx, dz)
        assert.ok(walk.cameraDistance({ x, y: 0, z }, angle, 5, 2.5) < 1)
      }
    }
  }
})

test('Lot 26 parking exit reaches the shops apron and the west pair without walking through fleet vehicles', () => {
  const bay = nearby(369.1, 778.17, true, 1)
  assert.ok(bay && !bay.use)
  const start = walk.exit(bay)
  assert.ok(start)
  const route = [
    [start.x, start.z],
    ...[
      [72, -14.16],
      [72, -8.74],
      [81.6, -8.74],
      [81.6, -54.2],
      [70.98, -54.2],
      [70.98, -57.18],
      [70.98, -55.6],
      [64.3, -55.6],
      [64.3, -60.4],
      [67.46, -60.4],
      [64.3, -60.4],
      [64.3, -63.92],
      [67.46, -63.92],
    ].map(point),
  ]
  for (const points of [route, route.toReversed()])
    assert.equal(
      trace({ mode: 'walk', points }, (x, z, y) => walk.floor(x, z, y, bay)),
      null,
    )
})

test('both fleet turns and the loading aisle fit the car including mirrors, with no parking offer', () => {
  function clear(x, z, dx, dz) {
    const center = cscPoint(x, z)
    assert.equal(nearby(...center, false, 3.5), null)
    assert.equal(nearby(...center, true, 12), null)
    for (const side of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2])
        assert.ok(
          onStreet(...cscPoint(x + dx * end + dz * side, z + dz * end - dx * side)),
          'Off pavement at ' + [x, z],
        )
  }
  for (let i = 0; i <= 60; i++) {
    const a = (i * Math.PI) / 120,
      s = Math.sin(a),
      c = Math.cos(a)
    clear(69.3 - 5 * s, -86.2 - 5 * c, -c, s)
    clear(72 + 5 * s, -57.6 + 5 * c, c, -s)
  }
  for (let z = -86.2; z <= -53; z += 0.15) clear(64.3, z, 0, 1)
  for (let z = -66; z <= -57.6; z += 0.15) clear(77, z, 0, 1)
})
