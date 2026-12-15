import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { systemsOffice } from '../src/sites/W10C-W10C/model.js'
import { east, ground, south, systemsFloor, view, W10C } from '../src/sites/W10C-W10C/plan.js'
import { coastAngle, namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(value, target, tolerance = 0.015) {
  assert.ok(Math.abs(value - target) < tolerance, `${value} vs ${target}`)
}

function fixture() {
  const scene = new Group(),
    plants = []
  systemsOffice(scene, (...args) => plants.push(args))
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  // Simulate the shared exteriorFloors registration on an isolated branch.
  function floor(x, z, previous = 0) {
    const y = systemsFloor(x, z, previous)
    return y === undefined ? walk.floor(x, z, previous) : y
  }
  function hit(x, y, z, dx, dy, dz) {
    const [a, b] = ground(x, z)
    const [u, v] = ground(x + dx, z + dz)
    const ray = new Raycaster(new Vector3(a, y, b), new Vector3(u - a, dy, v - b).normalize())
    return ray.intersectObject(scene, true)[0]
  }
  return { scene, walk, floor, hit, plants }
}

test('W10C has shallow pitches, four distinct elevations and five solid north projections', () => {
  const { hit, walk, plants } = fixture()
  assert.equal(groundPlans.W10C, W10C)
  assert.equal(W10C.length, 1)
  near(Math.min(...W10C[0].map(([x]) => x)), 255.63, 0.03)
  near(Math.max(...W10C[0].map(([, z]) => z)), 532.24, 0.03)
  for (const x of [-10, 0, 10]) {
    near(hit(x, 8, 0, 0, -1, 0).point.y, 4.5)
    for (const z of [-12.55, 12.55]) near(hit(x, 8, z, 0, -1, 0).point.y, 4.24)
  }
  for (const x of [-8.25, -3.25, 0, 4.12, 8.2]) {
    near(hit(x, 2.4, -14, 0, 0, 1).distance, 1.14)
    assert.equal(walk.floor(...ground(x, -13)), null)
    assert.equal(walk.floor(...ground(x, -13.35)), 0)
  }
  for (const x of [-8.3, -5.45, -3.08, 3.05, 5.45, 8.25]) {
    near(hit(x, 2.22, 14, 0, 0, -1).distance, 1.83)
    near(hit(x, 1.67, 12.29, 0, 0, -1).distance, 0.04)
  }
  for (const x of [-9.6, -5.16, -1.46, 1.58, 5.59]) near(hit(x, 2.22, -14, 0, 0, 1).distance, 1.83)
  for (const z of [-6, -2.35, 0.95, 4.2, 7.45, 10.65]) near(hit(-12, 2.22, z, 1, 0, 0).distance, 1.63)
  for (const z of [-5.55, -2.35, 0.9, 4.1, 7.3, 10.52]) near(hit(12, 2.22, z, -1, 0, 0).distance, 1.63)
  assert.equal(plants.length, 1)
  const [[, x, z, h]] = plants
  assert.ok(x < 260 && z > 532 && h < 0.9 && !onStreet(x, z))
})

test('Both stairs, the turning ramp and the straight ramp join the walks in both directions', () => {
  const { floor, hit, walk } = fixture()
  for (const side of [south, east]) {
    const main = side === south
    const at = (u, v) => ground(...side.at(u, v))
    const surface = (u, v) => {
      const [x, z] = side.at(u, v)
      return hit(x, 2.8, z, 0, -1, 0).point.y
    }
    const mid = main ? 2.57 : 1.15
    const threshold = at(0, 0.35)
    for (const offset of [-0.22, 0, 0.22]) {
      const steps = main
        ? [
            [-3.84, 7.9],
            [-3.84, mid + offset],
            [0, mid + offset],
          ]
        : [
            [-4, 3.5],
            [-4, mid + offset],
            [0, mid + offset],
          ]
      const ramp = main
        ? [
            [6.6 + offset, 7.9],
            [6.6 + offset, 0.92 + offset],
            [0, 0.92 + offset],
          ]
        : [
            [8.8, 3.5],
            [8.8, mid + offset],
            [0, mid + offset],
          ]
      for (const coords of [steps, ramp]) {
        const route = [...coords.map(([u, v]) => at(u, v)), threshold]
        for (const [points, y] of [
          [route, 0],
          [route.toReversed(), 0.94],
        ]) {
          assert.equal(trace({ mode: 'walk', points, y }, floor), null)
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = (main ? -2.84 : -2.66) + i * 0.32
      const y = 0.188 * (i + 1)
      near(surface(u, mid), y)
      near(floor(...at(u, mid), y - 0.188), y)
    }
    for (const [u, v, y] of main
      ? [
          [0, 2, 0.94],
          [3.735, 0.9, 0.75],
          [6.6, 0.9, 0.56],
          [6.6, 4.165, 0.28],
          [6.6, 7, 0],
          [-3.8, 6, 0],
        ]
      : [
          [0, 1.15, 0.94],
          [4.6, 1.15, 0.47],
          [8.8, 1.15, 0],
          [-4, 1.15, 0],
        ]) {
      near(surface(u, v), y)
      near(floor(...at(u, v), y), y)
    }
    near(floor(...threshold, 0.94), 0.94)
    assert.equal(floor(...at(0, 0.3), 0.94), null)
    assert.equal(floor(...at(0, 0.7), 0), null)
    assert.equal(floor(...at(0, -0.2), 0.94), null)
    for (const [a, b, x, z, h, k] of side.guards) {
      const p = at((a + x) / 2, (b + z) / 2)
      assert.equal(floor(...p, (h + k) / 2), null)
      assert.equal(walk.floor(...p), null)
    }
    assert.ok(
      walk.cameraDistance({ x: threshold[0], z: threshold[1], y: 0.94 }, main ? 0 : Math.PI / 2, 5.65, 2.55) <
        0.5,
    )
  }
  near(hit(0.25, 2.22, 14, 0, 0, -1).distance, 1.84)
  near(hit(12, 2.22, -8.7, -1, 0, 0).distance, 1.64)
  near(hit(0, 5, 13.25, 0, -1, 0).point.y, 3.26)
  near(hit(11.45, 5, -8.7, 0, -1, 0).point.y, 3.26)
  assert.equal(systemsFloor(280, 515, 0), undefined)
})

test('The named view faces the south landing and the Lot 30 turn fits the entire car', () => {
  const { walk } = fixture()
  const [, name, ...pin] = namedPlaces.find(([code]) => code === 'W10C')
  assert.equal(coreViews.W10C, view)
  assert.equal(landingAt(...point(pin), name).view, view)
  const start = walk.landing(...point(pin), null, name)
  near(start.x, 269.1)
  near(start.z, 540.25)
  assert.ok(Math.cos(start.angle) < -0.9)
  // Proposed named stop for shared integration. A diagonal start crosses
  // the occupied row before the driver has room to leave the car.
  const car = { x: 271, z: 548.5, angle: -Math.PI / 2 }
  for (let i = 0; i < 150; i++) {
    car.angle = coastAngle(car, 1 / 60)
    car.x += 0.2 * Math.sin(car.angle)
    car.z += 0.2 * Math.cos(car.angle)
    assert.ok(onStreet(car.x, car.z))
    assert.equal(nearby(car.x, car.z, false, 2.25), null)
    assert.ok(walk.exit(car))
  }
  // Sample bumper and mirror corners through the turn north into the bay.
  for (let i = 0; i <= 64; i++) {
    const a = (i * Math.PI) / 128,
      dx = Math.cos(a),
      dz = -Math.sin(a)
    const x = 277.49 - 4 * dz,
      z = 544.5 + 4 * dx
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const forward of [-carLength / 2, 0, carLength / 2]) {
      for (const lateral of [-carWidth / 2, carWidth / 2]) {
        const u = x + forward * dx - lateral * dz,
          v = z + forward * dz + lateral * dx
        assert.ok(onStreet(u, v))
        assert.equal(nearby(u, v, false, 1.14), null)
      }
    }
  }
  const bay = nearby(281.49, 543.87, true, 0.3)
  assert.ok(bay)
  assert.ok(walk.exit(bay))
})

test('One untextured W10C shell and a near-only deck shadow, stable collision after LOD swap', () => {
  const { scene, hit } = fixture()
  const camera = new PerspectiveCamera()
  let lod
  scene.traverse((o) => {
    if (o.isLOD) lod = o
  })
  for (const [distance, index] of [
    [45, 0],
    [75, 1],
    [64, 1],
    [56, 0],
  ]) {
    camera.position.set(266.31, 2, 519.8 + distance)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), index)
    assert.equal(lod.levels.filter((l) => l.object.visible).length, 1)
    const [skin, shadow] = lod.levels[index].object.children
    if (index === 0) {
      assert.ok(shadow.material.transparent)
      assert.ok(shadow.geometry.index.count / 3 <= 70)
    } else assert.equal(shadow, undefined)
    assert.equal(skin.material.map, null)
    assert.ok(skin.geometry.index.count / 3 <= (index ? 440 : 1360))
    assert.ok(skin.geometry.attributes.uv.array.every(Number.isFinite))
    near(hit(0, 2.8, 14.8, 0, -1, 0).point.y, 0.94)
  }
})
