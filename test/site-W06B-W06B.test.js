import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import edges from '../src/sites/W06B-W06B/edges.json' with { type: 'json' }
import { fourthDugout } from '../src/sites/W06B-W06B/model.js'
import { backs, corner, rail, returns, seats, W06B } from '../src/sites/W06B-W06B/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const group = new Group()
fourthDugout(group, () => assert.fail('Keep the approach and team walk clear of planting'))
batch(group)
group.updateMatrixWorld(true)
const walk = walkingMap(group)
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.005, a + ' vs ' + b)
const point = (x, y, z) => new Vector3(x, y, z)
const hit = (from, direction) => new Raycaster(from, direction).intersectObject(group, true)[0]
const height = (x, z, y = 5) => hit(point(x, y, z), point(0, -1, 0))?.point.y
function width(x, z, y) {
  const from = point(x, y, z)
  return hit(from, point(1, 0, 0)).distance + hit(from, point(-1, 0, 0)).distance
}
function cross(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('first base shelter has a shallow pale roof, raised rear cover and no extra map pin', () => {
  assert.equal(groundPlans.W06B, W06B)
  assert.equal(coreViews.W06B, undefined)
  assert.ok(!namedPlaces.some(([key]) => key === 'W06B'))
  for (const x of [293.31, 305.9, 318.49]) {
    near(height(x, 410.11), 2.98)
    near(height(x, 412.26), 2.98)
    near(height(x, 412.3), 3.12)
    near(height(x, 414.19), 3.12)
    assert.equal(height(x, 414.26), undefined)
    assert.equal(onStreet(x, 411.5), false)
  }
  for (const x of [293.29, 318.51]) assert.equal(height(x, 411.5), undefined)
  const solids = group.children.filter((o) => o.isInstancedMesh)
  assert.equal(solids.length, 1)
  assert.ok(solids[0].count <= 19)
  assert.equal(group.children.length, 2)
  const net = hit(point(310, 1.7, 409), point(0, 0, 1))
  near(net.point.z, 410.25)
  assert.ok(net.object.material.transparent && net.object.material.map.generateMipmaps)
  near(height(310, 410.25, 2), 1.07)
  near(height(310, 412.52, 2), 0.56)
  near(height(310, 411.5, 2), 0.07)
})

test('padded front, returns, benches and wall block shoulders while both end bays open to the field', () => {
  assert.deepEqual(W06B, [])
  const empty = walkingMap()
  for (const ring of [...returns, ...backs, ...seats, rail, corner]) {
    const [[x, z], , [u, v]] = ring
    assert.equal(empty.floor((x + u) / 2, (z + v) / 2), 0)
    assert.equal(walk.floor((x + u) / 2, (z + v) / 2), null)
    // Probe from below to distinguish each solid from the floor and high canopy.
    const hits = new Raycaster(point((x + u) / 2, -0.2, (z + v) / 2), point(0, 1, 0)).intersectObject(
      group,
      true,
    )
    assert.ok(hits.some(({ point }) => point.y >= -0.001 && point.y < 0.5))
  }
  for (const x of [294.49, 317.31]) {
    near(width(x, 410.25, 0.8), 2.02)
    near(hit(point(x, 1.75, 410.25), point(0, 1, 0)).point.y, 2.54)
    near(hit(point(x, 1.75, 408), point(0, 0, 1)).point.z, 412.79)
    assert.equal(walk.floor(x, 412.45), null)
    assert.equal(walk.floor(x, 412.32), 0)
  }
  for (const d of [-0.37, 0, 0.37])
    cross([
      [294.6 + d, 408.5],
      [294.6 + d, 411.55 + d],
      [317.4 + d, 411.55 + d],
      [317.4 + d, 408.5],
    ])
  for (const x of [295.15, 305.9, 316.65]) assert.equal(walk.floor(x, 410.25), null)
  assert.ok(walk.cameraDistance({ x: 305.9, y: 0, z: 411.5 }, 0, 5.65, 2.55) < 1.2)
  for (const x of [298, 315]) {
    assert.equal(walk.floor(x, 411.9), 0)
    assert.equal(walk.floor(x, 412.02), null)
    assert.equal(walk.floor(x, 413.3), null)
    assert.ok(walk.cameraDistance({ x, y: 0, z: 411.6 }, Math.PI, 5.65, 2.55) < 1)
  }
})

test('gate and rear threshold meet the two W06H walks with a continuous level crossing', () => {
  const [gate, rear] = edges
  for (const e of edges) {
    assert.equal(e.owner, 'W06H-SC')
    assert.equal(e.kind, 'sidewalk')
    assert.equal(e.heading, 180)
  }
  assert.equal(gate.id, 'sc-south-dugout')
  assert.deepEqual(gate.point, [290.5, 0, 409.5])
  assert.equal(gate.width, 2.6)
  assert.equal(rear.id, 'sc-dugout-rear')
  assert.deepEqual(rear.point, [305.9, 0, 414.25])
  const [x, , z] = rear.point
  near(width(x, 412.9, 1.6), rear.width)
  near(height(x, z - 0.015, 1), 0.07)
  assert.equal(height(x, z + 0.015, 1), undefined)
  near(height(293.36, gate.point[2] + 0.05, 1.8), 1.07)
  for (const offset of [-0.48, 0, 0.48]) {
    cross([
      [x + offset, 411.45],
      [x + offset, z + 0.32],
      [294.8, z + 0.32],
      [290.5, z + 0.32],
    ])
    // Pass east of the grandstand stairs before spreading out at the gate.
    const gx = gate.point[0] + offset
    cross([
      [290.92 + offset, 417],
      [290.92 + offset, 414.2],
      [gx, 411.4],
      [gx, 408.55],
      [294.5, 408.55],
      [294.5, 411.5],
      [x, 411.5],
    ])
  }
  for (const x of [294.49, 317.31])
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(x, 1.72, 404.6)
      camera.lookAt(x, 1.4, 410.25)
      camera.updateMatrixWorld()
      for (const side of [-1.01, 1.01])
        for (const y of [0.07, 2.54]) {
          const v = point(x + side, y, 410.25).project(camera)
          assert.ok(Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1)
        }
    }
})

