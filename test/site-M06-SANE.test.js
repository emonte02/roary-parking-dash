import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { empowerment } from '../src/sites/M06-SANE/model.js'
import { empowermentFloor, ground, SANE } from '../src/sites/M06-SANE/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth, parkingPose } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const scene = new Group()
const trees = []
empowerment(scene, (...args) => trees.push(args))
batch(scene)
scene.updateMatrixWorld(true)
const walk = walkingMap(scene)
function near(actual, expected, tolerance = 0.015) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
}

function hit(x, y, z, dx, dy, dz) {
  const [a, b] = ground(x, z)
  const [c, d] = ground(x + dx, z + dz)
  return new Raycaster(new Vector3(a, y, b), new Vector3(c - a, dy, d - b).normalize()).intersectObject(
    scene,
    true,
  )[0]
}
const top = (x, z, h = 8) => hit(x, h, z, 0, -1, 0)?.point.y
// Exercise the same floor sampler both before and after shared registration.
// Only undefined delegates to the campus index. A blocked step stays blocked.
function roundTrip(points, endHeight = 0, car) {
  for (const [path, y] of [
    [points, 0],
    [points.toReversed(), endHeight],
  ]) {
    const blocked = trace({ mode: 'walk', points: path, y }, (x, z, previous) => {
      const level = empowermentFloor(x, z, previous)
      return level === undefined ? walk.floor(x, z, previous, car) : level
    })
    assert.equal(blocked, null)
  }
}

test('M06 is a single closed mass beneath a shallow north–south roof east of PG5', () => {
  assert.equal(groundPlans.SANE, SANE)
  assert.equal(SANE.length, 1)
  const ring = SANE[0]
  const area = ring.reduce((sum, [x, z], i) => sum + x * ring.at(i - 1)[1] - z * ring.at(i - 1)[0], 0) / 2
  near(Math.abs(area), 583 * 0.3048 ** 2, 0.25)
  const [x, z] = ground(0, 0)
  near(x, 1489.46, 0.15)
  near(z, 192.28, 0.15)
  assert.ok(ground(0, -7)[0] > ground(0, 7)[0])
  assert.equal(walk.floor(x, z), null)
  for (const u of [-7.68, 0, 7.68]) {
    near(top(0, u), 3.69)
    for (const sign of [-1, 1]) near(top(sign * 1.87, u), 3.53)
  }
  for (const sign of [-1, 1]) {
    assert.equal(top(0, sign * 7.8), undefined)
    assert.equal(walk.floor(...ground(0, sign * 7.9)), null)
    near(hit(1, 1.6, sign * 8.12, 0, 0, -sign).distance, 0.5)
    assert.equal(walk.floor(...ground(-3.5, sign * 7.9)), 0)
  }
})

test('the long elevations have different recessed lights and the south end has one', () => {
  for (const [s, stations] of [
    [-1, [-5.33, -1.98, 5.7]],
    [1, [-5.33, 2.52]],
  ]) {
    const depth = (z, y = 2.1) => hit(s * 2.5, y, z, -s, 0, 0).distance
    for (const z of stations) {
      near(depth(z), 0.788)
      near(depth(z + 0.28), 0.788)
      near(depth(z + 0.42), 0.72)
      near(hit(s * 1.85, 1.52, z, -s, 0, 0).distance, 0.07)
      near(depth(z, 3.13), 0.72)
      assert.equal(walk.floor(...ground(s * 1.88, z)), null)
    }
    let runs = 0,
      inside = false
    for (let i = -150; i <= 150; i++) {
      const pane = depth(i / 20) > 0.76
      if (pane && !inside) runs++
      inside = pane
    }
    assert.equal(runs, s === 1 ? 4 : 3)
  }
  near(hit(0, 2.1, 9, 0, 0, -1).distance, 1.448)
  near(hit(0, 2.1, -9, 0, 0, 1).distance, 1.38)
})

