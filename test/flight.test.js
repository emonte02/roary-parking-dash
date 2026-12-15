import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { extent, areas } from '../src/streets.js'
import { bridges, obscuresPlayer } from '../src/passages.js'
import { campusView, flightCamera, fly, flyTo, takeoff } from '../src/flight.js'

const clear = () => 3
const dt = 1 / 60
const [width, depth] = extent

test('Bridges under the flight path stay visible in both aerial cameras', () => {
  for (const span of bridges) {
    const [[x, z], [u, v]] = span
    const player = { x: (x + u) / 2, z: (z + v) / 2, y: 68 }
    assert.equal(obscuresPlayer(span, { ...player, y: 75 }, player), false)
    assert.equal(obscuresPlayer(span, { ...player, z: player.z + 6, y: 72 }, player), false)
  }
})

test('Flight holds altitude and heading, turns right towards the east and can reverse', () => {
  const p = takeoff()
  const start = { ...p }
  fly(p, dt, 0, 0, 0, clear)
  assert.deepEqual(p, start)
  fly(p, dt, 1, 1, 0, clear)
  assert.ok(p.x > start.x && p.z < start.z && p.angle < start.angle)
  assert.equal(p.y, start.y)
  fly(p, dt, -1, 0, 0, clear)
  assert.equal(p.x, start.x)
  assert.equal(p.z, start.z)
})

test('Low flight stops at a wall, clears it on ascent and hovers above the roof on descent', () => {
  const p = { x: 50, y: 3, z: 49, angle: 0 }
  const floor = (x, z) => (z >= 50 ? 41 : 3)
  for (let i = 0; i < 60; i++) fly(p, dt, 1, 0, 0, floor)
  assert.ok(p.z < 50 && p.z > 49.5)
  for (let i = 0; i < 120; i++) fly(p, dt, 1, 0, 1, floor)
  assert.ok(p.z > 50 && p.y > 41)
  for (let i = 0; i < 120; i++) fly(p, dt, 0, 0, -1, floor)
  assert.equal(p.y, 41)
})

test('Free Flight travels directly over map points and scenic landmarks and respects campus bounds', () => {
  const p = takeoff()
  const library = areas.find((a) => a.code === 'GL')
  flyTo(p, library, clear)
  assert.deepEqual([p.x, p.z, p.y], [library.view[3], library.view[5], takeoff().y])
  flyTo(p, { x: 500, z: 300 }, () => 80)
  assert.deepEqual([p.x, p.z, p.y], [500, 300, 80])
  flyTo(p, { x: -1, z: depth + 1 }, clear)
  p.angle = -Math.PI / 4
  for (let i = 0; i < 900; i++) fly(p, dt, 1, 0, 1, clear)
  assert.deepEqual([p.x, p.y, p.z], [0, 6000, depth])
  flyTo(p, { x: width, z: 0 }, clear)
  for (let i = 0; i < 900; i++) fly(p, dt, -1, 0, -1, clear)
  assert.deepEqual([p.x, p.y, p.z], [width, 3, 0])
})

test('Full campus frames all four corners north-up in phone and desktop views', () => {
  for (const aspect of [390 / 844, 844 / 390, 16 / 9, 1]) {
    const point = campusView(aspect)
    const camera = new PerspectiveCamera(52, aspect)
    const s = { point, overhead: true, yaw: point.angle, view: 1 }
    assert.equal(flightCamera(camera, s, dt, clear), 0)
    camera.updateMatrixWorld()
    for (const x of [0, width])
      for (const z of [0, depth]) {
        const corner = new Vector3(x, 0, z).project(camera)
        assert.ok(Math.abs(corner.x) < 0.93 && Math.abs(corner.y) < 0.76)
        assert.ok(corner.z > -1 && corner.z < 1)
        assert.equal(corner.x > 0, x === width)
        assert.equal(corner.y > 0, z === 0)
      }
  }
})

test('The follow camera pulls in at a building and recovers after it clears the wall', () => {
  const point = { x: 100, y: 5, z: 100, angle: Math.PI }
  const s = { point, overhead: false, yaw: point.angle, view: 0 }
  const camera = new PerspectiveCamera()
  assert.equal(
    flightCamera(camera, s, dt, (x, z) => (z > 103 ? 20 : 3)),
    0,
  )
  assert.ok(camera.position.z <= 103)
  for (let i = 0; i < 60; i++) flightCamera(camera, s, dt, clear)
  assert.ok(flightCamera(camera, s, dt, clear) > 0)
  assert.ok(camera.position.z > 107)
})
