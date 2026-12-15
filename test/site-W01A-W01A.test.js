import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { artAnnex } from '../src/sites/W01A-W01A/model.js'
import { W01A } from '../src/sites/W01A-W01A/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
artAnnex(model, () => assert.fail('The shared yard owns the canopy tree'))
batch(model)
model.updateMatrixWorld()
const walk = walkingMap(model)

function near(value, target, tolerance) {
  assert.ok(Math.abs(value - target) <= tolerance, value + ' vs ' + target)
}
function ray(origin, direction, far = Infinity) {
  return new Raycaster(new Vector3(...origin), new Vector3(...direction).normalize(), 0, far).intersectObject(
    model,
    true,
  )[0]
}
function height(x, z, y = 6) {
  return ray([x, y, z], [0, -1, 0])?.point.y
}

test('W01A is the low east–west enclosure north of Sculpture, without a map stop', () => {
  assert.equal(groundPlans.W01A, W01A)
  assert.equal(W01A.length, 1)
  assert.equal(coreViews.W01A, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W01A'))
  const [[left, north], , [right, south]] = W01A[0]
  near((left + right) / 2, 333.35, 0.2)
  near((north + south) / 2, 951.5, 0.2)
  near(right - left, 9.1, 0.22)
  near(south - north, 4.6, 0.18)
  for (const [x, z] of W01A[0]) assert.equal(onStreet(x, z), false)

  // Check the laser profile on both falls, including the southeast corner.
  near(height(332.1, 951.5), 2.74, 0.07)
  for (const [x, z] of [
    [329.4, 949.4],
    [337.53, 953.65],
  ]) {
    near(height(x, z), 2.68, 0.07)
    assert.ok(height(x, 951.5) > height(x, z) + 0.03)
  }
  for (const [x, z] of [
    [328.37, 951.9],
    [338.45, 952.7],
    [333.7, 954.55],
    [335.1, 955.4],
  ])
    assert.equal(height(x, z), undefined)
  const draws = model.children.filter((o) => o.isMesh)
  assert.equal(draws.length, 1)
  assert.ok(draws[0].isInstancedMesh && draws[0].count <= 42)
  assert.equal(draws[0].material.map, null)
})

test('walls stop a shoulder at the visible face and taps inside resolve to open ground', () => {
  for (const [x, z, dx, dz] of [
    [328.81, 952, -1, 0],
    [337.91, 952, 1, 0],
    [330, 949.23, 0, -1],
    [335, 953.81, 0, 1],
  ]) {
    near(ray([x + dx, 1.3, z + dz], [-dx, 0, -dz]).distance, 1, 0.04)
    assert.equal(walk.floor(x + dx * 0.35, z + dz * 0.35), null)
    assert.equal(walk.floor(x + dx * 0.47, z + dz * 0.47), 0)
  }
  assert.equal(walk.floor(333.36, 951.5), null)
  const landing = walk.landing(333.36, 951.5)
  assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
})

test('the offset high return shelters a recessed pair with a clear, low landing', () => {
  for (const x of [332.45, 336.6]) near(height(x, 948.4), 3.1, 0.08)
  for (const x of [331.8, 337.65]) near(height(x, 948.4), 0.055, 0.02)
  const face = (x) => ray([x, 1.43, 946], [0, 0, 1]).point.z
  for (const s of [-1, 1]) {
    const x = 333.78 + s * 0.54
    near(face(x), 949.32, 0.025)
    assert.ok(face(333.78) - face(x) > 0.04)
    assert.ok(face(x) - face(333.78 + s * 1.11) > 0.11)
    near(height(x, 948.26, 2), 0.055, 0.015)
    near(height(x, 948.98, 2), 0.11, 0.02)
    assert.equal(walk.floor(x, 948.68), 0)
    assert.equal(walk.floor(x, 948.9), null)
  }
  const p = { x: 333.78, y: 0, z: 948.62, angle: 0 }
  for (let j = 0; j < 10; j++) walk.move(p, null, 0.08)
  assert.ok(p.z < 948.84)
  for (const [back, eye] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    // The workshop across the service lane pulls the elevated camera in.
    const distance = walk.cameraDistance(p, 0, back, eye)
    assert.ok(distance >= 5)
    assert.ok(walk.cameraDistance(p, Math.PI, back, eye) < 1)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(p.x, 1.3 + ((eye - 1.3) * distance) / back, p.z - distance)
      camera.lookAt(p.x, 1.35, p.z + 0.3 * distance)
      camera.updateMatrixWorld()
      const toDoor = new Vector3(333.78, 1.2, 949.18).sub(camera.position)
      assert.equal(ray(camera.position.toArray(), toDoor.toArray(), toDoor.length()), undefined)
      for (const x of [332.7, 334.86])
        for (const y of [0.11, 2.22]) {
          const screen = new Vector3(x, y, 949.19).project(camera)
          assert.ok(Math.abs(screen.x) < 0.98 && Math.abs(screen.y) < 0.98 && Math.abs(screen.z) < 1)
        }
    }
  }
})

test('both sides of the yard and the parking exit reach the threshold in both directions', () => {
  const bay = nearby(368.64, 928.72, true, 0.2)
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  for (const points of [
    [
      [exit.x, exit.z],
      [368.56, 935],
      [351, 935],
      [347, 943.6],
      [339.3, 945.2],
      [333.78, 947.4],
      [333.78, 948.62],
    ],
    [
      [333.78, 947.4],
      [339.3, 946.1],
      [339.3, 956.3],
      [326.94, 956.3],
      [326.94, 946.5],
      [333.78, 947.4],
    ],
    [
      [327, 960],
      [340, 960],
      [340, 946],
      [333.78, 947.5],
      [333.78, 948.62],
    ],
  ])
    for (const path of [points, points.toReversed()])
      assert.equal(
        trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, bay)),
        null,
      )
})

test('the north turn, parking maneuver and south lane keep the whole car clear', () => {
  for (const points of [
    [
      [375.6, 909],
      [375.6, 930],
      [374, 933.5],
      [370, 935],
      [352, 935],
      [348, 937.1],
      [344.5, 940.3],
      [341.3, 942.37],
      [338, 943.2],
      [331, 943.55],
    ],
    [
      [375.6, 913],
      [375.6, 924.2],
      [375, 926.4],
      [373.5, 928.1],
      [371, 928.65],
      [368.64, 928.72],
    ],
    [
      [315, 960],
      [341, 960],
    ],
  ]) {
    const lane = route(points)
    for (let d = 0; d < lane.length; d += 0.1) {
      const { x, z, angle } = lane.sample(d),
        c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, 0, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v), 'Pavement edge at ' + d)
      // Sample the line to the car in both directions at the two game zooms.
      for (const view of [0, 1])
        for (const zoom of [1.08, 1.62 - view * 0.39]) {
          const dist = (13 - view * 3.4) * zoom,
            rise = (11.55 - view * 8.02) * zoom - 1
          for (const sign of [-1, 1])
            assert.equal(
              ray([x, 1, z], [sign * s * dist, rise, sign * c * dist], Math.hypot(dist, rise)),
              undefined,
            )
        }
    }
  }
})
