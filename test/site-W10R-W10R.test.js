import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { rotcTrailer } from '../src/sites/W10R-W10R/model.js'
import { ground, W10R } from '../src/sites/W10R-W10R/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
rotcTrailer(model, () => assert.fail('Leave the verge to the shared planting pass'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
function near(value, expected, tolerance = 0.015) {
  assert.ok(Math.abs(value - expected) < tolerance, value + ' vs ' + expected)
}
function hit(x, y, z, dx, dy, dz) {
  const [a, b] = ground(x, z)
  const [c, d] = ground(x + dx, z + dz)
  const ray = new Raycaster(new Vector3(a, y, b), new Vector3(c - a, dy, d - b).normalize())
  return ray.intersectObject(model, true)[0]
}
const top = (x, z, h = 8) => hit(x, h, z, 0, -1, 0)?.point.y
function roundTrip(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null)
  }
}

test('W10R lies east of the walk with a low double pitch clear of the separate northern shed', () => {
  assert.equal(groundPlans.W10R, W10R)
  assert.equal(W10R.length, 1)
  const ring = W10R[0]
  near(Math.min(...ring.map((p) => p[0])), 204.33, 0.06)
  near(Math.max(...ring.map((p) => p[0])), 211.87, 0.06)
  near(Math.min(...ring.map((p) => p[1])), 495.1, 0.06)
  near(Math.max(...ring.map((p) => p[1])), 513.62, 0.06)
  for (const z of [-9, 0, 9]) {
    near(top(0, z), 3.258)
    for (const side of [-1, 1]) {
      near(top(side * 1.86, z), 3.15)
      near(top(side * 3.71, z), 3.045)
      assert.equal(top(side * 3.78, z), undefined)
    }
  }
  for (const side of [-1, 1]) {
    assert.equal(top(0, side * 9.4), undefined)
    near(hit(1, 1.5, 10 * side, 0, 0, -side).distance, 0.82)
    assert.equal(walk.floor(...ground(1, side * 9.45)), null)
    assert.equal(walk.floor(...ground(1, side * 9.65)), 0)
  }
})

test('W10R has unequal sash widths and distinct openings on the walk and field elevations', () => {
  for (const [side, windows] of [
    [-1, [-8, -3, -1.15, 1.05, 2.9, 7.65]],
    [1, [-8, -5.3, -2.8, -0.5, 1.2, 4.3, 7.65]],
  ]) {
    const depth = (z, y = 1.52) => hit(side * 4.57, y, z, -side, 0, 0).distance
    for (const z of windows) {
      near(depth(z), 1.065)
      near(depth(z, 0.58), 1)
      near(depth(z, 2.5), 1)
      const wide = Math.abs(z) > 7 || (side === 1 && z === 4.3)
      near(depth(z + 0.37), wide ? 1.065 : 1)
      assert.equal(walk.floor(...ground(side * 3.8, z)), null)
    }
    let cuts = 0,
      inside = false
    for (let i = -89; i <= 89; i++) {
      const recessed = depth(i / 10) > 1.05
      if (recessed && !inside) cuts++
      inside = recessed
    }
    assert.equal(cuts, side === -1 ? 8 : 7)
  }
})

test('W10R west pads reach the walk, stop at each recessed leaf and keep the chase camera outside', () => {
  for (const [z, join] of [
    [-5.7, 0.64],
    [5.3, 1.31],
  ]) {
    const at = (out, side = 0) => ground(-3.57 - out, z + side)
    near(hit(-4.57, 1.42, z, 1, 0, 0).distance, 1.085)
    near(hit(-4.57, 1.42, z + 0.55, 1, 0, 0).distance, 1)
    near(top(-3.57 - join, z, 0.5), 0, 0.012)
    for (const dz of [-0.26, 0, 0.26]) {
      assert.ok(top(-3.92, z + dz, 0.5) > 0)
      roundTrip([at(1.8, dz), at(0.48, dz), at(0.35)])
    }
    assert.equal(walk.floor(...at(0.32)), 0)
    assert.equal(walk.floor(...at(0.3)), null)
    assert.equal(walk.floor(...at(0.32, 0.55)), null)
    const [x, v] = at(0.48)
    const player = { x, z: v, y: 0 }
    assert.ok(walk.cameraDistance(player, -Math.PI / 2, 5.65, 2.55) < 0.5)
    assert.equal(walk.cameraDistance(player, Math.PI / 2, 5.65, 2.55), 5.65)
    const camera = new PerspectiveCamera(59, 390 / 844, 0.18, 420)
    camera.position.set(198, 1.65, z < 0 ? 495.85 : 511.18)
    camera.lookAt(x, 1.25, v)
    camera.updateMatrixWorld()
    for (const y of [0.08, 2.22])
      for (const d of [-0.47, 0.47]) {
        const [px, pz] = at(-0.085, d)
        const q = new Vector3(px, y, pz).project(camera)
        assert.ok(Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && Math.abs(q.z) < 1)
      }
  }
  assert.equal(walk.floor(203.26, 514.28), null)
  roundTrip([
    [203, 508.9],
    [202.59, 511.9],
    [202.1, 514.9],
    [205, 515.15],
    [212.96, 515.02],
    [213.24, 509.8],
  ])
})

