import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { clearForProp, lotSpaces, nearby, route } from '../src/route.js'
import { westFive } from '../src/sites/W05-W05/model.js'
import { W05 } from '../src/sites/W05-W05/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { arenaDrives } from './arena-drives.js'
import { drive } from './drive.js'

const root = new Group()
const trees = []
westFive(root, (...p) => trees.push(p))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
const bay = nearby(369.3, 679.28, true, 0.25)
const near = (actual, expected, tolerance = 0.02) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
function hit(origin, direction) {
  return new Raycaster(new Vector3(...origin), new Vector3(...direction)).intersectObject(root, true)[0]
    ?.point
}
const top = (x, z, y = 6) => hit([x, y, z], [0, -1, 0])?.y
const east = (z, y) => hit([365, y, z], [-1, 0, 0])?.x

test('W05 · one solid below the county gable, clear of West 6 and the yard', () => {
  assert.equal(groundPlans.W05, W05)
  assert.equal(W05.length, 1)
  assert.equal(coreViews.W05, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W05'))
  assert.equal(root.children.length, 1)
  const [{ geometry, material }] = root.children
  assert.equal(material.map, null)
  assert.ok(geometry.index.count / 3 <= 116)
  const west = hit([350, 1, 689], [1, 0, 0]).x
  const north = hit([356, 1, 685], [0, 0, 1]).z
  const south = hit([356, 1, 693], [0, 0, -1]).z
  near(west, 352.37)
  near(north, 686.5)
  near(south, 691.34)
  near((east(690, 0.6) - west) * (south - north), 400 * 0.3048 ** 2, 0.1)
  for (const x of [352.28, 356.2, 360.12]) {
    near(top(x, 688.92), 3.86)
    for (const z of [686.36, 691.48]) near(top(x, z), 2.935)
    for (const z of [686, 691.8]) assert.equal(top(x, z), undefined)
  }
  for (const p of [
    [356, 689],
    [352.1, 689],
    [356, 686.2],
    [356, 691.6],
  ]) {
    assert.equal(walk.floor(...p), null)
    assert.ok(!onStreet(...p))
  }
  const tap = walk.landing(356.2, 688.92)
  assert.ok(tap && Math.hypot(tap.x - 356.2, tap.z - 688.92) < 8)
  assert.equal(walk.floor(tap.x, tap.z), 0)
})

test('W05 · recessed closed leaf between two higher sills and a short offset pad', () => {
  for (const z of [688.32, 688.9, 689.48]) {
    near(east(z, 1.45), 359.905)
    near(east(z, 2.25), 360.035)
    near(top(360.03, z, 0.5), 0.075, 0.005)
    assert.equal(walk.floor(360.28, z), null)
    assert.equal(walk.floor(360.46, z), 0)
  }
  assert.equal(walk.floor(360.33, 688.9), 0)
  for (const z of [687.55, 690.26]) {
    near(east(z, 1.46), 359.905)
    near(east(z, 0.9), 360.035)
    near(east(z, 0.99), 360.085)
    assert.equal(walk.floor(360.4, z), null)
  }
  for (const z of [688.15, 689.67]) near(east(z, 1.46), 360.035)
  for (const z of [687.24, 688.92, 691.16]) {
    near(top(362.1, z, 1), 0.045, 0.002)
    assert.equal(top(362.2, z, 1), undefined)
  }
  for (const z of [687.1, 691.27]) assert.equal(top(361, z, 1), undefined)
})

function both(points, car) {
  const floor = (x, z, y) => {
    if (trees.some(([, u, v]) => Math.hypot(x - u, z - v) < 0.72)) return null
    return walk.floor(x, z, y, car)
  }
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, floor)
    assert.equal(blocked, null, 'Obstruction at ' + blocked)
  }
}

test('W05 · Lot 31 exit, north return and shaded south passage work in both directions', () => {
  assert.ok(bay?.open && !bay.use)
  const exit = walk.exit(bay)
  assert.ok(exit)
  assert.equal(trees.length, 1)
  const [[kind, x, z]] = trees
  assert.equal(kind, 1)
  assert.ok(z > 692.9 && z < 693.3 && clearForProp(x, z, 0))
  both(
    [
      [exit.x, exit.z],
      [365.23, 681.4],
      [364.6, 686.4],
      [362.22, 688.9],
      [360.46, 688.9],
    ],
    bay,
  )
  for (const d of [-0.25, 0, 0.25]) {
    both([
      [373, 667.755 + d],
      [365.14, 667.755 + d],
      [365.14 + d, 682.5],
      [363.3, 687.8 + d],
      [362.1, 688.92 + d],
      [360.46, 688.92 + d],
    ])
    both([
      [350.6, 686],
      [350.6, 692.13 + d],
      [361.5, 692.13 + d],
      [361.5, 688.9 + d],
      [360.46, 688.9 + d],
    ])
  }
  both([
    [342.5, 686],
    [358.8, 686],
    [362.3, 686],
    [362.3, 688.9],
    [360.46, 688.9],
  ])
})

