import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby, route } from '../src/route.js'
import { drawingStudios } from '../src/sites/W10-W10/model.js'
import { at, W10, view, yaw } from '../src/sites/W10-W10/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group(),
  plants = []
drawingStudios(root, (...args) => plants.push(args))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
function near(value, target, tolerance = 0.04) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)
}

function hit(a, b) {
  const start = new Vector3(...a)
  const direction = new Vector3(...b).sub(start)
  const distance = direction.length()
  return new Raycaster(start, direction.normalize(), 0, distance).intersectObject(root, true)[0]
}

function top([x, z], y = 10) {
  return hit([x, y, z], [x, -0.2, z])?.point.y
}
function along(u, y, v) {
  const [x, z] = at(u, v)
  return [x, y, z]
}
function both(...path) {
  for (const points of [path, path.toReversed()]) {
    const floor = (x, z, y) =>
      plants.some(([, a, b]) => Math.hypot(x - a, z - b) < 0.6) ? null : walk.floor(x, z, y)
    assert.equal(trace({ mode: 'walk', points }, floor), null, 'walk ' + points)
  }
}

test('W10 has one low pitched hall, three west pads and a clear west approach', () => {
  assert.equal(groundPlans.W10, W10)
  assert.equal(W10.length, 1)
  near(top([165.59, 486.8]), 4.9)
  near(top([167.49, 544.8]), 4.9)
  for (const x of [162.04, 170.99]) near(top([x, 515]), 4.03)
  near(hit([165.4, 1.6, 477], [165.4, 1.6, 482]).distance, 3.86)
  near(hit([167.63, 1.6, 553], [167.63, 1.6, 548]).distance, 3.98)
  near(hit([157, 1.7, 520], [164, 1.7, 520]).distance, 5.03)
  assert.equal(walk.floor(166, 515), null)
  for (const v of [25.8, 33.1, 58.5]) {
    near(top(at(-5.44, v)), 1.47)
    assert.equal(walk.floor(...at(-5.44, v)), null)
  }
  assert.ok(plants.some(([kind, x, z]) => kind === 0 && Math.hypot(x - 159.3, z - 481.7) < 0.4))
  both([157, 506], [154.4, 521], [152.9, 539], [152.7, 550], [154.4, 553.7], [157.2, 555.6], [176.5, 555.6])
})

test('Six recessed thresholds stop at the doors and the solid returns on either side', () => {
  for (const v of [17, 21.25, 32.75, 37, 51.25, 67]) {
    const halfWidth = v === 21.25 ? 0.98 : 0.52
    for (const sign of [-1, 1]) {
      for (const [offset, depth] of [
        [halfWidth - 0.16, 2.02],
        [halfWidth + 0.12, 1.85],
      ]) {
        const station = v + sign * offset
        near(hit(along(6.5, 1.5, station), along(4, 1.5, station)).distance, depth)
        assert.equal(walk.floor(...at(4.75, station)), null)
      }
      both(at(7.05, v + sign * 0.3), at(5.23, v + sign * 0.3))
    }
    near(hit(along(6.5, 2.38, v), along(4, 2.38, v)).distance, 1.85)
    // The handles project into the recess. Keep shoulder room in front of them.
    assert.equal(walk.floor(...at(5, v)), 0)
    assert.equal(walk.floor(...at(5, v + halfWidth + 0.1)), null)
    near(top(at(5.23, v), 1), 0.035)
  }
})

test('Lot 29 shade spans twelve open bays with solid posts and pavement at both joins', () => {
  near(top(at(6.5, 15.42)), 0.035)
  near(top(at(6.5, 15.65)), 3.28)
  near(top(at(6.5, 68.1)), 3.28)
  for (let i = 0; i <= 12; i++) {
    const v = 15.75 + 4.26 * i
    assert.equal(walk.floor(...at(8.32, v)), null)
    near(hit(along(9, 1.4, v), along(6, 1.4, v)).distance, 0.63)
    if (i < 12) {
      const mid = v + 2.13
      both(at(6, mid), at(8.85, mid))
      assert.equal(hit(along(9, 2.1, mid), along(5, 2.1, mid)), undefined)
      near(top(at(8.15, mid)), 2.98)
    }
  }
  for (const p of [
    [173.8, 484],
    [171.5, 491],
    [175.8, 501.13],
    [174.6, 531],
    [175.4, 548.65],
  ])
    near(top(p, 0.9), 0.035)
  both(
    [175.6, 484],
    [172.4, 484.2],
    [171.36, 487.1],
    [171.5, 493.95],
    at(7.08, 16),
    at(7.08, 66),
    [176.2, 549.6],
    [176.6, 555.55],
    [187, 555.55],
    [195, 555.55],
  )
  // Both chase settings must pull in before the rafters or fascia.
  for (const angle of [yaw, yaw + Math.PI, yaw - Math.PI / 2])
    for (const [distance, height] of [
      [8, 5.6],
      [5.65, 2.55],
    ])
      for (let v = 16; v < 68; v += 0.75) {
        const [x, z] = at(7.08, v)
        const d = walk.cameraDistance({ x, z, y: 0 }, angle, distance, height)
        if (d <= 2.15) continue
        const eye = [x - d * Math.sin(angle), 1.3 + ((height - 1.3) * d) / distance, z - d * Math.cos(angle)]
        assert.equal(hit(eye, [x, 1.3, z]), undefined)
      }
})

