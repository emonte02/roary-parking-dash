import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, garageAt, openGarageBay } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { northSupport } from '../src/sites/034A-34A/model.js'
import { northField, northFieldEye, northPaths, stair } from '../src/sites/034A-34A/plan.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'

const site = new Group()
const plants = []
northSupport(site, (...args) => plants.push(args))
batch(site)
site.updateMatrixWorld(true)
const walk = walkingMap(site)
function cast(origin, direction) {
  const ray = new Raycaster(new Vector3(...origin), new Vector3(...direction))
  return ray.intersectObject(site, true)[0]?.distance ?? Infinity
}
const roof = (x, z) => 10 - cast([x, 10, z], [0, -1, 0])
const close = (a, b, tol = 0.04) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < tol, a + ' vs ' + b)

function both(points) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
}

test('34A has three solids, a stepped roof and two separate butterfly shades', () => {
  assert.equal(groundPlans['34A'], northField)
  assert.equal(northField.length, 3)
  assert.equal(coreViews['34A'], undefined)
  close(cast([540, 2, 250], [1, 0, 0]), 7.8)
  close(roof(550, 248), 3.95)
  close(roof(554, 262.55), 4.66)
  close(roof(558.7, 261), 3.83)
  close(roof(562, 250.4), 3.55)
  for (const z of [244.57, 256.32]) {
    const low = roof(569, z)
    close(low, 3.03)
    for (const s of [-1, 1]) assert.ok(roof(569, z + 3.4 * s) > low + 0.4)
  }
  assert.ok(roof(569, 250.5) < 0.05)
  for (const [x, z] of [
    [548, 250],
    [554, 260],
    [562, 246],
    [561, 256],
    [562, 261.3],
    [560, 260.55],
    [567.96, 256.32],
  ])
    assert.equal(walk.floor(x, z), null, 'Solid at ' + [x, z])
  for (const [x, z] of [
    [539, 250],
    [552.35, 260],
    [557, 241.7],
    [558.5, 261],
    [569, 244],
    [569, 257],
  ])
    assert.equal(walk.floor(x, z), 0, 'Open ground at ' + [x, z])
})

test('both shoulders clear the wicket, field stair, ramp return and west service pad', () => {
  for (const d of [-0.2, 0, 0.2]) {
    both([
      [558.65 + d, 270],
      [558.65 + d, 259],
      [558.4 + d, 250.5],
      [558.4 + d, 238.1],
    ])
    both([
      [558.65 + d, 266],
      [558.65 + d, 250.5 + d],
      [570.5, 250.5 + d],
    ])
    both([
      [558.4, 238.1],
      [558.4, 250.5],
      [564.21 + d, 250.5],
      [564.21 + d, 259.46],
      [567.3, 259.46],
      [567.3, 250.5],
      [570.5, 250.5],
    ])
  }
  both([
    [558.7, 269],
    [558.7, 263.45],
    [552.35, 263.45],
    [552.35, 258.55],
  ])
  both([
    [558.7, 265],
    [558.7, 263.45],
    [561.38, 263.45],
    [561.38, 262.15],
  ])
  both([
    [540, 247.8],
    [547, 247.8],
  ])
  assert.equal(walk.floor(564.93, 255, 0.3), null)
  for (const [x, h] of [
    [564.8, 0.45],
    [565.15, 0.3],
    [565.5, 0.15],
    [565.9, 0],
  ])
    close(walk.floor(x, 250.5, h), h)
  for (const [z, h] of [
    [252.3, 0.45],
    [255.55, 0.23],
    [259.4, 0],
  ])
    close(walk.floor(564.2, z, h), h, 0.06)
})

