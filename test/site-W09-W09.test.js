import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, lotSpaces, nearby, route } from '../src/route.js'
import { painting } from '../src/sites/W09-W09/model.js'
import { W9, view } from '../src/sites/W09-W09/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const studio = new Group()
painting(studio, () => assert.fail('The open grass and both landing strips stay clear'), [], new Set())
batch(studio)
studio.updateMatrixWorld(true)
const walk = walkingMap(studio)
function ray(from, dir) {
  return (
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize()).intersectObject(studio, true)[0]
      ?.distance ?? Infinity
  )
}
const top = (x, z, y = 9) => y - ray([x, y, z], [0, -1, 0])
const close = (a, b, tolerance = 0.025) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)

test('W9 · the two pitches meet above the studio and stop before the east shed', () => {
  assert.equal(groundPlans.W9, W9)
  assert.equal(W9.length, 1)
  const [ring] = W9
  let area = 0
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring[(i + 1) % ring.length]
    area += x * v - u * z
    assert.equal(onStreet(x, z), false)
  }
  // Allow for the five door reveals in the closed ground ring.
  close(Math.abs(area) / 2, 5311 * 0.3048 ** 2, 1.3)
  for (const [x, z] of [
    [292.24, 514],
    [292.61, 537],
  ]) {
    close(top(x, z), 6.43)
    for (const s of [-1, 1]) {
      close(top(x + s * 5.6, z), 5.82)
      close(top(x + s * 9.45, z), 3.985, 0.05)
    }
  }
  for (const z of [525.1, 529, 534.35]) {
    close(top(302.25, z), 3.37, 0.06)
    close(top(304.82, z), 2.52, 0.06)
    assert.equal(walk.floor(304.82, z), null)
    assert.equal(walk.floor(305.55, z), 0)
  }
  for (const z of [523.9, 535.5]) {
    assert.equal(top(304, z), -Infinity)
    assert.equal(walk.floor(304, z), 0)
  }
  close(ray([295, 1.4, 510], [0, 0, 1]), 3.455)
  close(ray([284.5, 1.4, 542], [0, 0, -1]), 3.6)
  close(ray([280, 1.4, 525], [1, 0, 0]), 3.1)
  close(ray([306, 1.4, 520], [-1, 0, 0]), 4.34)
  assert.equal(walk.floor(292, 525), null)
  const [skin] = studio.getObjectsByProperty('isMesh', true).filter((o) => o.userData.staticPanels)
  assert.ok(skin.geometry.index.count / 3 <= 80)
  assert.ok(skin.material.map.image.data.byteLength <= 256)
})

test('W9 · four recessed west leaves, a pair by the fence and one north service door', () => {
  for (const [x, z, dx, dz, width] of [
    [283.22, 532.6, 1, 0, 0.94],
    [283.26, 534.78, 1, 0, 1.82],
    [283.29, 537.03, 1, 0, 0.94],
    [301.58, 515, -1, 0, 1.82],
    [291.41, 513.51, 0, 1, 0.94],
  ]) {
    const door = (across, y = 1.5) => ray([x - dx + dz * across, y, z - dz - dx * across], [dx, 0, dz])
    for (const s of [-1, 1]) {
      close(door((s * width) / 4), 1.13)
      close(door(s * (width / 2 - 0.035)), 1.14, 0.028)
      close(door(s * (width / 2 + 0.13)), 1)
    }
    close(door(0, 2.4), 1)
    assert.equal(walk.floor(x - dx * 0.45, z - dz * 0.45), 0)
    assert.equal(walk.floor(x - dx * 0.22, z - dz * 0.22), null)
    close(top(x - 0.5 * dx, z - 0.5 * dz, 1), 0.051)
  }
  for (const [x, z] of [
    [282.5, 534],
    [302.4, 515.4],
  ]) {
    close(top(x, z, 1), 0.051)
    assert.ok(top(x, z) > 2.6 && top(x, z) < 2.88)
    assert.equal(walk.floor(x, z), 0)
  }
  assert.ok(top(291.45, 512.7) < 0.08)
  const eye = { x: 282.5, z: 534.75, y: 0 }
  assert.ok(walk.cameraDistance(eye, -Math.PI / 2, 5.65, 2.55) < 1)
  assert.equal(walk.cameraDistance(eye, Math.PI / 2, 5.65, 2.55), 5.65)
})

