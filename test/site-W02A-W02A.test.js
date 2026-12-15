import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { westTwoA } from '../src/sites/W02A-W02A/model.js'
import { W02A } from '../src/sites/W02A-W02A/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
westTwoA(root, () => assert.fail('Planting belongs to the shared grounds'))
batch(root)
root.updateMatrixWorld()
const walk = walkingMap(root)
const approaches = [
  [359.28, 944.4, 0.9],
  [363.12, 944.28, 0.76],
]

function hit(from, direction, far = Infinity) {
  return new Raycaster(new Vector3(...from), new Vector3(...direction).normalize(), 0, far).intersectObject(
    root,
    true,
  )[0]?.point
}
function height(x, z, y = 6) {
  return hit([x, y, z], [0, -1, 0])?.y
}

test('W02A follows the later east–west roof and leaves the historical location clear', () => {
  assert.equal(groundPlans.W02A, W02A)
  assert.equal(coreViews.W02A, undefined)
  assert.ok(!namedPlaces.some(([id]) => id === 'W02A'))
  assert.equal(W02A.length, 1)
  const [nw, sw, se, ne] = W02A[0]
  assert.ok(Math.abs(ne[0] - nw[0] - 10.36) < 0.08)
  assert.ok(Math.abs(sw[1] - se[1] - 0.32) < 0.06)
  assert.ok(Math.abs(sw[1] - nw[1] - 2.48) < 0.08)
  for (const [x, z] of [
    [357.45, 945.7],
    [361, 945.56],
    [366.58, 945.42],
  ]) {
    const crown = height(x, z)
    assert.ok(Math.abs(crown - 2.73) < 0.06)
    for (const side of [-1, 1]) {
      const drop = crown - height(x, z + side * 1.18)
      assert.ok(drop > 0.022 && drop < 0.075)
      assert.equal(height(x, z + side * 1.55), undefined)
    }
  }
  for (const [x, z] of [
    [355, 945.6],
    [369.93, 943.36],
    [369.3, 945.25],
  ]) {
    assert.equal(height(x, z), undefined)
    assert.equal(walk.floor(x, z), 0)
  }
  const draws = root.children.filter((o) => o.isMesh)
  assert.equal(draws.length, 1)
  assert.ok(draws[0].isInstancedMesh && draws[0].count <= 45)
  assert.equal(draws[0].material.map, null)
})

test('the collision ring stops walkers at all four visible walls and redirects a tap inside', () => {
  for (const [i, [x, z]] of W02A[0].entries()) {
    const [u, v] = W02A[0][(i + 1) % 4]
    const length = Math.hypot(u - x, v - z),
      dx = (z - v) / length,
      dz = (u - x) / length
    const offset = (d) => [(x + u) / 2 + d * dx, (z + v) / 2 + d * dz]
    const [a, b] = offset(1)
    const face = hit([a, 1.34, b], [-dx, 0, -dz])
    assert.ok(Math.abs(Math.hypot(a - face.x, b - face.z) - 1) < 0.04)
    assert.equal(walk.floor(...offset(0.35)), null)
    assert.equal(walk.floor(...offset(0.48)), 0)
  }
  assert.equal(walk.floor(361.92, 945.56), null)
  const p = walk.landing(361.92, 945.56)
  assert.ok(p && walk.floor(p.x, p.z) === 0)
})

test('both closed pairs are recessed and legible on approach in either phone orientation', () => {
  for (const [x, z, half] of approaches) {
    const depth = (u) => hit([u, 1.36, 941], [0, 0, 1]).z
    for (const s of [-1, 1]) {
      const leaf = depth(x + (s * half) / 2)
      assert.ok(leaf - depth(x + s * (half + 0.03)) > 0.08)
      assert.ok(depth(x) - leaf > 0.025)
      assert.ok(Math.abs(height(x + (s * half) / 2, z - 0.24, 1) - 0.125) < 0.01)
    }
    const p = { x, z: z - 0.74, y: 0, angle: 0 }
    for (let i = 0; i < 12; i++) walk.move(p, null, 0.08)
    assert.ok(z - p.z >= 0.39 && z - p.z < 0.5)
    for (const [back, eye] of [
      [5.65, 2.55],
      [8, 5.6],
    ]) {
      assert.equal(walk.cameraDistance(p, 0, back, eye), back)
      assert.ok(walk.cameraDistance(p, Math.PI, back, eye) < 1)
      for (const aspect of [390 / 844, 844 / 390]) {
        const cam = new PerspectiveCamera(52, aspect, 0.18, 420)
        cam.position.set(x, eye, p.z - back)
        cam.lookAt(x, 1.35, p.z + 0.3 * back)
        cam.updateMatrixWorld()
        const dir = new Vector3(x, 1.4, z - 0.04).sub(cam.position)
        assert.equal(hit(cam.position.toArray(), dir.toArray(), dir.length()), undefined)
        for (const side of [-half, half])
          for (const y of [0.125, 2.23]) {
            const v = new Vector3(x + side, y, z).project(cam)
            assert.ok(Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98 && Math.abs(v.z) < 1)
          }
      }
    }
  }
})

test('parking, both apron approaches and the W01A walk remain connected', () => {
  const bay = nearby(368.64, 928.72, true, 0.25)
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  for (const [x, z] of approaches) {
    for (const points of [
      [
        [exit.x, exit.z],
        [369, 935],
        [362, 941],
        [x, z - 0.75],
      ],
      [
        [379, 937],
        [374, 941],
        [366.9, 942.3],
        [x, z - 0.75],
      ],
      [
        [333.78, 948.62],
        [339.3, 945.2],
        [347, 943.6],
        [351, 939],
        [356, 941],
        [x, z - 0.75],
      ],
    ])
      for (const path of [points, points.toReversed()])
        assert.equal(
          trace({ mode: 'walk', points: path }, (u, v, y) => walk.floor(u, v, y, bay)),
          null,
        )
  }
})

test('the north turn and parking maneuver clear the shed at both drive camera heights', () => {
  for (const points of [
    [
      [375.6, 918],
      [375.6, 930],
      [374, 933.5],
      [370, 935],
      [352, 935],
      [348, 937.1],
      [344.5, 940.3],
    ],
    [
      [375.6, 913],
      [375.6, 924.2],
      [375, 926.4],
      [373.5, 928.1],
      [371, 928.65],
      [368.64, 928.72],
    ],
  ]) {
    const path = route(points)
    for (let i = 0; i <= Math.ceil(path.length * 10); i++) {
      const { x, z, angle } = path.sample(i / 10)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, carLength / 2]) {
          const a = x + c * dx + s * dz,
            b = z - s * dx + c * dz
          assert.ok(onStreet(a, b))
          assert.equal(height(a, b), undefined)
        }
      for (const view of [0, 1])
        for (const zoom of [1.08, 1.62 - view * 0.39])
          for (const sign of [-1, 1]) {
            const back = (13 - view * 3.4) * zoom,
              rise = (11.55 - view * 8.02) * zoom - 1
            assert.equal(
              hit([x, 1, z], [sign * s * back, rise, sign * c * back], Math.hypot(back, rise)),
              undefined,
            )
          }
    }
  }
})