// The inside front corner can touch the next car even if the game's
// centre probe clears. Project both rectangles onto all four axes.
function separated(a, b) {
  for (const axis of [a.angle, b.angle, a.angle + Math.PI / 2, b.angle + Math.PI / 2]) {
    const extent = ({ angle }) =>
      (carLength * Math.abs(Math.cos(angle - axis)) + carWidth * Math.abs(Math.sin(angle - axis))) / 2
    const distance = Math.abs((a.x - b.x) * Math.sin(axis) + (a.z - b.z) * Math.cos(axis))
    if (distance > extent(a) + extent(b) + 0.1) return true
  }
  return false
}

test('W05 · full-car sweep through the south turn, parking and CSC yard', () => {
  const turn = [[374.6, 667]]
  for (let i = 0; i <= 8; i++) {
    const t = (i * Math.PI) / 16
    turn.push([370.4 + 4.2 * Math.cos(t), 675.08 + 4.2 * Math.sin(t)])
  }
  turn.push([bay.x, bay.z])
  const parked = lotSpaces.filter((b) => !b.open && Math.hypot(b.x - 370, b.z - 682) < 36)
  for (const points of [
    turn,
    arenaDrives['lot-thirty-one'].slice(-6),
    [
      [344, 697],
      [365, 697],
      [375, 697],
      [384, 697],
    ],
  ]) {
    const path = route(points)
    for (let i = 0; i <= Math.ceil(path.length * 10); i++) {
      const car = path.sample(i / 10)
      const { x, z, angle } = car
      assert.equal(drive(x, z, 0, angle), 0, 'Curb at ' + [x, z])
      for (const other of parked)
        if (Math.hypot(other.x - x, other.z - z) < 6) assert.ok(separated(car, other), 'Car at ' + [x, z])
    }
  }
})

test('W05 · both walking cameras frame the door and pull in against a solid wall', () => {
  const p = { x: 360.46, y: 0, z: 688.9 }
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    for (const [back, eye] of [
      [5.65, 2.55],
      [8, 5.6],
    ]) {
      assert.equal(walk.cameraDistance(p, -Math.PI / 2, back, eye), back)
      assert.ok(walk.cameraDistance(p, Math.PI / 2, back, eye) < 0.5)
      camera.position.set(p.x + back, eye, p.z)
      camera.lookAt(p.x - back * 0.3, 1.35, p.z)
      camera.updateMatrixWorld()
      const sight = new Vector3(359.9, 1.4, 688.9).sub(camera.position).normalize()
      near(new Raycaster(camera.position, sight).intersectObject(root, true)[0].point.x, 359.905)
      for (const z of [688.27, 689.54])
        for (const y of [0.085, 2.18]) {
          const target = new Vector3(359.91, y, z)
          const ndc = target.project(camera)
          assert.ok(Math.abs(ndc.x) < 0.95 && Math.abs(ndc.y) < 0.95 && ndc.z < 1)
        }
    }
  }
})

test('W05 · high and chase views of the moving car clear the east apron and gable', () => {
  const path = route(arenaDrives['lot-thirty-one'].slice(-5))
  // Free Drive at 24 m/s, including the camera transition on the bend.
  for (let d = 0; d <= path.length; d += 24 / 60) {
    const { x, z, angle } = path.sample(d)
    for (const portrait of [true, false])
      for (const view of [0, 0.5, 1]) {
        const zoom = portrait ? 1.62 - view * 0.39 : 1.08
        const back = (13 - 3.4 * view) * zoom
        const eye = new Vector3(
          x - back * Math.sin(angle),
          (11.55 - 8.02 * view) * zoom,
          z - back * Math.cos(angle),
        )
        const toCar = new Vector3(x, 1.2, z).sub(eye)
        const ray = new Raycaster(eye, toCar.clone().normalize(), 0, toCar.length())
        assert.equal(ray.intersectObject(root, true).length, 0)
      }
  }
})
