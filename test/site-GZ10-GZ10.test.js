import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, OrthographicCamera, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { drivable, nearby } from '../src/route.js'
import { gazeboTen } from '../src/sites/GZ10-GZ10/model.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth, parkingPose } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
gazeboTen(root)
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function distance(origin, direction, far = 12) {
  const ray = new Raycaster(new Vector3(...origin), new Vector3(...direction).normalize(), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}
function close(a, b, tol = 0.035) {
  assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`)
}
function height(x, z, y = 6) {
  return y - distance([x, y, z], [0, -1, 0])
}

test('PG3 north shelter covers a short ridge, four hips and only its own pad', () => {
  assert.deepEqual(groundPlans.GZ10, [])
  for (const z of [332.1, 333.25, 334.4]) close(height(507.36, z), 3.54)
  for (const [x, z, h] of [
    [504.88, 333.25, 2.75],
    [509.85, 333.25, 2.75],
    [507.36, 329.56, 2.76],
    [507.36, 336.94, 2.76],
    [505.84, 330.49, 3.05],
    [508.84, 330.49, 3.05],
    [505.84, 336, 3.05],
    [508.84, 336, 3.05],
  ])
    close(height(x, z), h)
  for (const [x, z] of [
    [504.65, 333.25],
    [510.08, 333.25],
    [507.36, 329.32],
    [507.36, 337.2],
    [507.2, 355.1],
  ])
    assert.equal(height(x, z), -Infinity)
  close(distance([507.36, 1.3, 333.25], [0, 1, 0]), 2.1)
  close(height(507.36, 336.91, 1), 0.015)
})

test('Every post and both picnic sets stop walkers, with the through aisles open', () => {
  for (const x of [505.23, 509.49])
    for (const z of [329.9, 336.6]) {
      assert.equal(walk.floor(x, z), null)
      close(distance([x - 1, 1.6, z], [1, 0, 0]), 0.905)
      assert.equal(walk.floor(x - 0.54, z), 0)
    }
  for (const center of [331.55, 334.95]) {
    for (const dz of [-0.78, 0, 0.78])
      for (const x of [506.55, 507.36, 508.17]) {
        close(height(x, center + dz, 1), dz === 0 ? 0.79 : 0.49)
        assert.equal(walk.floor(x, center + dz), null)
      }
  }
  for (const shift of [-0.12, 0, 0.12])
    for (const x of [505.9, 508.82])
      clear([
        [x + shift, 328.8],
        [x + shift, 337.45],
      ])
  for (const z of [332.95, 333.25, 333.55])
    clear([
      [502.7, 334],
      [505, z],
      [511, z],
    ])
  for (const [x, z] of [
    [502.7, 334],
    [507, 341],
    [507.36, 333.25],
  ])
    assert.equal(drivable(x, z), false)
})

function clear(points, car) {
  for (const path of [points, points.toReversed()]) {
    const at = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(at, null, 'Obstruction at ' + at)
  }
}

test('Panther parking approach and the walk around its north end reach the south spur', () => {
  const pg3 = garages.find((g) => g.name === 'PG3')
  const arrival = landingAt(574, 339, 'PG3 - Panther Garage')
  const bay = openGarageBay(pg3, arrival)
  assert.ok(bay.target && bay.open)
  const drive = (x, z, y, heading) =>
    fitsGarage(x, z, heading, y) && !nearby(x, z, false, 2.25) ? floorAt(x, z, y) : null
  const points = [
    [641, 307],
    [627, 307],
    [575, 307],
  ]
  for (const route of [points, points.toReversed()])
    assert.equal(trace({ mode: 'drive', points: route }, null, drive), null)
  // Check the swing into the target space against the garage's occupied
  // bays, then leave the car in the aisle as Free Drive does after Park.
  for (let i = 0; i <= 60; i++) {
    const p = parkingPose(arrival, bay, bay.angle, i / 60, { x: bay.aimX, z: bay.aimZ })
    const c = Math.cos(p.angle),
      s = Math.sin(p.angle)
    for (const side of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2]) {
        assert.equal(walk.floor(p.x + c * side + s * end, p.z - s * side + c * end), pg3.y)
      }
  }
  const exit = walk.exit(arrival)
  assert.ok(exit)
  clear(
    [
      [exit.x, exit.z],
      [580, exit.z],
      [582, 307],
      [629.6, 307],
      [629.6, 296],
      [522, 296],
      [522, 344.3],
      [507.02, 344.3],
      [507.15, 337.1],
      [505.85, 336.1],
      [505.85, 333.25],
      [508.86, 333.25],
      [508.86, 330.4],
      [507.36, 328.5],
    ],
    arrival,
  )
})

test('Both follow cameras stop before a support, beam or sloping soffit', () => {
  for (const [x, z] of [
    [507.36, 333.25],
    [505.9, 331.55],
    [508.82, 335],
    [507.25, 337.7],
    [503.8, 334],
  ]) {
    for (const [reach, height] of [
      [8, 5.6],
      [5.65, 2.55],
    ])
      for (let i = 0; i < 32; i++) {
        const angle = (i * Math.PI) / 16
        const d = walk.cameraDistance({ x, y: 0, z }, angle, reach, height)
        if (d <= 2.15) continue
        const dir = [-Math.sin(angle), (height - 1.3) / reach, -Math.cos(angle)]
        assert.equal(distance([x, 1.3, z], dir, d * Math.hypot(...dir)), Infinity)
      }
  }
})

test('Raised and walking views preserve visible surfaces and restore the full shadow mesh', () => {
  assert.equal(root.children.length, 1)
  const mesh = root.children[0],
    geo = mesh.geometry
  const original = geo.index
  assert.equal(mesh.material.map, null)
  for (const [x, y, z, limit, ortho] of [
    [507.36, 240, 333.25, 10, true],
    // An inclined near plane cuts through the roof and exposes the rail.
    [507.36, 3.54, 336.25, 150, true],
    [514.6, 9.6, 341.2, 37],
    [507.1, 1.67, 343.8, 130],
    [502.65, 1.7, 333.95, 150],
  ]) {
    const camera = ortho
      ? new OrthographicCamera(-5, 5, 5, -5, 0.1, 300)
      : new PerspectiveCamera(56, 1, 0.1, 100)
    camera.position.set(x, y, z)
    if (y > 200) camera.up.set(0, 0, -1)
    camera.lookAt(507.36, 1.6, 333.25)
    camera.updateMatrixWorld()
    const ray = new Raycaster()
    function samples() {
      const hits = []
      for (let u = -9; u <= 9; u++)
        for (let v = -9; v <= 9; v++) {
          ray.setFromCamera({ x: u / 10, y: v / 10 }, camera)
          hits.push(ray.intersectObject(mesh)[0]?.distance)
        }
      return hits
    }
    const before = samples()
    assert.ok(before.some(Number.isFinite))
    mesh.onBeforeRender(null, null, camera)
    assert.ok(geo.drawRange.count / 3 <= limit)
    assert.deepEqual(samples(), before)
    mesh.onAfterRender()
    assert.equal(geo.index, original)
    assert.equal(geo.drawRange.count, Infinity)
  }
})
