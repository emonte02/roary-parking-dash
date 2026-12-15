import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { box } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { garages } from '../src/garages.js'
import { lobby } from '../src/sites/PG1-PG1/plan.js'
import { extent, areas } from '../src/streets.js'
import { bridges, obscuresPlayer } from '../src/passages.js'
import { campusView, flightCamera, fly, flyTo, takeoff } from '../src/flight.js'

const clear = () => 0
const walk = walkingMap()
const dt = 1 / 60
const groundFrames = (metres) => Math.ceil(metres / (90 * dt))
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

test('Full speed stays at least 90 m/s near the ground and short drags still allow fine control', () => {
  for (const [y, speed] of [
    [0, 90],
    [2, 90],
    [8, 90],
    [68, 90],
    [200, 122],
    [6000, 280],
  ]) {
    const p = { x: 915, y, z: 84, angle: 0, grounded: y === 0 }
    const frames = 12
    const distance = speed * dt * frames
    for (let i = 0; i < frames; i++) fly(p, dt, 1, 0, 0, clear, walk)
    assert.ok(Math.abs(p.z - 84 - distance) < 1e-6)
    for (let i = 0; i < frames; i++) fly(p, dt, -0.25, 0, 0, clear, walk)
    assert.ok(Math.abs(p.z - 84 - distance * 0.75) < 1e-6)
  }
})

test('Fast low flight cannot skip a one-metre wall between frames in either direction', () => {
  const floor = (x, z) => (z >= 50 && z < 51 ? 12 : 0)
  for (const direction of [1, -1]) {
    const p = { x: 50, y: 1, z: 50.5 - 0.75 * direction, angle: 0 }
    fly(p, dt, direction, 0, 0, floor)
    assert.ok(direction > 0 ? p.z < 50 : p.z >= 51)
  }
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

test('Ground flight fits the Gold Garage pedestrian door but stops at the wall beside it', () => {
  const roof = (x) => (x >= lobby.x ? 15 : 0)
  for (const offset of [0, -lobby.width / 2, lobby.width / 2]) {
    const p = { x: lobby.x - 3, y: 2, z: lobby.z + offset, angle: Math.PI / 2 }
    const advance = (n, forward, climb) => {
      for (let i = 0; i < n; i++) fly(p, dt, forward, 0, climb, roof, walk)
    }
    advance(60, 0, -1)
    assert.equal(p.y, 0)
    advance(groundFrames(7.2), 1, -1)
    if (offset) {
      assert.ok(p.x > lobby.x - 0.5 && p.x <= lobby.x - 0.4)
      continue
    }
    assert.ok(p.x > lobby.x + 4)
    advance(60, 0, 1)
    assert.equal(p.y, 0, 'climbing under cover must not snap Roary onto the roof')
    advance(groundFrames(7.2), -1, 0)
    assert.ok(p.x < lobby.x - 2)
    advance(60, 0, 1)
    assert.ok(p.y > 4 && !p.grounded)
  }
})

test('Roary can glide down a 1.2 metre alley and slide against either wall', () => {
  const scene = new Group()
  for (const side of [-1, 1]) box(scene, 0xffffff, 915 + side * 0.7, 1.5, 90, 0.2, 3, 12)
  scene.updateMatrixWorld(true)
  const alley = walkingMap(scene)
  for (const side of [-1, 1]) {
    const p = { x: 915, y: 0.5, z: 85, angle: side * 0.2 }
    for (let i = 0; i < 15; i++) fly(p, dt, 0, 0, -1, clear, alley)
    for (let i = 0; i < groundFrames(10); i++) fly(p, dt, 1, 0, 0, clear, alley)
    assert.ok(p.z > 94 && p.y === 0)
    assert.ok((p.x - 915) * side > 0.18 && Math.abs(p.x - 915) <= 0.2)
  }
})

test('Ground flight takes the pedestrian approach and crosses the library breezeway', () => {
  const p = takeoff()
  for (let i = 0; i < 240; i++) fly(p, dt, 0, 0, -1, clear, walk)
  assert.equal(p.y, 0)
  const library = areas.find((a) => a.code === 'GL')
  const roof = (x) => (x > 1137 && x < 1207 ? 41 : 0)
  flyTo(p, library, roof, walk)
  assert.ok(p.x < 1137 && p.y === 0)
  for (let i = 0; i < groundFrames(94); i++) fly(p, dt, 1, 0, 0, roof, walk)
  assert.ok(p.x > 1207 && p.y === 0)
})

test('Ground flight follows the ramp up and back down without crossing the deck', () => {
  const garage = garages.find((g) => g.name === 'PG6')
  const ramp = garage.ramps[0]
  const start = ramp.x - ramp.dx
  const p = { x: start, y: 0, z: ramp.z, angle: (ramp.dx * Math.PI) / 2, grounded: true }
  const steps = groundFrames(Math.abs(ramp.end - start))
  for (const dir of [1, -1]) {
    for (let i = 0; i < steps; i++) fly(p, dt, dir, 0, -1, () => 20, walk)
    assert.equal(p.y, dir === 1 ? garage.y : 0)
  }
})

test('The ground camera stays below cover, switches to eye level at a wall and can look down in the open', () => {
  const scene = new Group()
  box(scene, 0xffffff, 915, 1.5, 89, 5, 3, 0.1)
  scene.updateMatrixWorld(true)
  const map = walkingMap(scene)
  const point = { x: 915, z: 90, angle: 0, y: 0, grounded: true }
  const s = { point, overhead: true, yaw: 0, view: 1 }
  const camera = new PerspectiveCamera(52, 390 / 844)
  assert.equal(
    flightCamera(camera, s, dt, () => 9, map),
    0,
  )
  assert.equal(camera.position.z, point.z)
  assert.ok(camera.position.y > 1.5 && camera.position.y < 2)
  point.z += 8
  for (let i = 0; i < 60; i++) flightCamera(camera, s, dt, () => 9, map)
  assert.equal(
    flightCamera(camera, s, dt, () => 9, map),
    1,
  )
  assert.ok(camera.position.y < 3 && camera.position.z < point.z - 5)
  assert.equal(flightCamera(camera, s, dt, clear, map), 1)
  assert.ok(camera.position.y > 10 && Math.abs(camera.position.z - point.z) < 0.01)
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
  for (let i = 0; i < 900; i++) fly(p, dt, -1, 0, -1, clear, walk)
  assert.deepEqual([p.x, p.y, p.z], [width, 0, 0])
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
