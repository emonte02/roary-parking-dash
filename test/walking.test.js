import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { batch, box, cyl } from '../src/art.js'
import { areas, extent, namedPlaces, point } from '../src/streets.js'
import { drivable, garages, lotSpaces } from '../src/route.js'
import { garageBays, rampHeight } from '../src/garages.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'

const world = walkingMap()
const gate = areas.find((a) => a.code === 'GATE')

test('Roary leaves SW 112th, crosses the sidewalk and walks onto grass without moving the car', () => {
  const car = Object.freeze({ ...gate, z: 90, angle: 0 })
  const p = world.exit(car)
  const start = p.x
  assert.ok(drivable(p.x, p.z))
  assert.equal(world.floor(car.x, car.z, 0, car), null)
  // Walk around the front bumper, then turn west and leave the street.
  for (let i = 0; i < 30; i++) world.move(p, car, 0.1)
  p.angle = -Math.PI / 2
  for (let i = 0; i < 170; i++) world.move(p, car, 0.1)
  assert.ok(Math.abs(p.x - (start - 17)) < 1e-6)
  assert.equal(drivable(p.x, p.z), false)
  for (const x of [928, 918]) {
    assert.equal(drivable(x, 90), false)
    assert.deepEqual(world.landing(x, 90, car), { x, y: 0, z: 90, angle: Math.PI })
  }
})

test('A blocked driver side sends Roary to the clear door without crossing the wall', () => {
  const root = new Group()
  const car = { x: 916, z: 90, angle: 0 }
  box(root, 0xffffff, car.x + 1.3, 1.5, car.z, 0.15, 3, 7)
  root.updateMatrixWorld(true)
  const p = walkingMap(root).exit(car)
  assert.ok(p.x < car.x)
  assert.equal(p.z, car.z)
})

test('Solid walls, the lake, parked vehicles and all four campus edges stop Roary', () => {
  for (const [x, z] of [
    [1172, 488],
    [1196, 386],
    [0, 500],
    [300, 0],
    [extent[0], 500],
    [300, extent[1]],
  ]) {
    assert.equal(world.floor(x, z), null)
    const p = world.landing(x, z, gate)
    assert.ok(p)
    assert.equal(world.floor(p.x, p.z, p.y, gate), p.y)
  }
  const occupied = lotSpaces.find((bay) => !bay.open)
  assert.equal(world.floor(occupied.x, occupied.z), null)
  const p = { x: 1172, y: 0, z: 509.6, angle: Math.PI }
  for (let i = 0; i < 160; i++) world.move(p, gate, 0.15)
  assert.ok(p.z >= 500.6 && p.z < 500.76)
})

test('First-floor passages beneath roof outlines stay open to pedestrians', () => {
  for (const [x, z, end] of [
    [1137, 509.6, 1207],
    [1145, 646, 1221],
    [1084, 599, 1102],
    [1212, 703, 1305],
  ]) {
    const p = { x, y: 0, z, angle: Math.PI / 2 }
    for (let i = x; i < end; i++) {
      for (let j = 0; j < 10; j++) world.move(p, gate, 0.1)
    }
    assert.ok(Math.abs(p.x - end) < 1e-6, 'blocked at ' + p.x + ', ' + z)
  }
})

test('Instanced posts, overhangs and stairs affect movement and camera at their actual heights', () => {
  const root = new Group()
  const court = new Group()
  root.add(court)
  court.position.set(915, 0, 90)
  cyl(court, 0xffffff, 2, 2, 0, 0.45, 4)
  cyl(court, 0xffffff, -2, 2, 0, 0.45, 4)
  box(court, 0xffffff, 0, 4, 0, 6, 0.5, 12)
  for (let j = 0; j < 4; j++) box(court, 0xffffff, 0, 0.08 * (j + 1), 1 + 0.4 * j, 6, 0.16 * (j + 1), 0.41)
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root)
  assert.equal(map.floor(917, 90), null)
  assert.equal(map.floor(915, 90), 0)
  const p = { x: 915, y: 0, z: 90, angle: 0 }
  assert.ok(map.cameraDistance(p, 0, 8, 5.6) < 6)
  assert.equal(map.cameraDistance(p, 0, 6, 2.5), 6)
  for (let i = 0; i < 22; i++) map.move(p, gate, 0.1)
  assert.ok(Math.abs(p.y - 0.64) < 0.01)
})

test('All scenic stops and place arrivals have a safe exit and a pedestrian landing', () => {
  const destinations = [...areas, ...namedPlaces.map(([, name, x, z]) => landingAt(...point([x, z]), name))]
  for (const car of destinations) {
    const p = world.exit(car)
    assert.ok(p, car.name)
    assert.equal(world.floor(p.x, p.z, p.y, car), p.y)
  }
  for (const [, name, x, z] of namedPlaces) {
    const p = world.landing(...point([x, z]), gate, name)
    assert.ok(p, name)
    assert.equal(world.floor(p.x, p.z, p.y, gate), p.y)
  }
})

test('Roary can leave every garage, walk through free bays and descend each upper ramp', () => {
  for (const g of garages) {
    assert.equal(world.exit(g).y, g.y)
    for (const b of garageBays(g)) assert.equal(world.floor(b.x, b.z, g.y), b.open ? g.y : null)
    assert.equal(world.floor(g.left, g.top + 1), null)
    for (const gate of g.gates) {
      for (let d = -2; d <= 2; d += 0.1)
        assert.equal(world.floor(gate.x + gate.dx * d, gate.z + gate.dz * d), 0)
    }
    for (const ramp of g.ramps) {
      const p = { x: ramp.end, y: g.y, z: ramp.z, angle: (-ramp.dx * Math.PI) / 2 }
      for (let i = 0; i < Math.abs(ramp.end - ramp.x) * 10 + 10; i++) {
        world.move(p, null, 0.1)
        assert.ok(Math.abs(p.y - rampHeight(ramp, p.x)) < 0.001)
      }
      assert.ok(Math.abs(p.x - ramp.x + ramp.dx) < 0.01)
      assert.equal(p.y, 0)
    }
  }
})
