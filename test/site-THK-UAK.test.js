import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { apartmentK } from '../src/sites/THK-UAK/model.js'
import {
  apartmentKFloor,
  courts,
  joint,
  landing,
  run,
  site,
  treads,
  UAK,
  upper,
  view,
} from '../src/sites/THK-UAK/plan.js'

const root = new Group(),
  trees = []
apartmentK(root, (kind, x, z) => {
  if (kind < 2) trees.push([x, z])
})
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
const name = 'University Apartments · K'

function close(n, value, delta = 0.02) {
  assert.ok(Number.isFinite(n) && Math.abs(n - value) < delta, `got ${n}, expected ${value}`)
}
function ray([x, z], y, dir = [0, -1, 0]) {
  const r = new Raycaster(new Vector3(x, y, z), new Vector3(...dir).normalize())
  return r.intersectObject(root)[0]?.distance ?? Infinity
}
function both(points, floor = walk.floor) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode: 'walk', points: path }, floor), null)
}

test('K keeps four roof runs, a low projection and open sky at the fork', () => {
  assert.equal(groundPlans.UAK, UAK)
  assert.equal(coreViews.UAK, view)
  for (const [u, v, y] of [
    [14, -18, 5.7],
    [30, -3, 5.7],
    [25, 17, 5.7],
    [4, 8, 5.7],
    [16.8, 4.8, 2.9],
  ]) {
    close(20 - ray(site(u, v), 20), y)
    assert.equal(walk.floor(...site(u, v)), null)
  }
  close(20 - ray(site(13, -1.4), 20), 0.035)
  assert.equal(trees.length, 9)
  for (const [x, z] of trees) {
    assert.ok(x >= 1536 && x <= 1575 && z >= 401 && z <= 448.5)
    assert.ok(!drivable(x, z))
  }
})

test('The north sliders stack above recessed ivory panels with solid piers between them', () => {
  for (const h of [1.55, 3.31, 4.19]) {
    for (const [u, depth] of [
      [9.2, 1.615],
      [10.5, 1.5],
      [12, 1.615],
      [13.7, 1.615],
      [15, 1.5],
      [16.5, 1.615],
      [19.2, 1.615],
      [22.3, 1.615],
    ]) {
      const [x, z] = site(u, -23),
        [a, b] = site(u, -21)
      close(ray([x, z], h, [a - x, 0, b - z]), depth)
    }
  }
})

// Exercise the same sampler before the shared walking module imports it.
function floor(x, z, y) {
  const level = apartmentKFloor(x, z, y, 0.4)
  return level === undefined ? walk.floor(x, z, y) : level
}
test('Both sides of each gallery serve lower and upper doors without crossing the rails', () => {
  assert.equal(courts.length, 4)
  for (const { x, z, dx, dz, left, right } of courts) {
    const at = (u, v) => site(x + dz * u + dx * v, z - dx * u + dz * v)
    for (const offset of [-left + 0.56, -1.35, right - 0.59]) {
      both([at(offset, 5.3), at(offset, 0.7)])
      assert.equal(walk.floor(...at(offset, 0.22)), null)
      assert.equal(floor(...at(offset, 0.7), upper), upper)
      assert.equal(floor(...at(offset, 0.22), upper), null)
      assert.equal(floor(...at(offset, landing - 0.1), upper), null)
      for (const backwards of [false, true]) {
        const path = [at(0, 5.5), at(0, 0.75), at(offset, 0.75)]
        const y = backwards ? upper : 0
        assert.equal(trace({ mode: 'walk', points: backwards ? path.toReversed() : path, y }, floor), null)
      }
    }
    for (let i = 0; i < treads; i++) {
      const p = at(0, landing + run * (1 - (i + 0.5) / treads))
      const y = (upper * (i + 1)) / treads
      close(5 - ray(p, 5), y)
      close(floor(...p, y), y, 0.11)
    }
    assert.equal(floor(...at(0.57, 3), 1.4), null)
    assert.equal(floor(...at(0, 3), 0), null)
    assert.equal(floor(...at(0, 0.7), 0), 0)
    assert.equal(floor(...at(0, 0.7), upper), upper)
    assert.equal(floor(...at(0, 0.7), 1.2), null)
  }
})

test('The west sidewalk joins both branches, leaving the commons diagonal clear', () => {
  assert.deepEqual(joint, { point: [1536, 425.65], width: 1.6 })
  for (const dz of [-0.76, 0, 0.76]) {
    close(1 - ray([1536.02, 425.65 + dz], 1), 0.035)
    both([[1536, 425.65 + dz], site(5, -1.4 + dz), site(15, -1.4 + dz)])
  }
  const start = site(15, -1.4)
  for (const branch of [
    [site(15.3, -10), site(13.95, -10.9), site(13.95, -15.25)],
    [site(11.7, -1.4), site(11.7, 3), site(13.05, 3.6), site(13.05, 7.9)],
    [site(22.3, -1.4), site(22.3, 8.55), site(23.65, 9.15), site(23.65, 13.55)],
    [site(20, -1.4), site(21.8, -2.7), site(22.2, -4.05), site(26.55, -4.05)],
  ])
    both([start, ...branch])
  both([
    [1565, 399],
    [1567.6, 399],
    [1572.25, 403.6],
    [1575.55, 406.2],
  ])
})

test('Named K arrival, aisle, parking exit and both chase distances fit the lot', () => {
  const car = landingAt(1556, 425, name)
  assert.equal(car.view, view)
  assert.ok(car.x < 1530 && car.x > 1520)
  const bay = nearby(car.x, car.z, true, 8)
  assert.ok(bay)
  assert.ok(walk.exit(bay))
  const p = walk.landing(1556, 425, car, name)
  close(p.x, view[0])
  close(p.z, view[2])
  for (const [distance, height] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    assert.ok(walk.cameraDistance(p, p.angle, distance, height) > 2.15)
  }
  for (let z = 409; z < 436; z += 0.15) {
    assert.ok(drivable(1525, z))
    assert.equal(nearby(1525, z, false, 2.25), null)
  }
})

test('Court panels and planted frontage stay inside K with solid shadows and lit rails', () => {
  const { min, max } = new Box3().setFromObject(root, true)
  assert.ok(min.x >= 1536 - 0.001 && min.z >= 401 && max.x <= 1575 && max.z <= 448.5)
  const skin = []
  root.traverse((mesh) => {
    if (mesh.userData.staticPanels) skin.push(mesh)
  })
  assert.equal(skin.length, 2)
  assert.equal(skin[0].material, skin[1].material)
  const panels = skin.filter((mesh) => mesh.castShadow)
  for (const mesh of skin) {
    const n = mesh.geometry.attributes.normal
    for (let i = 0; i < n.count; i++) assert.ok(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 0.99)
  }
  // A missing pane should not project a bright rectangle onto the lawn.
  for (const h of [1.6, 2.55, 4.2]) {
    const [x, z] = site(19.2, -23)
    const [u, v] = site(19.2, -21)
    const glass = new Raycaster(new Vector3(x, h, z), new Vector3(u - x, 0, v - z).normalize(), 0, 2)
    assert.ok(glass.intersectObjects(panels).length)
  }
})