test('paving and props respect the shared south, north and east cross sections', () => {
  for (const [x, z, w, dx, dz] of [
    [558.7, 269, 3.6, 1, 0],
    [558.4, 238.5, 3.6, 1, 0],
    [570, 250.5, 3, 0, 1],
  ]) {
    const paved = (d) =>
      northPaths.some(
        ([[l, t], , [r, b]]) => x + d * dx >= l && x + d * dx <= r && z + d * dz >= t && z + d * dz <= b,
      )
    for (const sign of [-1, 1]) {
      assert.ok(paved(sign * (w / 2 - 0.01)))
      assert.ok(!paved(sign * (w / 2 + 0.01)))
      assert.equal(walk.floor(x + sign * dx, z + sign * dz), 0)
    }
    assert.ok(plants.every(([, u, v]) => Math.hypot(u - x, v - z) > w / 2))
  }
  assert.ok(plants.filter(([i, x]) => i === 0 && x < 538).length >= 6)
  assert.ok(plants.some(([i, x, z]) => i > 1 && x > 563 && z < 248))
  const meshes = site.children.filter((o) => o.isInstancedMesh)
  assert.equal(meshes.length, 2)
  assert.ok(meshes.reduce((sum, m) => sum + (m.count * m.geometry.index.count) / 3, 0) < 3800)
})

test('map taps, PG3 parking and the walk from the east garage exit stay separate', () => {
  const a = landingAt(558.7, 264)
  assert.equal(floorAt(a.x, a.z, 0), 0)
  assert.equal(nearby(a.x, a.z, false, 2.25), null)
  const car = landingAt(574, 339, 'PG3 - Panther Garage')
  const g = garageAt(car.x, car.z)
  assert.equal(g.number, 3)
  const bay = openGarageBay(g, car)
  assert.ok(bay.target && bay.open && walk.exit(car))
  const drive = route([
    [662, 290],
    [650, 300],
    [645, 305],
    [641, 307],
    [634, 307],
    [617, 307],
    [575, 307],
  ])
  for (let m = 0; m < drive.length; m += 0.18) {
    const { x, z, angle } = drive.sample(m)
    assert.equal(floorAt(x, z, 0), 0)
    assert.ok(fitsGarage(x, z, angle, 0))
    assert.equal(nearby(x, z, false, 2.25), null)
  }
  both([
    [car.x, car.z],
    [629.6, 307],
    [629.6, 284],
    [558.7, 284],
    [558.7, 264],
  ])
  const stop = walk.landing(558.6, 272, car)
  close(stop.x, 558.6)
  close(stop.z, 272)
  close(walk.cameraDistance(stop, Math.PI, 5.65, 2.55), 5.65)
  assert.ok(walk.cameraDistance({ x: 558.7, y: 0.45, z: 250.5 }, Math.PI, 8, 5.6) < 5)
})

test('eye-level camera covers the turn, ramp and gate but leaves the street and trail in chase view', () => {
  for (const [x, z] of [
    [558.7, 260.55],
    [558.6, 253.3],
    [562, 250.5],
    [564.2, 255],
    [568.6, 250.5],
    [569, 243],
    [568.8, 258],
  ]) {
    assert.ok(northFieldEye(x, z))
    const above = cast([x, 1.8, z], [0, 1, 0])
    assert.ok(above > 0.5, 'Eye clips structure at ' + [x, z])
  }
  for (const [x, z] of [
    [558.7, 264],
    [558.7, 283.4],
    [558.4, 238.5],
    [544, 248],
    [552.4, 259],
    [573, 252],
    [575, 307],
  ]) {
    assert.ok(!northFieldEye(x, z))
  }
})

test('a mid-rise map seed reaches the actual level under cover and cannot land inside a wall', () => {
  const seed = (stair.rise * stair.count) / 2
  for (const [x, z, y] of [
    [558.55, 253.3, 0.45],
    [562.4, 250.5, 0.45],
    [568.6, 250.5, 0],
    [558.7, 261, 0],
    [564.2, 255.55, 0.23],
  ]) {
    assert.ok(northFieldEye(x, z))
    close(walk.floor(x, z, seed), y, 0.06)
    const stop = walk.landing(x, z)
    close(stop.x, x)
    close(stop.z, z)
    close(stop.y, y, 0.06)
    assert.equal(walk.cameraDistance(stop, Math.PI, 5.65, 2.55), 0)
  }
  assert.equal(walk.floor(562, 255, seed), null)
})
