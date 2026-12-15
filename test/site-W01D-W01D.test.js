import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { glasshouse } from '../src/sites/W01D-W01D/model.js'
import { W01D } from '../src/sites/W01D-W01D/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
glasshouse(model)
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
const axes = [272.04, 281.22, 290.4]

function hit(start, direction) {
  return new Raycaster(new Vector3(...start), new Vector3(...direction)).intersectObject(model, true)[0]
}
const down = (x, z, y = 9) => hit([x, y, z], [0, -1, 0])
function near(value, goal, tol = 0.04) {
  assert.ok(Math.abs(value - goal) < tol, value + ' vs ' + goal)
}

test('W01D has three low round bows west of Sculpture and its own collision ring', () => {
  assert.equal(groundPlans.W01D, W01D)
  assert.equal(coreViews.W01D, undefined)
  assert.equal(W01D.length, 1)
  const [[a, b, c]] = W01D
  near((b[1] - a[1]) * (c[0] - b[0]), 11926 * 0.3048 ** 2, 10)
  for (const z of [961.4, 985.42]) {
    for (const x of axes) {
      near(down(x, z).point.y, z < 970 ? 4.82 : 4.76, 0.1)
      for (const direction of [-1, 1]) {
        near(down(x + 2.5 * direction, z).point.y, 4.2, 0.13)
        near(down(x + 3.5 * direction, z).point.y, 3.58, 0.13)
      }
    }
    for (const x of [267.45, 276.6, 285.83, 295]) near(down(x, z).point.y, 2.72, 0.1)
  }
  for (const [x, z] of [
    [266.8, 964],
    [295.5, 977],
    [280, 951.6],
    [275, 993.9],
  ])
    assert.equal(down(x, z), undefined)
})

test('the two dark pitches are aligned across the bows, with continuous side screens', () => {
  for (const x of axes) {
    const sample = (z) => {
      const { object, face, uv } = down(x, z)
      return { light: object.geometry.attributes.color.getY(face.a), u: uv.x }
    }
    const light = sample(966.9).light
    for (const z of [967.6, 969.2, 970.95]) {
      assert.ok(sample(z).light < light * 0.18)
      assert.equal(walk.floor(x, z), null)
    }
    near(sample(971.35).light, light)
    near(sample(992.9).u - sample(952.95).u, 21.71, 0.05)
  }
  for (const [x, side] of [
    [267.45, -1],
    [295, 1],
  ]) {
    for (const z of [955, 969.3, 979, 992]) {
      near(hit([x + side, 1.4, z], [-side, 0, 0]).distance, 1, 0.07)
      assert.equal(walk.floor(x + side * 0.32, z), null)
      assert.equal(walk.floor(x + side * 0.61, z), 0)
    }
  }
})

test('six closed end stations have paired leaves, recessed faces, low sills and high projecting hoods', () => {
  for (const [z, side] of [
    [952.7, -1],
    [993.18, 1],
  ]) {
    for (const x of axes) {
      const depth = (dx, y) => 2 - hit([x + dx, y, z + side * 2], [0, 0, -side]).distance
      near(depth(0, 3.52), 0.76)
      near(depth(0.95, 3.52), 0)
      near(down(x, z + side * 0.51).point.y, side > 0 ? 4.03 : 3.95, 0.08)
      near(down(x, z + side * 0.48, 1).point.y, 0.08)
      assert.equal(down(x, z + side * 0.65, 1), undefined)
      for (const sign of [-1, 1]) {
        const leaf = depth(sign * 0.7, 1.3)
        near(leaf, 0.07, 0.015)
        assert.ok(depth(sign * 1.51, 1.3) - leaf > 0.05)
        assert.ok(depth(sign * 0.7, 2.51) - leaf > 0.1)
        near(depth(sign * 1.72, 1.3), 0)
        assert.equal(walk.floor(x + sign * 0.7, z + 0.35 * side), null)
        assert.equal(walk.floor(x + sign * 0.7, z + 0.54 * side), 0)
      }
      const player = { x, y: 0, z: z + side * 0.75 }
      const forward = side < 0 ? 0 : Math.PI
      assert.ok(walk.cameraDistance(player, forward + Math.PI, 4, 2.55) < 0.7)
      assert.equal(walk.cameraDistance(player, forward, 5.65, 2.55), 5.65)
      for (const aspect of [390 / 844, 844 / 390]) {
        const camera = new PerspectiveCamera(58, aspect, 0.18, 420)
        camera.position.set(x, 1.72, z + side * 6.65)
        camera.lookAt(x, 2, z)
        camera.updateMatrixWorld()
        for (const [dx, y] of [
          [-1.5, 0.1],
          [1.5, 0.1],
          [0, 4.03],
        ]) {
          const p = new Vector3(x + dx, y, z).project(camera)
          assert.ok(Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.96 && Math.abs(p.z) < 1)
        }
      }
    }
  }
})

function cross(points, mode = 'walk', drive) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode, points: path }, walk.floor, drive), null)
}

test('both aprons, the east lane and the field edge stay clear up to the sills', () => {
  for (const offset of [-0.5, 0.5]) {
    const lane = 296.6 + offset
    cross([
      [lane, 949.9],
      [lane, 995.6],
    ])
    cross([
      [266.62, 956],
      [266.62, 991],
    ])
    for (const x of axes) {
      cross([
        [307, 960.4],
        [lane, 960.4],
        [lane, 949.9],
        [x + offset, 949.9],
        [x + offset, 952],
      ])
      cross([
        [311, 995.4],
        [lane, 995.6],
        [x + offset, 995.6],
        [x + offset, 993.9],
      ])
    }
  }
})

test('the north drive and south lot turn clear the full car, with space to exit', () => {
  function sweep(x, z, y, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    if (nearby(x, z, false, 2.25)) return null
    for (const along of [-0.5, -0.25, 0, 0.25, 0.5]) {
      for (const side of [-0.5, 0, 0.5]) {
        const u = x + along * carLength * s + side * carWidth * c
        const v = z + along * carLength * c - side * carWidth * s
        if (!onStreet(u, v) || nearby(u, v, false, 1.05)) return null
      }
    }
    return 0
  }
  cross(
    [
      [352, 960],
      [314, 960],
      [307, 960.5],
    ],
    'drive',
    sweep,
  )
  const bay = nearby(260.73, 1015.5, true, 0.25)
  assert.ok(bay)
  cross(
    [
      [267, 1038],
      [267, 1019.5],
      [266.7, 1017.9],
      [265.8, 1016.6],
      [264.4, 1015.7],
      [bay.x, bay.z],
    ],
    'drive',
    sweep,
  )
  const car = { ...bay, y: 0, angle: -Math.PI / 2 }
  const out = walk.exit(car)
  assert.ok(out && walk.floor(out.x, out.z, out.y, car) === 0)
})

test('covers share one small mipmapped texture and a single shadow caster', () => {
  const surfaces = model.children.filter((m) => m.material?.map)
  assert.equal(surfaces.length, 2)
  assert.equal(surfaces.filter((m) => m.castShadow).length, 1)
  assert.equal(surfaces[0].material.map, surfaces[1].material.map)
  assert.ok(surfaces[0].material.map.image.data.length <= 128 * 256 * 4)
  assert.ok(surfaces[0].material.map.generateMipmaps)
  let triangles = 0
  model.traverse((m) => {
    if (m.isMesh) triangles += (m.geometry.index.count / 3) * (m.count || 1)
  })
  assert.ok(triangles <= 1400)
})
