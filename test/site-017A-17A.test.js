import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { shedA } from '../src/sites/017A-17A/model.js'
import { shedAPlan } from '../src/sites/017A-17A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
shedA(model, () => assert.fail('The shared apron owns the planting'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
}
function distance(start, direction) {
  return (
    new Raycaster(new Vector3(...start), new Vector3(...direction).normalize()).intersectObject(
      model,
      true,
    )[0]?.distance ?? Infinity
  )
}
const height = (x, z, y = 5) => y - distance([x, y, z], [0, -1, 0])

test('17A occupies the northern 126 ft² site with one solid and a low east-west ridge', () => {
  assert.equal(groundPlans['17A'], shedAPlan)
  assert.equal(coreViews['17A'], undefined)
  assert.equal(shedAPlan.length, 1)
  const [nw, sw, se, ne] = shedAPlan[0]
  const span = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  near(span(nw, sw) * span(sw, se), 126 * 0.3048 ** 2, 0.05)
  assert.ok(ne[1] < nw[1] && se[1] < sw[1])
  // Test the high ends, opposing eaves and both quadrants against the
  // public laser survey in campus coordinates, independently of the ring.
  for (const [x, z, y] of [
    [321.91, 545.59, 2.96],
    [326.26, 545.51, 2.96],
    [324.08, 544, 2.44],
    [324.08, 547.1, 2.44],
    [322.44, 544.67, 2.66],
    [325.65, 546.56, 2.62],
  ])
    near(height(x, z), y, 0.09)
  for (const [x, z] of [
    [321.55, 545.55],
    [324, 543.72],
    [324, 547.4],
    [324, 550.85],
    [327, 545.5],
  ])
    assert.equal(height(x, z), -Infinity)
  assert.equal(model.children.length, 1)
  const [shed] = model.children
  assert.equal(shed.material.map, null)
  assert.ok(shed.geometry.index.count / 3 <= 150)
})

test('north, south and rear walls stop a shoulder but the projecting eaves do not', () => {
  for (const [x, z, dx, dz] of [
    [324.08, 544.1, 0, -1],
    [324.08, 547, 0, 1],
    [322.06, 545.58, -1, 0],
    [326.08, 544.5, 1, 0],
  ]) {
    near(distance([x + dx, 1.4, z + dz], [-dx, 0, -dz]), 1, 0.03)
    assert.equal(walk.floor(x + dx * 0.36, z + dz * 0.36), null)
    assert.equal(walk.floor(x + dx * 0.46, z + dz * 0.46), 0)
  }
  assert.equal(walk.floor(324.08, 545.55), null)
  assert.equal(onStreet(324.08, 545.55), false)
  const landing = walk.landing(324.08, 545.55)
  assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
})

test('east gable has a closed recessed leaf and an approachable low sill inside x327', () => {
  const front = (z, y = 1.31) => 329 - distance([329, y, z], [-1, 0, 0])
  for (const z of [545, 545.51, 546.02]) {
    near(front(z), 326.08, 0.03)
    assert.equal(walk.floor(326.43, z), null)
    assert.equal(walk.floor(326.59, z), 0)
    near(height(326.58, z, 1), 0.06, 0.025)
  }
  for (const s of [-1, 1]) {
    const jamb = 545.51 + s * 0.61
    assert.ok(front(jamb) - front(jamb - s * 0.08) > 0.055)
    near(front(jamb + s * 0.09), 326.1, 0.025)
  }
  assert.ok(front(545.51, 2.16) > front(545.51, 2) + 0.055)
  assert.equal(height(326.82, 545.51, 1), -Infinity)
  const player = { x: 326.59, z: 545.51, y: 0 }
  for (const aspect of [390 / 844, 844 / 390]) {
    for (const [back, eye] of [
      [5.65, 2.55],
      [8, 5.6],
    ]) {
      assert.equal(walk.cameraDistance(player, -Math.PI / 2, back, eye), back)
      assert.ok(walk.cameraDistance(player, Math.PI / 2, back, eye) < 1)
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(player.x + back, eye, player.z)
      camera.lookAt(player.x - back * 0.3, 1.35, player.z)
      camera.updateMatrixWorld()
      for (const z of [544.86, 546.16])
        for (const y of [0.1, 2.2]) {
          const p = new Vector3(326.15, y, z).project(camera)
          assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && Math.abs(p.z) < 1)
        }
    }
  }
})

function crossing(points, car) {
  for (const path of [points, points.toReversed()]) {
    const hit = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(hit, null, 'Blocked at ' + hit)
  }
}

test('parking exits and the shared walk reach the east threshold in both directions', () => {
  const apron = [
    [328, 548.2],
    [328, 545.5],
    [326.59, 545.51],
  ]
  for (const [x, z, path] of [
    [
      302,
      552.83,
      [
        [306, 555.3],
        [309, 558.8],
      ],
    ],
    [
      346.4,
      574.8,
      [
        [345, 571.3],
        [342, 570.1],
        [342, 558.85],
      ],
    ],
  ]) {
    const bay = nearby(x, z, true, 0.2)
    assert.ok(bay && onStreet(x, z))
    const exit = walk.exit(bay)
    assert.ok(exit)
    crossing([[exit.x, exit.z], ...path, [319.65, 559], [319.5, 555], [319.4, 548.2], ...apron], bay)
  }
  crossing([[344.75, 531], [338.6, 531], [333, 541], [332.25, 548.2], ...apron])
  for (const offset of [-0.48, 0, 0.48]) {
    crossing([
      [319.4, 548.2 + offset],
      [332.25, 548.2 + offset],
    ])
    crossing([
      [330, 545.5 + offset],
      [326.59, 545.51 + offset],
    ])
  }
})

test('both approaches to the south parking aisle keep the full car on pavement', () => {
  for (const approach of [
    [
      [302, 566],
      [322, 565.7],
      [339, 565.4],
      [346, 565.5],
      [349, 566],
      [351.5, 569],
    ],
    [
      [379, 563.3],
      [362, 563.6],
      [357, 564],
      [354, 565],
      [352.6, 569],
    ],
  ]) {
    const lane = route([...approach, [352.2, 574.8], [352.1, 586]])
    for (let d = 0; d < lane.length; d += 0.15) {
      const { x, z, angle } = lane.sample(d)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v), 'Pavement edge at ' + d)
    }
  }
})
