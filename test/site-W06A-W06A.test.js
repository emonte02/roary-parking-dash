import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import joins from '../src/sites/W06A-W06A/edges.json' with { type: 'json' }
import { thirdDugout } from '../src/sites/W06A-W06A/model.js'
import { W06A } from '../src/sites/W06A-W06A/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
thirdDugout(model, () => assert.fail('Leave planting to the shared west approach'))
batch(model)
model.updateMatrixWorld()
const walk = walkingMap(model)
const plan = walkingMap()

function ray(from, direction) {
  return new Raycaster(new Vector3(...from), new Vector3(...direction)).intersectObject(model, true)[0]?.point
}
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.015, actual + ' vs ' + expected)

test('W06A covers the expanded west sideline and stays clear of the shed, gate and stand', () => {
  assert.equal(groundPlans.W06A, W06A)
  assert.equal(coreViews.W06A, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W06A'))
  for (const z of [370.2, 381.5, 392.8]) {
    near(ray([274.4, 10, z], [0, -1, 0]).y, 3.04)
    near(ray([270, 2.9, z], [1, 0, 0]).x, 272.75)
    near(ray([278, 2.9, z], [-1, 0, 0]).x, 275.9)
  }
  for (const [x, z] of [
    [267, 389],
    [270, 381],
    [274, 369.9],
    [274, 393.1],
    [276, 395.5],
    [264, 399],
  ])
    assert.equal(ray([x, 10, z], [0, -1, 0]), undefined)
  assert.equal(onStreet(274, 385), false)
  const sheets = model.children.filter((o) => o.material?.map)
  assert.equal(sheets.length, 1)
  assert.ok(sheets[0].geometry.index.count / 3 <= 18)
  assert.ok(sheets[0].material.forceSinglePass)
})

test('six net bays have a continuous padded rail, two full-height gaps and a recessed bench', () => {
  let supports = 0,
    prev = false
  for (let i = 0; i <= 800; i++) {
    const z = 373.5 + i * 0.02
    const post = ray([276, 5, z], [0, -1, 0])?.y > 2.8
    if (post && !prev) supports++
    prev = post
  }
  assert.equal(supports, 7)
  near(ray([276.05, 2, 381], [0, -1, 0]).y, 1.3)
  near(ray([274.7, 1.65, 381], [-1, 0, 0]).x, 273.215)
  near(ray([274.7, 0.49, 381], [-1, 0, 0]).x, 273.72)
  for (const [x, z] of [
    [273.1, 381],
    [273.59, 385],
    [276, 381],
    [274, 371],
    [274, 391],
    [275, 392.8],
  ]) {
    assert.equal(walk.floor(x, z), null)
  }
  for (const [x, z] of [
    [273.1, 381],
    [274, 391],
    [275, 392.8],
  ])
    assert.equal(plan.floor(x, z), null)
  for (const z of [373.32, 389.42]) {
    near(ray([275.54, 1.5, z], [0, 1, 0]).y, 2.48)
    for (const y of [0.5, 1.7, 2.1]) assert.ok((ray([278, y, z], [-1, 0, 0])?.x ?? 0) < 274)
  }
  assert.ok(walk.cameraDistance({ x: 274.7, y: 0, z: 381 }, Math.PI / 2, 5.65, 2.55) < 1.5)
})

function cross(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'blocked at ' + blocked)
  }
}

test('W06H west gate, rear service aisle and both field openings admit a walking player', () => {
  const [gate] = joins
  assert.deepEqual(gate, {
    id: 'felsberg-west-gate',
    kind: 'gate',
    point: [276, 0, 395.5],
    width: 2.6,
    heading: 90,
    owner: 'W06H-SC',
  })
  // A height step between two thin sheets shows up as a strip of grass
  // from the service walk. Sample both contacts through the open bay.
  for (const [x, y] of [
    [272.01, 0.056],
    [275.99, 0.062],
  ]) {
    assert.ok(Math.abs(ray([x, 1, 373.32], [0, -1, 0]).y - y) < 0.001)
  }
  const [x, , z] = gate.point
  for (const sign of [-1, 0, 1]) {
    const offset = sign * (gate.width / 2 - 0.55)
    cross([
      [270, 387],
      [270, z],
      [x - 1.2, z],
      [x - 0.9, z + offset],
      [x, z + offset],
      [278, z + offset],
    ])
    const d = 0.22 * sign
    cross([
      [278, z],
      [278, 389.42 + d],
      [274.7 + d, 389.42 + d],
      [274.7 + d, 373.32 + d],
      [278, 373.32 + d],
    ])
    cross([
      [270, 373.32 + d],
      [278, 373.32 + d],
    ])
  }
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    for (const centre of [389.42, 373.32]) {
      camera.position.set(284.15, 2.55, centre)
      camera.lookAt(276.8, 1.35, centre)
      camera.updateMatrixWorld()
      for (const y of [0.08, 2.48])
        for (const dz of [-0.7, 0.7]) {
          const p = new Vector3(275.7, y, centre + dz).project(camera)
          assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && Math.abs(p.z) < 1)
        }
    }
  }
})

test('Snapper Creek turn and parking exit connect to the west aisle', () => {
  const bay = nearby(302.6, 291.6, true, 0.25)
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  cross(
    [
      [exit.x, exit.z],
      [296, 298.5],
      [286, 291],
      [280.2, 296.5],
      [267, 312],
      [252.2, 330],
      [249.6, 340],
      [254, 346],
      [266, 353],
      [270, 360],
      [270, 395.5],
      [278, 395.5],
    ],
    bay,
  )
  const points = [
    [305, 257],
    [284.3, 280.9],
    [282.7, 283.8],
    [282.7, 286.4],
    [283.8, 288.9],
    [286.2, 291.4],
    [294, 298],
    [298, 300.4],
    [300.6, 300.7],
    [303.4, 299.6],
    [305, 298],
    [312, 289.7],
    [322.8, 277.2],
  ]
  for (const path of [points, points.toReversed()]) {
    const hit = trace({ mode: 'drive', points: path }, null, (x, z, y, angle) => {
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          if (!onStreet(x + u * c + v * s, z - u * s + v * c)) return null
      return nearby(x, z, false, 2.25) ? null : 0
    })
    assert.equal(hit, null)
  }
})
