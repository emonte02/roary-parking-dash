import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { drivable } from '../src/route.js'
import { apartmentGazebo } from '../src/sites/GZ8-GZ8/model.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
apartmentGazebo(root)
batch(root)
root.updateMatrixWorld(true)
const map = walkingMap(root)

function distance(origin, direction, far = 16) {
  const ray = new Raycaster(new Vector3(...origin), new Vector3(...direction).normalize(), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

function close(actual, expected, tolerance = 0.03) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`)
}

function point(a, r, shift = 0) {
  return [1565.61 + r * Math.cos(a) - shift * Math.sin(a), 474.01 + r * Math.sin(a) + shift * Math.cos(a)]
}

function walk(points) {
  for (const route of [points, points.toReversed()]) {
    const obstruction = trace({ mode: 'walk', points: route }, map.floor)
    assert.equal(obstruction, null, 'Blocked at ' + obstruction)
  }
}

test('GZ8 covers the county hexagon, with six sloped faces and no roof over the verge', () => {
  const height = ([x, z]) => 9 - distance([x, 9, z], [0, -1, 0])
  close(height([1565.61, 474.01]), 5.58)
  for (let i = 0; i < 6; i++) {
    const corner = (i * Math.PI) / 3
    const face = corner + Math.PI / 6
    close(height(point(corner, 7.74)), 3.39)
    close(height(point(face, 6.7)), 3.39)
    close(height(point(face, 3.38)), 4.48)
    assert.ok(height(point(face, 6.86)) < 0.1)
  }
  const { min, max } = new Box3().setFromObject(root)
  assert.ok(min.x >= 1556 && max.x <= 1575 && min.z >= 464 && max.z <= 483)
})

test('Each support and picnic set collides while all six sheltered crossings stay open', () => {
  assert.deepEqual(groundPlans.GZ8, [])
  for (let i = 0; i < 6; i++) {
    const corner = (i * Math.PI) / 3
    const face = corner + Math.PI / 6
    const [x, z] = point(corner, 7.44)
    assert.equal(map.floor(x, z), null)
    close(distance([1565.61, 1.7, 474.01], [Math.cos(corner), 0, Math.sin(corner)]), 7.29)
    if (i % 2 === 0) {
      for (const r of [4.52, 5.3, 6.08]) {
        const [u, v] = point(corner, r)
        assert.equal(map.floor(u, v), null)
        close(1 - distance([u, 1, v], [0, -1, 0]), r === 5.3 ? 0.8 : 0.49)
      }
    }
    for (const offset of [-0.7, 0, 0.7]) {
      walk([point(face, 7.6, offset), point(face, 1.5, offset), point(face, 0)])
    }
  }
})

test('The 1.5 m spur joins the NW walk to the apron at walking grade', () => {
  const [x, z] = [1557, 466.6]
  const angle = Math.atan2(4.35, 3.55)
  const link = (r, offset) => [
    x + r * Math.cos(angle) - offset * Math.sin(angle),
    z + r * Math.sin(angle) + offset * Math.cos(angle),
  ]
  for (const shift of [-0.7, 0, 0.7]) {
    walk([[1555, 464.6], link(0, shift), link(5.4, shift), [1565.61, 474.01]])
    for (let i = 1; i <= 56; i++) {
      const [u, v] = link(i / 10, shift)
      close(distance([u, 0.12, v], [0, -1, 0]), 0.12)
      assert.equal(drivable(u, v), false)
    }
  }
  for (const shift of [-0.8, 0.8]) {
    const [u, v] = link(1, shift)
    assert.equal(distance([u, 1, v], [0, -1, 0]), Infinity)
  }
})

test('High and chase cameras keep line of sight below the sloping roof', () => {
  for (let i = 0; i < 12; i++) {
    const bay = ((i + 0.5) * Math.PI) / 6
    for (const radius of [0, 2, 6.55, 7.8]) {
      const [x, z] = point(bay, radius)
      if (map.floor(x, z) === null) continue
      for (const [reach, height] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6
          const d = map.cameraDistance({ x, z, y: 0 }, a, reach, height)
          if (d <= 2.15) continue
          const dir = [-Math.sin(a), (height - 1.3) / reach, -Math.cos(a)]
          assert.equal(distance([x, 1.3, z], dir, d * Math.hypot(...dir)), Infinity)
        }
      }
    }
  }
})
