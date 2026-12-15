import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { clearForProp, nearby, route } from '../src/route.js'
import { eastOne } from '../src/sites/E01-E01/model.js'
import { E01, ground } from '../src/sites/E01-E01/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function fixture() {
  const scene = new Group()
  const trees = []
  const cutaway = eastOne(scene, (type, x, z) => {
    if (type < 2 && clearForProp(x, z, 0)) trees.push([x, z])
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  function hit(start, direction) {
    return new Raycaster(new Vector3(...start), new Vector3(...direction))
      .intersectObject(scene, true)
      .find(({ object }) => object.visible)
  }
  const height = (x, z) => hit([x, 10, z], [0, -1, 0])?.point.y
  return { scene, walk, cutaway, trees, hit, height }
}

function near(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)
}

test('E01 has one low roof and a separate west-falling store above the apron', () => {
  const { scene, trees, height } = fixture()
  assert.equal(groundPlans.E01, E01)
  assert.equal(coreViews.E01, undefined)
  for (const [x, z] of [
    [1693, 386],
    [1695, 400],
    [1697, 412],
  ])
    near(height(x, z), 4.2)
  near(height(1685.8, 387.2), 2.61)
  near(height(1689.25, 387.45), 3.37)
  assert.ok(height(1687, 389.8) > 2.5)
  assert.ok(height(1687, 391) < 0.1)
  for (const [x, z] of trees) assert.equal(height(x, z), undefined, 'tree through roof at ' + [x, z])
  assert.ok(trees.some(([, z]) => z < 384) && trees.some(([x]) => x > 1701) && trees.some(([, z]) => z > 416))
  const [shell] = scene.children.filter((m) => m.visible)
  assert.ok(shell.geometry.index.count / 3 < 300)
  assert.equal(shell.material.map, null)
})

test('E01 leaves and jambs agree with the walking map on three elevations', () => {
  const { walk, hit } = fixture()
  // Two west closures, the south-facing store and a single east leaf.
  for (const [u, v, dx, dz, width, inset, head] of [
    [-4.62, -3.1, -1, 0, 1.18, 0.12, 2.18],
    [-4.62, -0.1, -1, 0, 3.76, 0.2, 3.06],
    [-6.79, -9.62, 0, 1, 3.52, 0.16, 2.18],
    [4.62, -3.02, 1, 0, 1.18, 0.12, 2.18],
  ]) {
    const point = (out, side = 0) => ground(u + out * dx + side * dz, v + out * dz - side * dx)
    const [a, b] = point(0)
    const [x, z] = point(1)
    const depth = (side, y) => {
      const [X, Z] = point(1, side)
      return hit([X, y, Z], [a - x, 0, b - z])?.distance
    }
    for (const k of [-1, 1]) {
      near(depth(k * (width / 2 - 0.06), 1.45), 1 + inset)
      near(depth(k * (width / 2 + 0.15), 1.45), 1)
      assert.equal(walk.floor(...point(0.34, k * (width / 2 + 0.15))), null)
    }
    near(depth(0, head + 0.42), 1)
    assert.equal(walk.floor(...point(0.43 - inset)), 0)
    assert.equal(walk.floor(...point(0.37 - inset)), null)
    assert.equal(walk.floor(...point(-0.5)), null)
    const angle = Math.atan2(a - x, b - z)
    assert.ok(walk.cameraDistance({ x, y: 0, z }, angle + Math.PI, 4, 2.55) < 1.3)
  }
})