test('Lot 29 permits a swept turn, parking, exit and walks to both W10R doors', () => {
  const bay = nearby(193.66, 500.63, true, 4)
  assert.ok(bay)
  const parked = lotSpaces.filter((b) => !b.open && Math.hypot(b.x - 187, b.z - 511) < 36)
  function drive(x, z, y, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const side of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2]) {
        const u = x + c * side + s * end,
          v = z - s * side + c * end
        assert.ok(onStreet(u, v))
        for (const b of parked) {
          const dx = u - b.x,
            dz = v - b.z
          const cos = Math.cos(b.angle),
            sin = Math.sin(b.angle)
          assert.ok(
            Math.abs(dx * cos - dz * sin) >= carWidth / 2 || Math.abs(dx * sin + dz * cos) >= carLength / 2,
          )
        }
      }
    return floorAt(x, z, y)
  }
  const approach = [
    [186.7, 540],
    [186.7, 524],
    [186.5, bay.z + 11],
    [186.6, bay.z + 5.4],
    [187, bay.z + 3.57],
    [187.9, bay.z + 1.97],
    [189.2, bay.z + 0.75],
    [191, bay.z + 0.08],
    [bay.x, bay.z],
  ]
  for (const points of [approach, approach.toReversed()])
    assert.equal(trace({ mode: 'drive', points }, null, drive), null)
  const exit = walk.exit(bay)
  assert.ok(exit)
  const path = [
    [exit.x, exit.z],
    [197.7, bay.z],
    [198.3, 490.05],
    [201.85, 490.04],
    [202.55, 490.85],
    [202.73, 498.75],
  ]
  roundTrip([...path, [203.95, 498.75]], bay)
  roundTrip([...path, [203, 507.7], [203.1, 509.27], [204.19, 509.66]], bay)
})

test('W10R keeps one textured skin at a time and both pads at the distance transition', () => {
  const lod = model.children.find((o) => o.isLOD)
  const camera = new PerspectiveCamera()
  const material = lod.levels[0].object.children[0].material
  for (const [distance, index] of [
    [50, 0],
    [70, 1],
    [62, 1],
    [58, 0],
  ]) {
    camera.position.set(208 + distance, 1.7, 504)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), index)
    assert.equal(lod.levels.filter((l) => l.object.visible).length, 1)
    const skin = lod.levels[index].object.children[0]
    assert.equal(skin.material, material)
    assert.ok(skin.castShadow && skin.receiveShadow)
    const geo = skin.geometry
    assert.ok(geo.index.count / 3 <= (index ? 100 : 540))
    assert.equal(geo.attributes.uv.count, geo.attributes.position.count)
    geo.computeBoundingBox()
    near(geo.boundingBox.max.y, 3.258)
    for (const z of [-5.7, 5.3]) {
      near(hit(-4.57, 1.4, z, 1, 0, 0).distance, 1.085)
      const [x, v] = ground(-4.05, z)
      const ray = new Raycaster(new Vector3(x, 0.5, v), new Vector3(0, -1, 0))
      const hits = []
      // Check the actual visible geometry independently of the raycast
      // override used to avoid duplicate hits on the distance skin.
      Mesh.prototype.raycast.call(skin, ray, hits)
      assert.ok(hits.some((hit) => hit.point.y > 0))
    }
  }
})