test('both flights rise by five steps and end against solid inset leaves', () => {
  for (const [z, end] of [
    [-0.3, 0.84],
    [4.72, 5.56],
  ]) {
    near(hit(2.6, 2, z, -1, 0, 0).distance, 0.899)
    near(hit(2.6, 2, z + 0.61, -1, 0, 0).distance, 0.82)
    const level = (x, u, y) => empowermentFloor(...ground(x, u), y)
    for (let i = 0; i < 4; i++) {
      const at = end + 0.155 + i * 0.31
      near(top(2.75, at), 0.64 - 0.16 * i)
      near(level(2.75, at, 0.64 - 0.16 * i), 0.64 - 0.16 * i)
    }
    for (const x of [2.56, 2.73, 2.96]) {
      roundTrip([ground(x, end + 1.56), ground(x, z), ground(2.12, z)], 0.8)
    }
    assert.equal(level(2.08, z, 0.8), null)
    assert.equal(level(2.12, z + 0.21, 0.8), null)
    assert.equal(level(2.6, z, 0), null)
    near(level(2.12, z, 0.8), 0.8)
    const [x, v] = ground(2.44, z)
    assert.ok(walk.cameraDistance({ x, z: v, y: 0.8 }, Math.PI / 2, 5.65, 2.55) < 0.5)
  }
})

test('the outer ramp climbs north, turns on a level deck and climbs south between guards', () => {
  for (const offset of [-0.21, 0, 0.21]) {
    const outer = 4.49 + offset,
      inner = 2.74 + offset
    roundTrip(
      [ground(outer, 8), ground(outer, -8.44), ground(inner, -8.44), ground(inner, -0.3), ground(2.14, -0.3)],
      0.8,
    )
    for (const [x, z, y] of [
      [outer, -0.85, 0.038],
      [outer, -4.21, 0.228],
      [outer, -8.44, 0.42],
      [inner, -8.44, 0.42],
      [inner, -4.37, 0.61],
      [inner, -1.1, 0.8],
    ]) {
      near(top(x, z), y)
      near(empowermentFloor(...ground(x, z), y), y)
    }
  }
  for (const x of [1.95, 3.53, 3.72, 5.31]) assert.equal(empowermentFloor(...ground(x, -4.2), 0.42), null)
  near(top(5.29, -4.21), 1.248)
  assert.equal(empowermentFloor(...ground(4.48, -9.1), 0.42), null)
  assert.equal(empowermentFloor(...ground(5.95, -4.21), 0), undefined)
})

test('south paving joins the shared spur and leaves the west path clear between crowns', () => {
  const spur = [
    [1488.4, 205],
    [1488.95, 204.17],
    [1490.15, 203.04],
    [1492, 201.8],
    [1492.04, 200.35],
  ]
  for (const [x, z] of spur) {
    const y = new Raycaster(new Vector3(x, 0.3, z), new Vector3(0, -1, 0)).intersectObject(scene, true)[0]
      ?.point.y
    assert.ok(y >= -0.012 && y < 0.06)
  }
  roundTrip([[1477.2, 211], [1487.65, 211], [1487.65, 207], ...spur, ground(2.72, 4.72)], 0.8)
  const west = [
    [1485.75, 206],
    [1484.2, 202.7],
    [1481.13, 196.7],
    [1481.13, 186.05],
    [1482.05, 184.83],
    [1485.6, 184.83],
  ]
  roundTrip(west)
  assert.equal(trees.length, 2)
  for (const [kind, x, z] of trees) {
    assert.equal(kind, 1)
    assert.equal(onStreet(x, z), false)
    assert.equal(
      trace({ mode: 'walk', points: west }, (a, b) => (Math.hypot(a - x, b - z) > 1.3 ? 0 : null)),
      null,
    )
  }
})

