import assert from 'node:assert/strict'
import test from 'node:test'
import { Color, Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import edges from '../src/sites/W06C-W06C/edges.json' with { type: 'json' }
import { pressBox } from '../src/sites/W06C-W06C/model.js'
import { W06C } from '../src/sites/W06C-W06C/plan.js'

// Use the stand reservation independently of the model transform.
function point(u, v) {
  return [275.5 + (v - u) / Math.SQRT2, 410 - (v + u) / Math.SQRT2]
}

function boothScene() {
  const root = new Group()
  pressBox(root)
  batch(root)
  root.updateMatrixWorld(true)
  return root
}

test('W06C fits below the deck and faces home plate with a divided right sash', () => {
  const root = boothScene()
  const ray = (u, y, v, direction) => {
    const [x, z] = point(u, v)
    const hit = new Raycaster(new Vector3(x, y, z), direction.normalize()).intersectObject(root)[0]
    assert.ok(hit)
    return hit.distance
  }
  const field = (u, y) => ray(u, y, 3, new Vector3(-1, 0, 1))
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, String(actual))
  for (const u of [-2.8, 0, 2.8]) near(ray(u, 3, 0, new Vector3(0, -1, 0)), 0.4)
  for (const u of [-2.6, 2.6]) near(field(u, 1.58), 1.84)
  for (const u of [-1.9, 0, 1.9]) near(field(u, 1.35), 1.96)
  for (const u of [-1.34, 1.36]) assert.ok(field(u, 1.35) < 1.86)
  near(field(-1.9, 1.58), 1.96)
  near(field(1.9, 1.58), 1.825)
  near(field(0, 1.05), 1.72)
  near(ray(1.88, 1.2, -3, new Vector3(1, 0, -1)), 1.7725)
  assert.equal(groundPlans.W06C, W06C)
  assert.equal(coreViews.W06C, undefined)
  assert.equal(W06C.length, 1)
  assert.deepEqual(W06C[0], [point(-2.88, -1.16), point(-2.88, 1.16), point(2.88, 1.16), point(2.88, -1.16)])
})

test('The field camera sees the full window above the SC backstop pad', () => {
  const root = boothScene()
  const position = (u, y, v) => {
    const [x, z] = point(u, v)
    return new Vector3(x, y, z)
  }
  // Center crop of FIU's April 2026 view, with the eye near the circle.
  const camera = new PerspectiveCamera(38.9, 16 / 9, 0.18, 420)
  camera.position.copy(position(-1.5, 1.55, 23.16))
  camera.lookAt(position(-0.07, 2.23, 1.16))
  camera.updateMatrixWorld()
  const ray = new Raycaster()
  const color = new Color()
  function rail(x, y) {
    ray.setFromCamera(new Vector2(x / 640 - 1, 1 - y / 360), camera)
    const hit = ray.intersectObject(root)[0]
    if (!hit) return false
    hit.object.getColorAt(hit.instanceId, color)
    if (color.r < 0.6) return false
    // Intersect the front pad running from (276,404.8) to (280.7,409.5).
    const { origin, direction } = ray.ray
    const distance = (128.8 - (origin.z - origin.x)) / (direction.z - direction.x)
    return origin.y + distance * direction.y > 1.07
  }
  const horizontal = Array.from({ length: 260 }, (_, i) => 510 + i).filter((x) => rail(x, 380))
  const vertical = Array.from({ length: 70 }, (_, i) => 355 + i).filter((y) => rail(640, y))
  assert.ok(Math.abs(horizontal.at(-1) - horizontal[0] - 223) < 10)
  assert.ok(Math.abs(vertical.at(-1) - vertical[0] - 52) < 6)
})

test('W06C blocks the closed box and keeps the shared rear approach clear', () => {
  const [join] = edges
  assert.equal(join.owner, 'W06H-SC')
  assert.equal(join.heading, 225)
  assert.equal(join.width, 1.5)
  const [x, z] = point(0, -2.4)
  assert.deepEqual(join.point, [+x.toFixed(3), 0, +z.toFixed(3)])

  // Before the SC builder lands, its legacy polygon covers the whole
  // stand. Isolate the booth for this fixture only on that base.
  const legacy = !groundPlans.SC
  if (legacy) groundPlans.SC = []
  let map
  try {
    map = walkingMap(boothScene())
  } finally {
    if (legacy) delete groundPlans.SC
  }
  for (const u of [-2.7, 0, 1.88, 2.7]) {
    for (const v of [-1.3, 0, 1.3]) assert.equal(map.floor(...point(u, v)), null)
  }
  for (const u of [-join.width / 2, 0, join.width / 2]) {
    const route = [point(u, -4), point(u, -2.4), point(u, -2), point(1.88, -2), point(1.88, -1.75)]
    for (const points of [route, route.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, map.floor), null)
  }
  assert.ok(map.cameraDistance({ x, y: 0, z }, -Math.PI / 4, 4, 2.6) < 1.3)
})