test('north and tennis lot turns stay on pavement, with a walk from each parked car to the gate', () => {
  for (const [turn, path] of [
    [
      [
        [319.53, 281.1],
        [311.05, 290.95],
        [309.9, 291.98],
        [308.48, 292.71],
        [306.93, 293.01],
        [305.39, 292.96],
        [303.91, 292.46],
        [302.6, 291.6],
      ],
      [
        [300, 300],
        [272, 323],
        [248, 340],
        [244, 382],
        [258, 414],
        [263, 428],
        [290.5, 428],
      ],
    ],
    [
      [
        [445, 482.5],
        [420, 482.5],
        [413, 482.5],
        [410.6, 482.8],
        [409, 483.6],
        [407.9, 485],
        [407.48, 486.5],
        [407.48, 488.49],
      ],
      [
        [405.53, 482],
        [399.5, 481.7],
        [378, 481.7],
        [376.7, 480.2],
        [376.7, 436.5],
        [290.5, 436.5],
      ],
    ],
  ]) {
    const drive = route(turn)
    for (let t = 0; t < drive.length; t += 0.15) {
      const { x, z, angle } = drive.sample(t)
      assert.equal(nearby(x, z, false, 2.25), null)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c))
    }
    const car = nearby(...turn.at(-1), true, 0.25)
    assert.ok(car)
    const exit = walk.exit(car)
    assert.ok(exit)
    cross([[exit.x, exit.z], ...path, [290.5, 408.5], [294.5, 408.5], [294.5, 411.5]], car)
  }
})