test('Graduate Studios arrival keeps the entry and blue valance in frame on phone and landscape', () => {
  const [, name, u, v] = labels.find(([code]) => code === 'W10')
  const pin = point([u, v]),
    car = landingAt(...pin, name),
    start = walk.landing(...pin, car, name)
  assert.equal(coreViews.W10, view)
  assert.equal(car.view, view)
  near(start.x, view[0])
  near(start.z, view[2])
  assert.ok(walk.exit(car))
  both(
    [start.x, start.z],
    [186.2, 523.6],
    [182, 521.8],
    [178, 520.76],
    at(7.08, 40),
    at(7.08, 37),
    at(5.23, 37),
  )
  for (const aspect of [390 / 844, 844 / 390]) {
    for (const remaining of [0, 1.18, 2.8]) {
      const fov = 52 + (remaining ? Math.max(0, (1.1 - aspect) * 65) : 0)
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      camera.position.set(view[0] - 2 * remaining, view[1] + remaining, view[2])
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const target of [along(4.52, 1.45, 37), along(8.46, 2.7, 37)]) {
        assert.equal(hit(camera.position.toArray(), target)?.distance, undefined)
        const q = new Vector3(...target).project(camera)
        assert.ok(Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) < 1)
      }
    }
    for (const chase of [0, 0.5, 1]) {
      const zoom = aspect < 0.78 ? 1.62 - chase * 0.39 : 1.08
      const d = (13 - 3.4 * chase) * zoom
      const road = new Vector3(
        car.x - d * Math.sin(car.angle),
        (11.55 - 8.02 * chase) * zoom,
        car.z - d * Math.cos(car.angle),
      )
      assert.equal(hit(road.toArray(), [car.x, 1, car.z]), undefined)
      for (let i = 0; i <= 32; i++) {
        const t = i / 32,
          mix = t * t * (3 - 2 * t)
        const eye = road.clone().lerp(new Vector3(view[0] - 2.36 * t, view[1] + 1.18 * t, view[2]), mix)
        eye.y += revealLift(view, mix)
        assert.ok(eye.y > (top([eye.x, eye.z], 64) ?? 0) + 0.2)
      }
    }
  }
})

test('South road turn, Lot 29 aisle and parking leave space for the whole car in both directions', () => {
  function sweep(points) {
    for (const path of [route(points), route(points.toReversed())]) {
      for (let d = 0; d <= path.length; d += 0.15) {
        const { x, z, angle } = path.sample(d)
        assert.equal(nearby(x, z, false, 2.25), null)
        const s = Math.sin(angle),
          c = Math.cos(angle)
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          for (const v of [-carLength / 2, 0, carLength / 2])
            assert.ok(drivable(x + u * c + v * s, z - u * s + v * c), 'curb at ' + [x, z])
      }
    }
  }
  sweep([
    [211, 565.1],
    [192, 565.1],
    [189, 564.4],
    [187.3, 562.6],
    [186.8, 559.8],
    [186.8, 550],
    [186.4, 542],
    [186.2, 525],
    [186.2, 496],
  ])
  const bay = nearby(180.16, 520.64, true, 1)
  assert.ok(bay)
  sweep([
    [186.65, 541],
    [186.65, 529],
    [186, 525],
    [184.9, 522.5],
    [183.35, 521.15],
    [181.6, 520.65],
    [bay.x, bay.z],
  ])
  const car = { ...bay, angle: -Math.PI / 2 }
  const exit = walk.exit(car)
  assert.ok(exit)
  assert.equal(
    trace(
      { mode: 'walk', points: [[exit.x, exit.z], [177.5, 522.5], [176.8, 520.7], at(7.08, 40)] },
      (x, z, y) => walk.floor(x, z, y, car),
    ),
    null,
  )
})
