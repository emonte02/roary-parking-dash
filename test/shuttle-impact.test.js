import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { advance, contactDepth, launch, shuttleImpacts } from '../src/shuttle-impact.js'
import { cartFloor, driveCart, shift } from '../src/shuttle.js'
import { lotSpaces } from '../src/route.js'
import { walkingMap } from '../src/walking.js'

function moving(speed = 40) {
  const s = shift()
  s.speed = speed
  s.point.angle = 0
  return s
}
function hit(s, lateral, cone = false) {
  const pos = { x: s.point.x + lateral, z: s.point.z + 3, angle: 0 }
  return launch(s, pos, contactDepth(s.point, pos, cone), cone)
}
test('square hits preserve 85% of speed and a glancing hit transfers less momentum', () => {
  const direct = moving(),
    glance = moving()
  const a = hit(direct, 0),
    b = hit(glance, -1.8)
  assert.equal(direct.speed, 34)
  assert.ok(glance.speed > 38 && glance.speed < 40)
  for (let i = 0; i < 15; i++) {
    advance(a, 1 / 60)
    advance(b, 1 / 60)
  }
  assert.ok(a.y > 1 && a.x > direct.point.x + 3 && b.x < glance.point.x - 3)
  assert.ok(a.angle * b.angle < 0)
  for (let i = 0; i < 180; i++) advance(a, 1 / 60)
  assert.equal(a.y, 0)
  assert.ok(Math.hypot(a.vx, a.vz) < 0.01)
})
test('multiple impacts clear a path without stacking speed losses or locking steering', () => {
  const s = moving()
  const floor = { floor: () => 0 }
  for (let i = 0; i < 12; i++) {
    hit(s, i % 2 ? 1 : -1)
    driveCart(s, 1 / 60, 1, false, true, floor, assert.fail)
  }
  assert.ok(s.speed > 38)
  assert.ok(s.point.angle < 0)
  assert.ok(s.heading > s.point.angle)
  assert.ok(s.point.z > 526)
})
test('cones tumble farther than cars, and a hit in reverse preserves direction', () => {
  const s = moving(),
    cone = hit(s, 0.7, true)
  assert.ok(s.speed > 39 && cone.vy > hit(moving(), 0).vy)
  const reverse = moving(-10)
  assert.ok(hit(reverse, 0).vz < 0 && reverse.speed < 0)
  assert.equal(contactDepth(s.point, { x: s.point.x + 2.5, z: s.point.z, angle: 0 }), null)
})
test('sliding along a solid edge keeps the cart on its side of the wall', () => {
  const s = moving()
  s.point.angle = 0.25
  const wall = s.point.x + 1
  for (let i = 0; i < 24; i++)
    driveCart(s, 1 / 60, 0, false, true, { floor: (x) => (x > wall ? null : 0) }, assert.fail)
  assert.ok(s.point.x < wall && s.point.z > 533 && s.speed > 35)
})
test('parked impacts swap the static car once, restore on reset and leave walking unchanged', () => {
  const map = walkingMap()
  const bay = lotSpaces.find(
    (b) =>
      !b.open &&
      !b.use &&
      map.floor(b.x, b.z) === null &&
      map.floor(b.x, b.z, 0, undefined, () => true) === 0,
  )
  const scene = new T.Scene()
  scene.userData.parkedPaint = new WeakMap([[bay, 0xab1200]])
  const s = moving()
  Object.assign(s.point, { x: bay.x, z: bay.z - 3 })
  let count = 0
  const impacts = shuttleImpacts(scene, [], null, map, () => count++)
  impacts.reset(true)
  const push = (b) => impacts.parkedHit(s, b)
  for (let i = 0; i < 3; i++) assert.equal(map.floor(bay.x, bay.z, 0, undefined, push), 0)
  assert.equal(count, 1)
  assert.ok(scene.userData.displacedCars.has(bay))
  assert.equal(map.floor(bay.x, bay.z), null)
  impacts.reset(false)
  assert.equal(scene.userData.displacedCars, null)
  assert.equal(scene.children.filter((o) => o.visible).length, 0)
})

test('holding gas into a blind alley clears the bumpers and exits with the rider', () => {
  const s = moving()
  const rider = (s.passenger = { id: 5 })
  const alley = { floor: (x, z) => (z > 535 || Math.abs(x - 1464) > 1.2 ? null : 0) }
  let hits = 0
  for (let i = 0; i < 120; i++) {
    driveCart(s, 1 / 60, 0, false, true, alley, () => hits++)
    const { x, z, angle, y } = s.point
    assert.ok(z <= 535 - 2.65)
    assert.equal(cartFloor(alley, x, z, angle, y), 0)
  }
  assert.equal(hits, 1)
  assert.ok(s.point.z < 520)
  assert.equal(s.passenger, rider)
  assert.equal(s.time, 90)
})

test('steering in a narrow gap cannot rotate the tail into a wall or prevent reversing', () => {
  const s = moving(0)
  const gap = { floor: (x, z) => (z > 522.7 || Math.abs(x - 1464) > 0.85 ? null : 0) }
  for (let i = 0; i < 50; i++) {
    driveCart(s, 1 / 60, 1, true, false, gap, assert.fail)
    const { x, z, angle, y } = s.point
    assert.equal(cartFloor(gap, x, z, angle, y), 0)
  }
  assert.ok(s.point.z < 517)
})