test('E01 continuous apron, clear east exit and two-way parking walk', () => {
  const { walk, height } = fixture()
  const paths = [
    [
      [1664.6, 415.5],
      [1674.3, 415.5],
      [1678, 409],
      [1679, 402],
      [1686, 402],
      [1688.7, 396.5],
      [1689.68, 396.43],
    ],
    [
      [1681, 402],
      [1687.55, 402],
      [1687.8, 390.85],
    ],
    [
      [1715.05, 393],
      [1707, 393],
      [1704.1, 396.1],
      [1700.4, 396.05],
    ],
  ]
  for (const points of paths)
    for (const path of [points, points.toReversed()]) {
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
    }
  for (const z of [399.25, 401.92, 404.57]) near(height(1681.04, z), 0.052)
  for (const z of [398.95, 404.9]) assert.equal(height(1681.04, z), undefined)
  for (let z = 391; z < 412; z += 0.35)
    for (const x of [1686.6, 1687.9, 1689.15]) {
      near(height(x, z), 0.052)
      assert.equal(walk.floor(x, z), 0)
    }
  for (let i = 0; i < 6; i++) {
    const p = ground(-11.36, -8.15 + i * 0.97)
    assert.equal(walk.floor(...p), null)
    assert.ok(height(...p) > 0.8)
    assert.equal(onStreet(...p), false)
  }
})

test('E01 both drive directions clear the turns and reach surface parking', () => {
  const { height, walk } = fixture()
  const spot = nearby(1664.5, 416.15, true, 8)
  assert.ok(spot)
  assert.ok(walk.exit(spot))
  for (const points of [
    [
      [1677.6, 385],
      [1677.75, 397],
      [1678.2, 399],
      [1679.5, 400.65],
      [1681, 401.55],
      [1683, 401.95],
      [1687.4, 401.95],
    ],
    [
      [1677.3, 380],
      [1677.6, 391],
      [1678, 402],
      [1678.25, 408.9],
      [1679, 412.5],
      [1681, 416.8],
      [1685, 421.8],
      [1688.5, 423.7],
      [1693, 424.7],
      [1707, 425],
    ],
    [
      [1664.6, 416.25],
      [1673, 416.25],
      [1675.7, 415.9],
      [1677.6, 414.25],
      [1678.3, 411.75],
      [1678, 405],
    ],
  ])
    for (const path of [route(points), route(points.toReversed())]) {
      const samples = Math.ceil(path.length / 0.15)
      for (let i = 0; i <= samples; i++) {
        const { x, z, angle } = path.sample((i * path.length) / samples)
        assert.equal(floorAt(x, z, 0), 0)
        assert.equal(nearby(x, z, false, 2.25), null)
        const c = Math.cos(angle),
          s = Math.sin(angle)
        for (const u of [-carWidth / 2, carWidth / 2])
          for (const v of [-carLength / 2, 0, carLength / 2]) {
            const X = x + u * c + v * s,
              Z = z - u * s + v * c
            // Shared drivable centers stop before the wall. Check the bumper
            // against the physical concrete beyond that limit.
            if (X > 1688 && Z > 399 && Z < 405) {
              near(height(X, Z), 0.052)
              assert.equal(walk.floor(X, Z), 0)
            } else assert.ok(onStreet(X, Z), 'off pavement at ' + [X, Z])
          }
      }
    }
})

test('E01 roof clears both outbound cameras without opening the building', () => {
  const { cutaway, height, walk } = fixture()
  const player = { x: 1687.7, z: 401.95, y: 0 }
  for (const chase of [0, 1])
    for (const zoom of [1.08, 1.62 - 0.39 * chase]) {
      const d = (13 - 3.4 * chase) * zoom,
        y = (11.55 - 8.02 * chase) * zoom
      cutaway({ x: player.x + d, z: player.z, y }, player)
      near(height(1695, 402), 0.052)
      near(height(1685, 402), 0.052)
      assert.ok(height(...ground(-11.36, -8.15)) > 0.8)
      assert.equal(walk.floor(1691, 402), null)
      cutaway({ x: player.x - d, z: player.z, y }, player)
      near(height(1695, 402), 4.2)
    }
  cutaway({ x: 1695, z: 402, y: 22 }, { x: 1678, z: 402, y: 0 })
  near(height(1695, 402), 4.2)
})