function walkBoth(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('W9 · doors and equipment leave both through walks and the lot edge clear', () => {
  for (const x of [291.5, 293.8])
    for (const z of [539.1, 540.55]) {
      close(top(x, z), 1.51)
      assert.equal(walk.floor(x, z), null)
      assert.ok(top(x, 541.75) < 0.1)
    }
  for (const d of [-0.34, 0, 0.34]) {
    walkBoth([
      [278.2 + d, 540],
      [278.2 + d, 535.7],
      [279 + d, 535],
      [282.5, 534 + d],
      [282.7, 534.8 + d],
    ])
    walkBoth([
      [308.1 + d, 554.7],
      [307.3 + d, 532],
      [307 + d, 517],
      [304, 515.4 + d],
      [302.4, 515.4 + d],
      [302.1, 515 + d],
    ])
  }
  walkBoth([
    [282.65, 532.6],
    [282.65, 534.8],
    [282.65, 537.03],
  ])
  walkBoth([
    [278.3, 535.7],
    [280, 530.8],
    [280, 497.8],
    [303.7, 497.6],
    [306.1, 509.8],
    [307, 517],
  ])
  walkBoth([
    [303.7, 497.6],
    [303.7, 503],
    [291.45, 510.9],
    [291.45, 512.8],
  ])
  walkBoth([
    [282.5, 540],
    [285, 541.95],
    [299.9, 541.95],
    [306, 541.95],
    [307.3, 532],
  ])
})

// Sweep a northbound turn from the street, east along the aisle and
// north again into the open bay. Check mirror and bumper clearance.
const bay = nearby(281.49, 543.87, true, 1.5)
function approach() {
  assert.ok(bay?.open)
  const points = [
    [211, 564.65],
    [217, 564.65],
  ]
  function turn(x, z, fromEast) {
    const r = 4.2
    for (let i = 0; i <= 12; i++) {
      const t = (i * Math.PI) / 24
      const a = r * Math.sin(t),
        b = r * (1 - Math.cos(t))
      points.push([x + (fromEast ? a : b), z - (fromEast ? b : a)])
    }
  }
  turn(220.45, 564.65, true)
  turn(224.65, 552.85, false)
  points.push([239, 548.65], [263, 548.65], [273, 548.65])
  turn(bay.x - 4.2, 548.65, true)
  points.push([bay.x, bay.z])
  return route(points)
}

// Rectangles separate on at least one longitudinal or lateral axis.
function clearance(a, b) {
  const reach = (car, axis) =>
    (carLength * Math.abs(Math.cos(car.angle - axis)) + carWidth * Math.abs(Math.sin(car.angle - axis))) / 2
  return Math.max(
    ...[a.angle, a.angle + Math.PI / 2, b.angle, b.angle + Math.PI / 2].map(
      (axis) =>
        Math.abs((a.x - b.x) * Math.sin(axis) + (a.z - b.z) * Math.cos(axis)) -
        reach(a, axis) -
        reach(b, axis),
    ),
  )
}

test('W9 · swept Lot 10 turn, park and walk back along the western spur', () => {
  const path = approach()
  const parked = lotSpaces.filter((b) => !b.open && b.x > 205 && b.x < 302 && b.z > 538 && b.z < 571)
  for (let i = 0; i <= Math.ceil(path.length / 0.1); i++) {
    const car = path.sample(i * 0.1)
    const { x, z, angle } = car
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const b of parked) if (Math.hypot(x - b.x, z - b.z) < 6) assert.ok(clearance(car, b) > 0.1)
    for (const u of [-carWidth / 2, 0, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2]) {
        const a = x + u * Math.cos(angle) + v * Math.sin(angle)
        const c = z - u * Math.sin(angle) + v * Math.cos(angle)
        assert.ok(drivable(a, c), 'Curb at ' + [a, c])
        if (c < 545) assert.ok(top(a, c) < 0.1)
      }
  }
  const exit = walk.exit(bay)
  assert.ok(exit)
  walkBoth(
    [
      [exit.x, exit.z],
      [283.45, 540],
      [278.2, 540],
      [278.2, 535.7],
      [282.5, 534],
      [282.68, 534.78],
    ],
    bay,
  )
})

