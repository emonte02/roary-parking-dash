import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { clearForProp, nearby, route } from '../src/route.js'
import { westShedC } from '../src/sites/W07C-W07C/model.js'
import { W07C } from '../src/sites/W07C-W07C/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
const plants = []
westShedC(model, (...plant) => plants.push(plant))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
function close(value, target, tolerance) {
  assert.ok(Math.abs(value - target) < tolerance, `${value} vs ${target} ± ${tolerance}`)
}
function hit(start, direction) {
  return new Raycaster(new Vector3(...start), new Vector3(...direction)).intersectObject(model, true)[0]
    ?.point
}
const top = (x, z, y = 5) => hit([x, y, z], [0, -1, 0])?.y

test('W07C has a detached north-south ridge west of B and clear of the blue canopy', () => {
  assert.equal(groundPlans.W07C, W07C)
  assert.equal(coreViews.W07C, undefined)
  assert.equal(W07C.length, 1)
  const [nw, sw, se, ne] = W07C[0]
  assert.ok(sw[0] > nw[0] && ne[1] < nw[1])
  const span = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  assert.ok(span(nw, sw) * span(sw, se) > 10)
  close((nw[0] + se[0]) / 2, 248.64, 0.08)
  close((nw[1] + se[1]) / 2, 614.96, 0.1)
  // Independent probes on the two slopes and at each end of the public lidar ridge.
  for (const [x, z, y] of [
    [248.61, 613.42, 2.67],
    [247.9, 614.32, 2.47],
    [249.84, 614.8, 2.32],
    [249.69, 616.23, 2.38],
    [248.69, 616.54, 2.64],
  ])
    close(top(x, z), y, 0.08)
  for (const [x, z] of [
    [246.98, 615],
    [250.3, 615],
    [249.66, 613.05],
    [248.67, 616.87],
    [248.7, 618.3],
  ])
    assert.equal(top(x, z), undefined)
  assert.equal(model.children.length, 1)
  const [body] = model.children
  assert.ok(body.userData.staticPanels && body.geometry.index.count / 3 <= 140)
  assert.equal(body.material.map, null)
})

test('the raised foot stops a shoulder and the closed leaf sits behind both jambs', () => {
  const front = (x, y = 1.4) => hit([x, y, 611], [0, 0, 1]).z
  for (const x of [248.1, 248.59, 249.1]) {
    close(front(x), 613.47, 0.025)
    assert.equal(walk.floor(x, 612.74), 0)
    assert.equal(walk.floor(x, 612.94), null)
  }
  for (const x of [247.99, 249.21]) assert.ok(front(248.59) - front(x) > 0.07)
  assert.ok(front(248.59) - front(248.59, 2.1) > 0.08)
  close(top(248.59, 612.8, 0.5), 0.05, 0.015)
  close(top(248.59, 613.3, 0.5), 0.135, 0.01)
  for (const s of [-1, 1]) {
    const x = 248.64 + s * 1.48
    close(hit([x + s, 1.2, 614.5], [-s, 0, 0]).x, 248.64 + s * 1.36, 0.03)
    assert.equal(walk.floor(x + s * 0.34, 614.5), null)
    assert.equal(walk.floor(x + s * 0.46, 614.5), 0)
  }
  close(hit([248.6, 1.4, 619], [0, 0, -1]).z, 616.5, 0.03)
  assert.equal(walk.floor(248.64, 614.96), null)
  const landing = walk.landing(248.64, 614.96)
  assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
})

function cross(points, car) {
  for (const way of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: way }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

const bay = nearby(270.84, 592.31, true, 0.2)
test('the street walk and the parking exit reach the sill around the west hedge', () => {
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  const sill = [248.59, 612.74]
  cross(
    [
      [exit.x, exit.z],
      [275.1, 592.6],
      [275.2, 601.5],
      [266, 603],
      [254, 608],
      [251, 611],
      [248.59, 612.05],
      sill,
    ],
    bay,
  )
  cross([
    [241.65, 607],
    [241.4, 600],
    [241.4, 597.5],
    [248.4, 597.5],
    [251, 600],
    [251, 609.8],
    [248.56, 611.2],
    sill,
  ])
  cross([sill, [250.6, 612.57], [251.1, 613.2], [251.05, 614.54]])
  // The old solid W07E proxy reaches through this gap. Once the canopy
  // is installed, exercise the complete return in the combined scene.
  const gap = [
    [251, 617.45],
    [247.2, 617.45],
  ]
  assert.equal(hit([251, 1.4, 617.45], [-1, 0, 0]), undefined)
  if (groundPlans.W07E) cross([[251.05, 614.54], ...gap])
  assert.ok(plants.some(([kind, , , size]) => kind === 1 && Math.abs(1.3 * size - 6.1) < 0.35))
  for (const [kind, x, z] of plants) {
    assert.equal(kind, 1)
    assert.ok(x > 244 && x < 246.5 && z > 613 && z < 617 && clearForProp(x, z, 0))
  }
})

test('the entrance stays visible on foot in portrait and landscape', () => {
  const player = { x: 248.59, y: 0, z: 612.74 }
  for (const [back, eye] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    assert.equal(walk.cameraDistance(player, 0, back, eye), back)
    assert.ok(walk.cameraDistance(player, Math.PI, back, eye) < 0.5)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(player.x, eye, player.z - back)
      camera.lookAt(player.x, 1.35, player.z + 0.3 * back)
      camera.updateMatrixWorld()
      for (const x of [247.96, 249.26])
        for (const y of [0.135, 2.15]) {
          const p = new Vector3(x, y, 613.4).project(camera)
          assert.ok(Math.abs(p.x) < 0.9 && Math.abs(p.y) < 0.9 && Math.abs(p.z) < 1)
        }
    }
  }
})

test('the street turn and the open bay fit the full sedan in both directions', () => {
  for (const points of [
    [
      [235, 582],
      [235, 591],
      [235.7, 593.9],
      [237.5, 595.75],
      [239.7, 596.45],
      [247, 596.45],
      [257, 596.45],
      [261, 596.4],
    ],
    [
      [277, 606],
      [277, 597],
      [277, 594.5],
      [276.4, 593.2],
      [275.3, 592.5],
      [273.9, 592.31],
      [270.84, 592.31],
    ],
  ]) {
    for (const way of [points, points.toReversed()]) {
      const lane = route(way)
      const steps = Math.ceil(lane.length / 0.15)
      for (let i = 0; i <= steps; i++) {
        const { x, z, angle } = lane.sample((lane.length * i) / steps)
        const c = Math.cos(angle),
          s = Math.sin(angle)
        assert.equal(nearby(x, z, false, 2.25), null)
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          for (const v of [-carLength / 2, 0, carLength / 2])
            assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v), 'Pavement edge near ' + [x, z])
      }
    }
  }
})