test('a swept parking turn clears the ramp and the opposite row, with a walk back from the south bays', () => {
  const bay = lotSpaces
    .filter((b) => b.open && !b.use && Math.abs(b.x - 1502.5) < 0.25 && b.z < 187)
    .sort((a, b) => b.z - a.z)[0]
  assert.ok(bay && bay.z > 160)
  const parked = lotSpaces.filter((b) => !b.open && Math.hypot(b.x - bay.x, b.z - bay.z) < 13)
  const from = { x: 1497.82, z: bay.z - 1.58, y: 0, angle: 0 }
  for (let i = 0; i <= 60; i++) {
    const { x, z, angle } = parkingPose(from, { ...bay, y: 0 }, bay.angle, i / 60)
    const s = Math.sin(angle),
      c = Math.cos(angle)
    assert.equal(floorAt(x, z, 0), 0)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const side of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2]) {
        const u = x + c * side + s * end,
          v = z - s * side + c * end
        assert.ok(u > 1495 && onStreet(u, v))
        for (const b of parked) {
          const dx = u - b.x,
            dz = v - b.z
          const cos = Math.cos(b.angle),
            sin = Math.sin(b.angle)
          assert.ok(
            Math.abs(dx * cos - dz * sin) >= carWidth / 2 || Math.abs(dx * sin + dz * cos) >= carLength / 2,
          )
        }
      }
  }
  const car = nearby(1497.54, 202.9, true, 0.5)
  assert.ok(car)
  const exit = walk.exit(car)
  assert.ok(exit)
  roundTrip(
    [
      [exit.x, exit.z],
      [exit.x, 199.4],
      [1495.4, 198.4],
      [1494.3, 199.83],
      [1492.07, 199.87],
      ground(2.72, 4.72),
    ],
    0.8,
    car,
  )
})

test('portrait approaches frame both leaves and distant driving keeps the roof in one draw', () => {
  const camera = new PerspectiveCamera(60, 390 / 844, 0.18, 420)
  for (const [from, to, z, fov] of [
    [[1496.6, 1.7, 192.7], [1491.2, 1.81, 192], -0.3, 60],
    [[1494.8, 1.68, 201.4], [1491.5, 1.64, 197], 4.72, 55],
  ]) {
    camera.fov = fov
    camera.updateProjectionMatrix()
    camera.position.set(...from)
    camera.lookAt(...to)
    camera.updateMatrixWorld()
    for (const u of [z - 0.5, z + 0.5])
      for (const y of [0.8, 2.91]) {
        const [x, v] = ground(1.7, u)
        const q = new Vector3(x, y, v).project(camera)
        assert.ok(Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && Math.abs(q.z) < 1)
      }
  }
  const lod = scene.children.find((o) => o.isLOD)
  for (const [distance, level] of [
    [15, 0],
    [60, 1],
    [53, 1],
    [46, 0],
  ]) {
    camera.position.set(1489.46 + distance, 1.7, 192.28)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), level)
    assert.equal(lod.levels.filter((l) => l.object.visible).length, 1)
    const layer = lod.levels[level].object
    assert.equal(layer.children.length, 1)
    const body = layer.children[0]
    assert.ok(body.geometry.index.count / 3 <= (level ? 180 : 1450))
    assert.ok(body.castShadow && body.receiveShadow)
    body.geometry.computeBoundingBox()
    near(body.geometry.boundingBox.max.y, 3.69)
    // Survey rays normally ignore the coarse layer. Probe its actual
    // triangles to catch an open return or a lost rail during the swap.
    for (const [u, y, v, du, dv, distance] of [
      [2.6, 0.28, -10, 0, 1, 0.72],
      [6, 1.22, -4.21, -1, 0, 0.7],
    ]) {
      const [x, z] = ground(u, v)
      const [a, b] = ground(u + du, v + dv)
      const ray = new Raycaster(new Vector3(x, y, z), new Vector3(a - x, 0, b - z).normalize())
      const hits = []
      Mesh.prototype.raycast.call(body, ray, hits)
      near(Math.min(...hits.map((h) => h.distance)), distance, 0.04)
    }
  }
})
