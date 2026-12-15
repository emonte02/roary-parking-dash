import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { cscPoint, site } from '../src/csc-site.js'
import { nearby, route } from '../src/route.js'
import { supportCanopy } from '../src/sites/022A-22A/model.js'
import { canopyPlan } from '../src/sites/022A-22A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
supportCanopy(model, () => assert.fail('The yard owns planting'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
function hit(x, y, z, direction, far = 15) {
  return new Raycaster(new Vector3(x, y, z), direction.clone().normalize(), 0, far).intersectObject(
    model,
    true,
  )[0]
}
const down = new Vector3(0, -1, 0)
const top = (x, z) => hit(x, 12, z, down)?.point.y

test('22A has two low parallel ridges and the short return is inset from the north', () => {
  assert.equal(groundPlans['22A'], canopyPlan)
  assert.deepEqual(canopyPlan, [])
  assert.equal(coreViews['22A'], undefined)
  // Independent campus coordinates from the county roof survey and lidar.
  for (const [x, z, y] of [
    [326.17, 676.28, 3.62],
    [326.73, 702.27, 3.62],
    [327.29, 728.27, 3.59],
    [323.62, 682.34, 2.96],
    [329.97, 728.21, 2.96],
    [320.07, 690.41, 2.98],
    [321.79, 690.38, 3.61],
    [323.6, 690.34, 2.92],
  ])
    assert.ok(Math.abs(top(x, z) - y) < 0.14, 'Roof at ' + [x, z])
  for (const [x, z] of [
    [326, 674.8],
    [327, 730.2],
    [320, 676],
    [321.8, 687],
    [321.8, 694.6],
    [319.4, 691],
  ]) {
    assert.equal(top(x, z), undefined)
  }
  const meshes = model.getObjectsByProperty('isMesh', true)
  assert.equal(meshes.length, 1)
  assert.ok(meshes[0].isInstancedMesh)
  assert.ok(meshes[0].count <= 125)
})

function cross(points) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
}

test('22A keeps nine open intervals, the double bay and both ends traversable at grade', () => {
  const east = new Vector3(Math.cos(site.angle), 0, -Math.sin(site.angle))
  for (let i = 0; i < 9; i++) {
    const v = -112.7 + i * 6
    const start = cscPoint(i === 2 ? 18 : 22, v)
    cross([start, cscPoint(30, v)])
    assert.equal(hit(start[0], 2.1, start[1], east, 12), undefined)
    for (const u of i === 2 ? [19.4, 21, 22.5, 25.4, 28] : [23, 25.4, 28]) {
      const [x, z] = cscPoint(u, v)
      assert.ok(Math.abs(hit(x, 1, z, down).point.y - 0.07) < 0.01)
    }
  }
  cross([cscPoint(25.4, -119), cscPoint(25.4, -59)])
  cross([
    [315, 682],
    [315, 690.8],
    [335, 690.4],
  ])
  cross([[317, 730.7], cscPoint(25.4, -60), cscPoint(25.4, -73), [335, 718]])
})

test('support footings and visible steel stop shoulders without closing adjacent gaps', () => {
  // The short rafters bear on the existing post line. A second row
  // here would block shoulders just inside the return.
  for (const v of [-103.6, -97.63]) {
    assert.equal(walk.floor(...cscPoint(21.83, v)), 0)
    const [x, z] = cscPoint(22.24, v)
    assert.ok(hit(x, 1, z, down).point.y < 0.1)
  }
  for (const u of [18.96, 22.66, 28.14]) {
    const count = u < 20 ? 2 : 10
    for (let i = 0; i < count; i++) {
      const v = (u < 20 ? -103.6 : -115.6) + 5.99 * i
      const [x, z] = cscPoint(u, v)
      assert.equal(walk.floor(x, z), null)
      assert.equal(walk.floor(...cscPoint(u, v + 0.42)), null)
      assert.equal(walk.floor(...cscPoint(u, v + 0.7)), 0)
      assert.ok(hit(x - 0.25, 1.5, z, new Vector3(1, 0, 0), 0.5))
    }
  }
})

test('both walking cameras see the player along the ridge and through the return', () => {
  for (const [u, v, angle, length] of [
    [25.4, -119, site.angle, 62],
    [15, -100.5, Math.PI / 2 + site.angle, 17],
  ]) {
    const [x, z] = cscPoint(u, v)
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    for (let d = 0; d < length; d += 0.2) {
      const p = { x: x + dx * d, y: 0, z: z + dz * d }
      for (const [back, eye] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const distance = walk.cameraDistance(p, angle, back, eye)
        if (distance <= 2.15) {
          // In eye view check the path immediately ahead.
          assert.equal(hit(p.x, 1.72, p.z, new Vector3(dx, 0, dz), 2), undefined)
          continue
        }
        const h = ((eye - 1.3) * distance) / back
        const toPlayer = new Vector3(distance * dx, -h, distance * dz)
        assert.equal(
          hit(p.x - dx * distance, 1.3 + h, p.z - dz * distance, toPlayer, toPlayer.length())?.distance,
          undefined,
        )
      }
    }
  }
})

test('both yard drives, the west parking approach and fleet row clear the posts on turns', () => {
  for (const points of [
    [
      [390, 698],
      [343, 698],
      [339, 699],
      [336, 702],
      [335, 707],
      [335, 731],
    ],
    [
      [335, 710],
      [335, 665],
    ],
    [
      [237, 692],
      [310, 692],
      [314, 693],
      [316, 696],
      [317, 702],
      [317, 727],
    ],
    [
      [276, 678],
      [311, 678],
      [314, 679],
      [315, 682],
      [315, 683],
    ],
  ]) {
    const path = route(points)
    for (let d = 0; d <= path.length; d += 0.2) {
      const { x, z, angle } = path.sample(d)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      assert.equal(nearby(x, z, false, 3.25), null)
      for (const l of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, 0, carWidth / 2]) {
          const a = x + l * s + w * c,
            b = z + l * c - w * s
          assert.ok(onStreet(a, b), 'Pavement at ' + [a, b])
          assert.equal(top(a, b), undefined)
        }
    }
  }
  assert.equal(nearby(322.22, 734.34, true, 1), null)
})
