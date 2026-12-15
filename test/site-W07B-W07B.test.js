import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { clearForProp, nearby, route } from '../src/route.js'
import { westShedB } from '../src/sites/W07B-W07B/model.js'
import { W07B } from '../src/sites/W07B-W07B/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const shed = new Group()
const trees = []
westShedB(shed, (...tree) => trees.push(tree))
batch(shed)
shed.updateMatrixWorld()
const walk = walkingMap(shed)
function near(value, target, tolerance = 0.025) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)
}
function hit(from, direction) {
  return new Raycaster(new Vector3(...from), new Vector3(...direction)).intersectObject(shed, true)[0]?.point
}
const roof = (x, z) => hit([x, 5, z], [0, -1, 0])?.y
const north = (x, y) => hit([x, y, 610], [0, 0, 1])?.z

test('W07B has one low north–south ridge between W07C and the east shade tree', () => {
  assert.equal(groundPlans.W07B, W07B)
  assert.equal(W07B.length, 1)
  assert.equal(coreViews.W07B, undefined)
  for (const [x, z, height] of [
    [267.82, 613.16, 2.75],
    [267.88, 616.39, 2.75],
    [266.52, 614.7, 2.32],
    [269.16, 614.7, 2.32],
    [267.06, 613.32, 2.49],
    [268.6, 615.92, 2.51],
  ])
    near(roof(x, z), height, 0.06)
  // No copy on C, extra canopy extending onto A, or slab over the approach.
  for (const [x, z] of [
    [248.7, 615],
    [267.86, 616.7],
    [266.15, 614.5],
    [269.55, 614.5],
    [267.8, 612.4],
  ])
    assert.equal(roof(x, z), undefined)
  assert.equal(trees.length, 1)
  const [[kind, x, z, size]] = trees
  assert.equal(kind, 1)
  assert.ok(x > 269.75 && x < 270.6 && z > 614 && z < 616 && size > 3 && size < 4)
  assert.ok(clearForProp(x, z, 0))
  assert.equal(shed.children.length, 1)
  const [{ geometry, material }] = shed.children
  assert.ok(geometry.index.count / 3 <= 100)
  assert.ok(material.map.image.data.byteLength <= 64)
})

test('W07B closes all four walls but keeps the eaves and shallow north sill out of collision', () => {
  near(hit([264, 1, 614.78], [1, 0, 0]).x, 266.42)
  near(hit([271, 1, 614.78], [-1, 0, 0]).x, 269.28)
  near(hit([267.9, 1, 618], [0, 0, -1]).z, 616.55)
  near(north(266.9, 1.25), 613.03)
  near(north(268.8, 1.25), 612.99)
  for (const [x, dx] of [
    [266.4, -1],
    [269.26, 1],
  ]) {
    assert.equal(walk.floor(x + dx * 0.35, 613.8), null)
    assert.equal(walk.floor(x + dx * 0.47, 613.8), 0)
  }
  for (const x of [267.32, 267.8, 268.32]) {
    near(north(x, 1.4), 613.06)
    near(hit([x, 1, 612.76], [0, -1, 0]).y, 0.07)
    assert.equal(walk.floor(x, 612.5), 0)
    assert.equal(walk.floor(x, 612.7), null)
  }
  for (const x of [267.23, 268.41]) assert.ok(north(x, 1.4) < north(267.8, 1.4) - 0.055)
  assert.ok(north(267.8, 2.115) < north(267.8, 2) - 0.06)
  assert.equal(walk.floor(267.8, 614.78), null)
  const place = walk.landing(267.85, 614.78)
  assert.equal(walk.floor(place.x, place.z), 0)
})

test('W07B north arrival fits both walking cameras in portrait and landscape', () => {
  const player = { x: 267.8, y: 0, z: 612.5 }
  for (const [back, eye] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    assert.equal(walk.cameraDistance(player, 0, back, eye), back)
    assert.ok(walk.cameraDistance(player, Math.PI, back, eye) < 0.5)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(player.x, eye, player.z - back)
      camera.lookAt(player.x, 1.35, player.z + back * 0.3)
      camera.updateMatrixWorld()
      for (const [x, y] of [
        [267.15, 0.1],
        [268.47, 0.1],
        [267.15, 2.15],
        [268.47, 2.15],
        [267.83, 2.76],
      ]) {
        const p = new Vector3(x, y, 613).project(camera)
        assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && Math.abs(p.z) < 1)
      }
    }
  }
})

test('W07B walks from the parked car and both aisle approaches return to the same clear ground', () => {
  const bay = nearby(270.84, 592.31, true, 0.25)
  assert.ok(bay && onStreet(bay.x, bay.z))
  const exit = walk.exit(bay)
  assert.ok(exit)
  for (const path of [
    [
      [exit.x, exit.z],
      [275, 595],
      [275.3, 600.5],
      [267.5, 603],
    ],
    [
      [239.2, 595.5],
      [252, 595.5],
      [264.5, 601],
      [265, 610.4],
    ],
    [
      [285.2, 607],
      [275.1, 607],
      [267.75, 610.4],
    ],
  ]) {
    for (const x of [267.32, 267.8, 268.32]) {
      const steps = [...path, [x, 612.5]]
      for (const points of [steps, steps.toReversed()])
        assert.equal(
          trace({ mode: 'walk', points }, (u, v, y) => walk.floor(u, v, y, bay)),
          null,
        )
    }
  }
})

test('W07B turn from the street and the east aisle clear a full car in both directions', () => {
  for (const road of [
    [
      [235, 581],
      [235, 590],
      [236, 593],
      [239, 595.4],
      [249, 595.4],
      [256, 595],
      [261, 594.6],
      [264, 592],
      [264.8, 586],
    ],
    [
      [284.9, 586],
      [284.8, 601],
      [285, 611],
      [285.35, 625],
      [285.6, 634],
    ],
  ]) {
    for (const points of [road, road.toReversed()]) {
      const path = route(points)
      for (let d = 0; d < path.length; d += 0.15) {
        const { x, z, angle } = path.sample(d)
        const c = Math.cos(angle),
          s = Math.sin(angle)
        assert.equal(nearby(x, z, false, 2.25), null)
        for (const u of [-carWidth / 2, carWidth / 2])
          for (const v of [-carLength / 2, 0, carLength / 2])
            assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v), 'Pavement edge near ' + [x, z])
      }
    }
  }
})
