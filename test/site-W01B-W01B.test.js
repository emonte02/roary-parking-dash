import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { artCanopy } from '../src/sites/W01B-W01B/model.js'
import { W01B } from '../src/sites/W01B-W01B/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
artCanopy(root, () => assert.fail('Keep planting out of the open workshop'))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
const ray = (x, y, z, dx, dy, dz) =>
  new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz)).intersectObject(root, true)[0]
const top = (x, z, y = 8) => ray(x, y, z, 0, -1, 0)?.point.y
const near = (a, b, tolerance = 0.01) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)

function cross(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('West 1B is a detached shade with a north-south roof and no independent pin', () => {
  assert.equal(groundPlans.W01B, W01B)
  assert.deepEqual(W01B, [])
  assert.equal(coreViews.W01B, undefined)
  assert.ok(!namedPlaces.some(([key]) => key === 'W01B'))
  const meshes = root.children.filter((o) => o.isMesh)
  assert.equal(meshes.length, 1)
  assert.ok(meshes[0].isInstancedMesh && meshes[0].count <= 28)

  for (const x of [365.52, 368.4, 371.28]) {
    for (const z of [979.79, 984.87, 989.96]) near(top(x, z), 4.35)
    for (const z of [979.6, 990.14]) assert.ok((top(x, z) ?? 0) < 0.1)
  }
  // The small turn of the eave matters at the northwest and southeast corners.
  near(top(365.39, 980.1), 4.35)
  near(top(365.39, 989.6), 0.06)
  near(top(371.41, 980.1), 0.06)
  near(top(371.41, 989.6), 4.35)
  for (const [x, z] of [
    [365.12, 983.65],
    [368.4, 978.3],
    [368.4, 979.4],
    [368.4, 984.9],
  ]) {
    near(top(x, z, 1), 0.06)
    assert.equal(walk.floor(x, z), 0)
  }
})

test('ten indexed posts stop shoulders and the camera while both ends and all four bays stay open', () => {
  for (const z of [979.99, 982.43, 984.87, 987.31, 989.75]) {
    const east = ray(368.4, 1.7, z, 1, 0, 0)
    const west = ray(368.4, 1.7, z, -1, 0, 0)
    near(east.distance + west.distance, 5.35)
    near(ray(368.4, 1.7, z, 0, 1, 0).point.y, 3.74)
    for (const { point } of [east, west]) assert.equal(walk.floor(point.x, point.z), null)
    for (const side of [-1, 1])
      assert.ok(walk.cameraDistance({ x: 368.4, y: 0, z }, (side * Math.PI) / 2, 5.65, 2.55) < 2.6)
  }
  for (const z of [981.21, 983.65, 986.09, 988.53]) {
    near(ray(368.4, 1.7, z, 0, 1, 0).point.y, 3.95)
    near(ray(369, 1.7, z, 0, 1, 0).point.y, 4.12)
    for (const offset of [-0.6, 0, 0.6])
      cross([
        [362, z + offset],
        [372.1, z + offset],
      ])
  }
  for (const x of [366.4, 368.4, 370.4]) {
    cross([
      [x, 977],
      [x, 991],
      [364.1, 992.2],
      [364.1, 994],
    ])
    const player = { x, y: 0, z: 984.9 }
    for (const angle of [0, Math.PI]) {
      assert.equal(walk.cameraDistance(player, angle, 5.65, 2.55), 5.65)
      const high = walk.cameraDistance(player, angle, 8, 5.6)
      assert.ok(high > 2.65 && high < 5, 'Keep the chase camera below the canopy and the runner in view')
    }
  }
})

test('north approach frames the opening and roof in both phone orientations', () => {
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(58, aspect, 0.18, 420)
    camera.position.set(367.8, 1.7, 965)
    camera.lookAt(368.4, 2.15, 984.9)
    camera.updateMatrixWorld()
    for (const x of [365.35, 371.4])
      for (const y of [0.06, 4.35]) {
        const p = new Vector3(x, y, 979.7).project(camera)
        assert.ok(Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.96 && Math.abs(p.z) < 1)
      }
  }
})

test('north parking turn, walk to the yard and both streets south of the shade remain clear', () => {
  const turn = [
    [374, 939.15],
    [374, 932],
    [373.8, 930.7],
    [373.2, 929.55],
    [372.1, 928.8],
    [370.9, 928.65],
    [368.64, 928.72],
  ]
  for (const path of [
    turn,
    [
      [363.5, 994],
      [373, 994],
    ],
    [
      [339, 1014.8],
      [368, 1014.3],
      [395, 1013.8],
    ],
  ]) {
    const drive = route(path)
    for (let d = 0; d < drive.length; d += 0.15) {
      const { x, z, angle } = drive.sample(d)
      assert.equal(nearby(x, z, false, 2.25), null)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c))
    }
  }
  const car = nearby(...turn.at(-1), true, 0.25)
  assert.ok(car)
  const exit = walk.exit(car)
  assert.ok(exit)
  cross(
    [
      [exit.x, exit.z],
      [368.8, 942],
      [369.7, 959],
      [369.8, 965],
      [363, 969],
      [363, 981.2],
      [368.4, 981.2],
    ],
    car,
  )
})
