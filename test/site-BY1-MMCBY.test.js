import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Raycaster, Scene, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fixedBatches } from '../src/render-bounds.js'
import { clearForProp, nearby, route } from '../src/route.js'
import { boatYard } from '../src/sites/BY1-MMCBY/model.js'
import { namedPlaces } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const scene = new Scene()
const plants = []
// Only the shared chain-link texture needs a browser drawing context.
const previous = globalThis.document
try {
  const ctx = { beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillRect() {} }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  boatYard(scene, (...item) => plants.push(item))
} finally {
  if (previous === undefined) delete globalThis.document
  else globalThis.document = previous
}
batch(scene)
scene.updateMatrixWorld(true)
const walk = walkingMap(scene)
const hit = (origin, direction, length) =>
  new Raycaster(new Vector3(...origin), direction.clone().normalize(), 0, length).intersectObject(
    scene,
    true,
  )[0]
const top = (x, z) => hit([x, 6, z], new Vector3(0, -1, 0), 6)?.point.y

test('BY1 is an open site with three rows of individual hulls and no new arrival', () => {
  assert.deepEqual(groundPlans.MMCBY, [])
  assert.equal(coreViews.MMCBY, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'MMCBY'))
  for (const [xs, z] of [
    [[253.18, 256.25, 259.45, 262.5], 578],
    [[254.01, 258.22, 260.75, 263.15], 611],
  ]) {
    for (const x of xs) {
      assert.ok(top(x, z) > 0.9)
      assert.equal(walk.floor(x, z), null)
    }
  }
  for (const z of [586, 587.85, 589.63]) {
    assert.ok(top(259.9, z) > 1.7)
    assert.equal(walk.floor(259.9, z), null)
  }
  // The raised bow and the high seats fall in different lidar height bands.
  assert.ok(Math.abs(top(256.25, 579.35) - 1.45) < 0.2)
  assert.ok(Math.abs(top(260.75, 611.35) - 2.85) < 0.25)
  for (const [x, z] of [
    [247.51, 580.4],
    [248.59, 612.74],
    [267.8, 612.5],
    [256, 610],
    [256, 620],
    [260, 594],
  ]) {
    assert.equal(top(x, z), undefined)
    assert.equal(walk.floor(x, z), 0)
  }
  assert.equal(walk.floor(254, 574.34), null)
  assert.equal(walk.floor(245.29, 607), null)
  assert.equal(walk.floor(245.29, 595.5), 0)
  assert.equal(plants.filter(([kind]) => kind === 0).length, 3)
  assert.equal(plants.filter(([kind]) => kind === 1).length, 2)
  for (const [, x, z] of plants) assert.ok(clearForProp(x, z, 0))
})

function both(points, car) {
  for (const path of [points, points.toReversed()])
    assert.equal(
      trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car)),
      null,
    )
}

test('West 7 parking exit and the diagonal approaches to all three sheds stay connected', () => {
  const bay = nearby(270.84, 592.31, true, 0.25)
  assert.ok(bay?.open)
  const exit = walk.exit(bay)
  assert.ok(exit)
  both(
    [
      [exit.x, exit.z],
      [275.1, 592.6],
      [275.2, 601.5],
      [266, 603],
      [254, 608],
      [251, 611],
      [248.59, 612.05],
      [248.59, 612.74],
    ],
    bay,
  )
  both(
    [
      [239.2, 595.5],
      [252, 595.5],
      [264.5, 601],
      [265, 610.4],
      [267.8, 612.5],
    ],
    bay,
  )
  both(
    [
      [278, 561],
      [278, 579.5],
      [265, 579.5],
      [258, 583.7],
      [252, 583.7],
      [247.54, 582.4],
      [247.51, 580.4],
    ],
    bay,
  )
  both([
    [247.51, 580.4],
    [251, 581.4],
    [260, 581.4],
  ])
  both([
    [241.65, 607],
    [241.4, 597.5],
    [248.4, 597.5],
    [251, 600],
    [251, 609.8],
    [248.56, 611.2],
    [248.59, 612.74],
  ])
  for (const offset of [-0.22, 0, 0.22])
    both(
      [
        [276, 592.48],
        [276, 602],
        [257 + offset, 602],
        [256 + offset, 613],
        [256 + offset, 640],
      ],
      bay,
    )
})

test('West approach fits the sedan, mirrors and both driving cameras', () => {
  const bend = [
    [235.8, 577],
    [235.8, 590],
    [238, 594],
    [242, 595.5],
    [253, 595.5],
    [257, 594],
    [260, 592.3],
    [270.84, 592.31],
  ]
  for (const path of [bend, bend.toReversed()]) {
    const lane = route(path)
    for (let i = 0; i <= Math.ceil(lane.length / 0.18); i++) {
      const { x, z, angle } = lane.sample(Math.min(lane.length, 0.18 * i))
      assert.equal(drive(x, z, 0, angle), 0, 'road at ' + [x, z])
      const s = Math.sin(angle),
        c = Math.cos(angle)
      for (const l of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, 0, carWidth / 2])
          assert.equal(top(x + l * s + w * c, z + l * c - w * s), undefined, 'hull at ' + [x, z])
      for (const [back, eye] of [
        [13 * 1.62, 11.55 * 1.62],
        [9.6 * 1.23, 3.53 * 1.23],
      ]) {
        const ray = new Vector3(back * s, 0.95 - eye, back * c)
        assert.equal(
          hit([x - ray.x, eye, z - ray.z], ray, ray.length())?.distance,
          undefined,
          'camera at ' + [x, z],
        )
      }
    }
  }
})

test('Both phone views keep the canopy walk clear and reduce the distant yard to one draw', () => {
  fixedBatches(scene)
  for (const [back, eye] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    assert.equal(walk.cameraDistance({ x: 256, z: 613, y: 0 }, 0, back, eye), back)
    assert.ok(walk.cameraDistance({ x: 260.75, z: 613.3, y: 0 }, 0, back, eye) < 1.1)
  }
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    camera.position.set(258, 6, 536)
    camera.lookAt(258, 1.5, 595)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    const draws = []
    scene.traverseVisible((o) => {
      if (o.isMesh) draws.push(o)
    })
    assert.equal(draws.length, 1)
    const { geometry, material } = draws[0]
    assert.ok(Math.min(geometry.index.count, geometry.drawRange.count) / 3 <= 450)
    assert.equal(material.map.image.width, 256)
    scene.onAfterRender()
    assert.ok(top(260.75, 611.35) > 2.6)
  }
})
