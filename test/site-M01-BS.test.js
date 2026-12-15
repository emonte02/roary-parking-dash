import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { bikeShop } from '../src/sites/M01-BS/model.js'
import { BS, bikeShopFloor } from '../src/sites/M01-BS/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group(),
  plants = []
bikeShop(root, (...args) => plants.push(args), BS, new Set())
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
// The combined campus calls this in walkingMap's exterior floor list.
function floor(x, z, y = 0) {
  const result = bikeShopFloor(x, z, y)
  return result === undefined ? walk.floor(x, z, y) : result
}
function cast(from, direction) {
  return new Raycaster(new Vector3(...from), new Vector3(...direction), 0, 12).intersectObject(root, true)[0]
    ?.point
}
const top = (x, z) => cast([x, 8, z], [0, -1, 0])?.y
function near(a, b, tolerance = 0.01) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`)
}
function roundTrip(points, y = 0) {
  assert.equal(trace({ mode: 'walk', points }, floor), null)
  assert.equal(trace({ mode: 'walk', points: points.toReversed(), y }, floor), null)
}

test('BS is the detached, low north–south gable west of PG3 with two north projections', () => {
  assert.equal(groundPlans.BS, BS)
  assert.equal(BS.length, 1)
  assert.ok(!namedPlaces.some(([code]) => code === 'BS'))
  for (const z of [346.55, 354, 363.95]) {
    near(top(494.5, z), 4, 0.025)
    for (const side of [-1, 1]) {
      near(top(494.5 + side * 3, z), 3.71)
      near(top(494.5 + side * 3.89, z), 3.62)
    }
  }
  for (const x of [492.7, 496.3]) {
    near(cast([x, 1.4, 344], [0, 0, 1]).z, 346.23)
    assert.equal(floor(x, 345.92), null)
    assert.equal(floor(x, 345.7), 0)
    near(cast([x, 2.3, 366], [0, 0, -1]).z, 363.667)
  }
  near(cast([494.5, 1.4, 344], [0, 0, 1]).z, 346.76)
  assert.equal(floor(494.5, 346.15), 0)
  assert.equal(floor(494.5, 355.25), null)
  assert.equal(floor(494.5, 364.05), null)
  for (const [kind, x, z] of plants) {
    assert.ok(kind === 2 && x < 489 && !onStreet(x, z))
  }
  assert.ok(plants.length >= 6)
})

test('Both closed thresholds and the asymmetric sash groups have individual recesses', () => {
  for (const [sign, x, door, windows] of [
    [1, 498.18, 355.7, [348.94, 352.64, 361.56]],
    [-1, 490.82, 359.24, [348.94, 361.56]],
  ]) {
    const depth = (z, y) => sign * (x - cast([x + sign * 2.3, y, z], [-sign, 0, 0]).x)
    for (const z of windows) {
      near(depth(z, 2.2), 0.073)
      near(depth(z + 0.45, 2.2), 0)
      near(depth(z, 3.1), 0)
    }
    near(depth(door, 2.2), 0.09)
    near(depth(door - 0.65, 2.2), 0)
    near(depth(door + 0.65, 2.2), 0)
    // A shoulder fits within the reveal but cannot go through the leaf.
    assert.equal(floor(x + sign * 0.35, door, 0.85), 0.85)
    assert.equal(floor(x + sign * 0.29, door, 0.85), null)
    assert.equal(floor(x + sign * 0.35, door + 0.5, 0.85), null)
    assert.equal(floor(x - sign * 0.18, door, 0.85), null)
    const eye = { x: x + sign * 0.49, z: door, y: 0.85 }
    assert.ok(walk.cameraDistance(eye, (sign * Math.PI) / 2, 5.65, 2.55) < 0.6)
  }
})

test('The ramp and both five-riser flights meet their actual meshes and reject guard shortcuts', () => {
  for (const offset of [-0.22, 0, 0.22]) {
    roundTrip(
      [
        [502.65, 343.6],
        [499.05 + offset, 343.6],
        [499.05 + offset, 355.7],
        [498.63, 355.7],
      ],
      0.85,
    )
    roundTrip(
      [
        [502.6, 357.3 + offset],
        [499.05, 357.3 + offset],
        [499.05, 355.7],
        [498.63, 355.7],
      ],
      0.85,
    )
    roundTrip(
      [
        [490.07 + offset, 352.5],
        [490.07 + offset, 359.24],
        [490.4, 359.24],
      ],
      0.85,
    )
  }
  for (const [x, z, height] of [
    [499.05, 345, 0.009],
    [499.05, 350, 0.436],
    [499.05, 355.5, 0.85],
    [490.12, 359.2, 0.85],
  ]) {
    near(top(x, z), height)
    near(floor(x, z, height), height)
  }
  for (let i = 0; i < 4; i++) {
    const h = (i + 1) * 0.17
    for (const [x, z] of [
      [500.82 - i * 0.29, 357.3],
      [490.09, 357.79 + i * 0.29],
    ]) {
      near(top(x, z), h)
      near(floor(x, z, h), h)
    }
  }
  for (const [x, z] of [
    [498.3, 348],
    [499.8, 352],
    [500.45, 356.55],
    [499, 358.05],
    [489.32, 359],
    [490, 360.31],
  ]) {
    assert.equal(floor(x, z, 0.85), null)
    assert.equal(walk.floor(x, z), null)
  }
  assert.equal(floor(499, 355.8, 0), null)
  assert.equal(floor(490.2, 359.2, 0), null)
  assert.equal(bikeShopFloor(502.6, 357.3), undefined)
})

test('Park in PG3 and reach both east approaches from the west walk, with the lane open', () => {
  const garage = garages.find((g) => g.number === 3)
  const car = landingAt(574, 339, 'PG3 - Panther Garage')
  const bay = openGarageBay(garage, car)
  assert.ok(bay.target && bay.open && walk.exit(car))
  assert.equal(walk.floor(525, 343.6), null)
  roundTrip(
    [
      [575, 307],
      [629.6, 307],
      [629.6, 296],
      [522, 296],
      [522, 343.6],
      [499.05, 343.6],
      [499.05, 355.7],
      [498.63, 355.7],
    ],
    0.85,
  )
  roundTrip(
    [
      [522, 364.5],
      [502.6, 364.5],
      [502.6, 357.3],
      [499.05, 357.3],
      [499.05, 355.7],
      [498.63, 355.7],
    ],
    0.85,
  )
  const bend = [
    [517.6, 353],
    [517.55, 374],
    [517.15, 380],
    [516, 385],
    [514.7, 390],
    [513, 395],
  ]
  for (const path of [
    bend,
    [
      [575, 307],
      [633, 307],
    ],
  ]) {
    for (const points of [path, path.toReversed()]) {
      assert.equal(
        trace({ mode: 'drive', points }, null, (x, z, y, angle) => {
          if (!fitsGarage(x, z, angle, y) || nearby(x, z, false, 2.25)) return null
          if (path === bend) {
            for (const a of [-carWidth / 2, carWidth / 2])
              for (const b of [-carLength / 2, 0, carLength / 2])
                if (
                  !onStreet(
                    x + a * Math.cos(angle) + b * Math.sin(angle),
                    z - a * Math.sin(angle) + b * Math.cos(angle),
                  )
                )
                  return null
          }
          return floorAt(x, z, y)
        }),
        null,
      )
    }
  }
})

test('One active skin at phone and driving distances, with stable collision and ridge', () => {
  const core = root.children.find((o) => o.geometry?.type === 'BoxGeometry')
  assert.ok(core)
  near(core.scale.y, 3.64)
  near(core.scale.z, 16.76)
  const lod = root.children.find((o) => o.isLOD)
  const camera = new PerspectiveCamera()
  for (const [distance, level] of [
    [15, 0],
    [40, 1],
    [31, 1],
    [28, 0],
  ]) {
    camera.position.set(494.5 + distance, 2, 355.25)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), level)
    assert.equal(lod.levels.filter((l) => l.object.visible).length, 1)
    const { children } = lod.levels[level].object
    assert.equal(children.length, 1)
    const skin = children[0]
    assert.ok(!skin.castShadow && skin.receiveShadow)
    assert.ok(skin.geometry.index.count / 3 <= (level ? 390 : 720))
    skin.geometry.computeBoundingBox()
    near(skin.geometry.boundingBox.max.y, 4.02)
    near(top(494.5, 352), 4.02)
    assert.equal(floor(499.8, 352, 0.55), null)
  }
})
