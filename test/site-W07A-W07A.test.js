import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { westCanopy } from '../src/sites/W07A-W07A/model.js'
import { W07A } from '../src/sites/W07A-W07A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const site = new Group()
westCanopy(site, () => assert.fail('The shared yard owns planting'), [], new Set())
batch(site)
site.updateMatrixWorld(true)
const walk = walkingMap(site)
const down = new Vector3(0, -1, 0)
function hit(x, y, z, direction = down, far = 10) {
  return new Raycaster(new Vector3(x, y, z), direction.clone().normalize(), 0, far).intersectObject(
    site,
    true,
  )[0]
}

test('W07A follows the shallow north–south ridge, clear of the northern shed and west roof', () => {
  assert.equal(groundPlans.W07A, W07A)
  assert.deepEqual(W07A, [])
  // Absolute probes from the public roof survey, independent of the model frame.
  for (const [x, z, y] of [
    [270.91, 618, 3.68],
    [271.23, 629.5, 3.66],
    [264.8, 622, 2.86],
    [277.4, 625, 2.83],
    [265.2, 629.3, 2.87],
    [274.6, 630.3, 3.23],
  ])
    assert.ok(Math.abs(hit(x, 9, z)?.point.y - y) < 0.09, 'Pitch at ' + [x, z])
  for (const [x, z] of [
    [267.7, 617.1],
    [272, 616.7],
    [263.5, 621],
    [278.6, 627],
    [274, 631.3],
  ]) {
    assert.equal(hit(x, 9, z), undefined, 'Clear apron at ' + [x, z])
  }
  const meshes = site.getObjectsByProperty('isMesh', true)
  assert.equal(meshes.length, 2)
  assert.ok(meshes.find((m) => m.isInstancedMesh).count <= 70)
  assert.equal(meshes.find((m) => m.material.map).geometry.index.count, 12)
})

test('W07A carries both open bays to the slab, with a solid center post, closed back and screened sides', () => {
  for (const points of [
    [
      [274, 592.31],
      [276, 601],
      [281.3, 612],
      [281.5, 631.8],
      [278.9, 633],
      [274.6, 633],
      [274.4, 625],
    ],
    [
      [263.1, 614],
      [263.15, 623],
      [263.45, 631],
      [264, 633],
      [268, 633],
      [268, 622],
    ],
    [
      [268, 621.5],
      [274.4, 621.5],
    ],
  ]) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
  }
  for (const center of [268, 274.6]) {
    for (const offset of [-2.5, 0, 2.5]) {
      const x = center + offset
      assert.equal(
        trace(
          {
            mode: 'walk',
            points: [
              [x, 633],
              [x, 625],
            ],
          },
          walk.floor,
        ),
        null,
      )
      assert.equal(hit(x, 2.1, 633, new Vector3(0, 0, -1), 8), undefined)
      assert.ok(Math.abs(hit(x, 1, 628).point.y - 0.075) < 0.01)
    }
  }
  for (const [x, z] of [
    [271.29, 630.52],
    [264.68, 630.73],
    [277.89, 630.3],
    [273, 617.46],
    [264.37, 621],
    [277.8, 627],
  ]) {
    assert.equal(walk.floor(x, z), null, 'Solid at ' + [x, z])
  }
  for (const side of [-1, 1]) {
    const ray = new Vector3(side, 0, 0)
    assert.ok(hit(271, 1.45, 621, ray)?.object.material.map)
  }
})

test('W07A walking cameras pull in before the eaves and the wire between posts', () => {
  for (const [x, z] of [
    [268, 622],
    [274.4, 625],
    [268, 630.1],
    [274.6, 631.6],
    [265.2, 620.8],
    [277, 627.4],
  ]) {
    assert.equal(walk.floor(x, z), 0)
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8
      for (const [back, eye] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const d = walk.cameraDistance({ x, z, y: 0 }, angle, back, eye)
        if (d <= 2.15) continue // First person on both phone layouts.
        const sight = new Vector3(d * Math.sin(angle), (-(eye - 1.3) * d) / back, d * Math.cos(angle))
        assert.equal(hit(x - sight.x, 1.3 - sight.y, z - sight.z, sight, sight.length()), undefined)
      }
    }
  }
})

test('W07A leaves the east turn and parking approach clear for a full car in both directions', () => {
  for (const points of [
    [
      [278, 573],
      [278, 601],
      [280, 606],
      [284, 610],
      [285.5, 615],
      [285.5, 628],
      [284.5, 632],
      [281, 635],
      [275, 636],
      [269, 636],
    ],
    [
      [278, 580],
      [278, 588],
      [277, 591],
      [275, 592.31],
      [270.84, 592.31],
    ],
  ]) {
    for (const path of [points, points.toReversed()]) {
      const curve = route(path)
      for (let d = 0; d <= curve.length; d += 0.2) {
        const { x, z, angle } = curve.sample(d)
        assert.equal(nearby(x, z, false, 2.25), null)
        const s = Math.sin(angle),
          c = Math.cos(angle)
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          for (const v of [-carLength / 2, 0, carLength / 2]) {
            const a = x + u * c + v * s,
              b = z - u * s + v * c
            assert.ok(onStreet(a, b), 'Pavement at ' + [a, b])
            assert.equal(hit(a, 9, b), undefined)
          }
      }
    }
  }
})