test('W9 · named reveal and both moving driving cameras keep the west approach visible', () => {
  const [, title, ...grid] = namedPlaces.find(([code]) => code === 'W9')
  assert.equal(coreViews.W9, view)
  const pin = point(grid)
  const car = landingAt(...pin, title)
  assert.equal(car.view, view)
  assert.ok(drivable(car.x, car.z))
  assert.equal(landingAt(...pin).view, undefined)
  const p = walk.landing(...pin, car, title)
  close(p.x, 277.85)
  close(p.z, 540.1)
  walkBoth(
    [
      [p.x, p.z],
      [278.2, 535.7],
      [282.5, 534],
      [282.7, 534.78],
    ],
    car,
  )

  const path = approach()
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    const aim = new Vector3(...view.slice(3))
    for (const t of [1.18, 1.9, 2.8]) {
      camera.position.set(view[0] - t * 2, view[1] + t, view[2])
      camera.lookAt(aim)
      camera.fov = 52 + Math.max(0, (1.1 - aspect) * 65)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      for (const z of [533.95, 535.58]) {
        const target = new Vector3(283.38, 1.51, z)
        const dir = target.clone().sub(camera.position)
        assert.ok(ray(camera.position.toArray(), dir.toArray()) > dir.length() - 0.06)
        const screen = target.project(camera)
        assert.ok(Math.abs(screen.x) < 0.93 && Math.abs(screen.y) < 0.93 && screen.z < 1)
      }
    }
    camera.fov = 52
    camera.updateProjectionMatrix()
    for (const speed of [6, 18]) {
      let yaw = path.sample(0).angle
      for (let d = 0; d < path.length; d += speed / 60) {
        const { x, z, angle } = path.sample(d)
        yaw += Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw)) * (1 - Math.exp(-9 / 60))
        for (const v of [0, 1]) {
          const zoom = aspect < 0.78 ? 1.62 - v * 0.39 : 1.08
          const back = (13 - 3.4 * v) * zoom
          const h = (11.55 - 8.02 * v) * zoom
          const dir = [-Math.sin(yaw) * back, h - 1, -Math.cos(yaw) * back]
          assert.ok(ray([x, 1, z], dir) > Math.hypot(...dir), 'Hidden at ' + [x, z])
          const ahead = (6.5 + 1.5 * v) * zoom
          camera.position.set(x + dir[0], h, z + dir[2])
          camera.lookAt(x + Math.sin(yaw) * ahead, 0.35 + 0.39 * v, z + Math.cos(yaw) * ahead)
          camera.updateMatrixWorld()
          for (const a of [-carWidth / 2, carWidth / 2])
            for (const b of [-carLength / 2, carLength / 2]) {
              const corner = new Vector3(
                x + Math.sin(angle) * b + Math.cos(angle) * a,
                1,
                z + Math.cos(angle) * b - Math.sin(angle) * a,
              ).project(camera)
              assert.ok(Math.abs(corner.x) < 0.96 && Math.abs(corner.y) < 0.96 && corner.z < 1)
            }
        }
      }
    }
  }
})
