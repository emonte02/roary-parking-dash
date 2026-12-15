import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, PlaneGeometry, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { clearForProp, nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { apartmentACamera, campusPoint, UAA, view, yaw } from '../src/sites/THA-UAA/plan.js'

function near(a, b, tolerance = 0.035) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} outside ${b} ± ${tolerance}`)
}

test('University Apartments A community desk', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { apartmentA } = await import('../src/sites/THA-UAA/model.js')
  const root = new Group(),
    foliage = new Group()
  apartmentA(root, (kind, x, z) => {
    assert.ok(clearForProp(x, z, 0))
    if (kind > 1) return
    const tree = new Mesh(new PlaneGeometry())
    tree.position.set(x, 3, z)
    tree.scale.y = 6
    tree.userData.trunk = kind ? 0.32 : 0.19
    foliage.add(tree)
  })
  batch(root)
  root.updateMatrixWorld(true)
  foliage.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function cross(...path) {
    for (const points of [path, path.toReversed()]) {
      const blocked = trace({ mode: 'walk', points }, walk.floor)
      assert.equal(blocked, null, `Blocked at ${blocked} along ${JSON.stringify(points)}`)
    }
  }
  function hit(u, y, v, dx, dy, dz) {
    const [x, z] = campusPoint(u, v)
    const dir = new Vector3(dx, dy, dz).applyAxisAngle(new Vector3(0, 1, 0), yaw)
    const first = new Raycaster(new Vector3(x, y, z), dir, 0, 16).intersectObject(root)[0]
    assert.ok(first, `Miss at ${x}, ${y}, ${z}`)
    return first
  }
  const height = (x, z) => 10 - hit(x, 10, z, 0, -1, 0).distance
  await t.test('Single low block with the raised T, narrower return and independent canopy', () => {
    assert.equal(groundPlans.UAA, UAA)
    for (const [u, v] of [
      [-1, 5],
      [8, 2],
      [4, 12],
      [10, 16],
    ])
      near(height(u, v), 3.11)
    for (const [u, v] of [
      [4, 7],
      [14, 10],
      [8, 12],
    ])
      near(height(u, v), 3.69)
    near(height(5, 1.6), 2.77)
    near(height(9, 18.3), 0.035)
    near(hit(4.15, 1.4, 0.9, 0, 1, 0).distance, 1.22)
    // Fixed map probes catch changes in sign or origin of the local rotation.
    assert.equal(walk.floor(1575.2, 381.5), 0)
    assert.equal(walk.floor(1577.5, 381.5), null)
    assert.equal(walk.floor(1580.2, 397.3), 0)
  })

  await t.test('North recess, dimensional A, separate panes and return windows', () => {
    near(hit(7.01, 2.04, -2, 0, 0, 1).distance, 1.66)
    near(hit(7.01, 1.32, -2, 0, 0, 1).distance, 1.78)
    for (const u of [4, 4.9, 5.9]) {
      const glass = hit(u, 1.25, -1, 0, 0, 1)
      assert.ok(glass.object.material.envMap)
      near(glass.distance, 4.024)
    }
    for (const x of [4.72, 5.28, 12.85, 13.55]) {
      const glass = hit(x, 1.55, 19, 0, 0, -1)
      assert.ok(glass.object.material.envMap)
      near(glass.distance, 1.77)
    }
    assert.ok(hit(-1.8, 1.6, 1, 0, 0, 1).object.material.envMap)
    assert.ok(hit(-5, 1.6, 7.1, 1, 0, 0).object.material.envMap)
    assert.ok(hit(17, 1.6, 8.1, -1, 0, 0).object.material.envMap)
  })

  await t.test('Approach the closed leaves from each walk and stop at the glass', () => {
    for (const u of [3.95, 4.95, 5.77]) {
      cross(campusPoint(u, -3), campusPoint(u, 2.4))
      assert.equal(walk.floor(...campusPoint(u, 2.8)), null)
      assert.ok(apartmentACamera(...campusPoint(u, 1.7)))
      assert.ok(!apartmentACamera(...campusPoint(u, -0.6)))
    }
    for (const [start, stop, solid] of [
      [
        [1565.35, 389.9],
        [-4, 10],
        [-3.2, 10],
      ],
      [
        [1587.6, 378.4],
        [17.1, 2],
        [16.3, 2],
      ],
      [
        [1580.2, 400],
        [9.1, 17.95],
        [9.1, 17.19],
      ],
      [
        [1580.6, 377.7],
        [10.3, -0.88],
        [10.3, 0],
      ],
    ]) {
      cross(start, campusPoint(...stop))
      assert.equal(walk.floor(...campusPoint(...solid)), null)
    }
    assert.equal(walk.floor(...campusPoint(8.3, -2.51)), null)
    assert.equal(walk.floor(...campusPoint(1.06, -1.61)), null)
    cross([1565.67, 381.78], [1567.28, 377.91], [1570.5, 376.87], [1575, 375.15], [1581.47, 375.09])
    cross(
      [1582.4, 377.7],
      [1580.5, 377.85],
      [1576.75, 378.1],
      campusPoint(5.45, -1.1),
      campusPoint(5.45, 2.2),
    )
    cross([1576, 398.9], [1583.6, 399.05], [1586.7, 397.1], [1587.3, 392])
  })

  await t.test('Named release fits the aisle and the walking stop faces the entrance', () => {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === 'UAA')
    const car = landingAt(...point(pin), name)
    assert.equal(coreViews.UAA, view)
    assert.equal(car.view, view)
    const dx = Math.sin(car.angle),
      dz = Math.cos(car.angle)
    for (let i = 0; i <= 8; i += 0.2) {
      const x = car.x + i * dx,
        z = car.z + i * dz
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const side of [-carWidth / 2, carWidth / 2])
        for (const length of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + length * dx + side * dz, z + length * dz - side * dx))
    }
    const spot = nearby(car.x + 5 * dx, car.z + 5 * dz, true, 8)
    assert.ok(spot)
    const exit = walk.exit(spot)
    assert.ok(exit)
    // Go behind the bumpers before turning along the walk. Include the
    // player's parked car as well as the occupied spaces in the walking map.
    const path = [
      [exit.x, exit.z],
      [exit.x + 3.45 * Math.abs(Math.sin(spot.angle)), exit.z + 3.45 * Math.abs(Math.cos(spot.angle))],
      [1559.4, 388.35],
      [1565.34, 384.3],
      [1565.67, 381.78],
      [1567.28, 377.91],
      [1570.5, 376.87],
      [1575, 375.15],
      campusPoint(4.95, 2.35),
    ]
    for (const points of [path, path.toReversed()]) {
      const floor = (x, z, previous) => walk.floor(x, z, previous, spot)
      assert.equal(trace({ mode: 'walk', points }, floor), null)
    }
    assert.ok(walk.exit(car))
    const start = walk.landing(...point(pin), car, name)
    near(start.x, view[0])
    near(start.z, view[2])
    assert.ok(walk.cameraDistance(start, start.angle, 5.65, 2.55) > 4)
    assert.ok(walk.cameraDistance(start, start.angle, 8, 5.6) > 4)
    for (let i = 0; i < 95; i++) walk.move(start, car, 0.1)
    assert.ok(start.z > 381 && start.z < 382)
    assert.ok(apartmentACamera(start.x, start.z))
  })
})
