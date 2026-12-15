import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { soccerStadium, soccerStand } from '../src/sites/018-18/model.js'
import { approaches, FIUS, pitch, view } from '../src/sites/018-18/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, title, ...pin] = namedPlaces.find(([key]) => key === 'FIUS')
const arrival = landingAt(...point(pin), title)
const close = (actual, expected, tolerance = 0.03) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)

test('FIUS west road, north release and west parking turn have swept car clearance', () => {
  assert.equal(arrival.view, view)
  assert.equal(coreViews.FIUS, view)
  close(arrival.x, 444.25)
  close(arrival.z, 555.1)
  close(arrival.angle, 2.337)
  const street = route([
    [388, 643],
    [387, 605],
    [386.2, 575],
    [386.2, 570],
    [388, 567],
    [393, 565],
    [412, 564],
    [425, 562],
    [436, 559],
    [444.25, 555.1],
    [449, 550],
  ])
  const parking = route([
    [374, 606],
    [374, 634],
    [374, 639],
    [374.4, 641.5],
    [375.25, 643.15],
    [376.6, 644.15],
    [378.8, 644.16],
  ])
  for (const path of [street, parking]) {
    for (let i = 0; i < path.length; i += 0.14) {
      const { x, z, angle } = path.sample(i),
        c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'swept corner at ' + i)
    }
  }
  assert.ok(nearby(378.8, 644.16, true, 0.3))
})

test('FIUS assembled ground solids, playable gates and both sides of the pitch', async (t) => {
  const previous = globalThis.document
  const context = { scale() {}, fillRect() {}, fillText() {} }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const scene = new Group(),
    trees = []
  soccerStadium(scene, (type, x, z) => trees.push({ type, x, z }))
  const count = scene.children.length
  soccerStand(scene)
  assert.equal(scene.children.length, count, 'skyline must not duplicate the stand')
  batch(scene)
  scene.updateMatrixWorld(true)
  const bounds = new Box3().setFromObject(scene)
  assert.ok(bounds.min.x >= 429.99 && bounds.max.x <= 535 && bounds.min.z >= 572.99 && bounds.max.z <= 704)
  const walk = walkingMap(scene)
  const floor = (x, z, y) =>
    trees.some((p) => Math.hypot(x - p.x, z - p.z) < 0.59) ? null : walk.floor(x, z, y)
  function cross(points) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, floor), null, JSON.stringify(path))
  }
  const ray = (x, z, y = 35) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObject(scene, true)[0]?.point.y
  await t.test('sheltered press platform, four banks of sixteen seats and three aisle breaks', () => {
    assert.equal(groundPlans.FIUS, FIUS)
    close(ray(437.32, 638.9), 8, 0.09)
    close(ray(439.22, 638.9), 6.035)
    close(ray(450.36, 639.1), 1.58)
    for (let row = 0; row < 16; row++) {
      const x = 448.57 - row * 0.615,
        top = 0.76 + row * 0.275
      for (const z of [622, 632, 644, 654]) close(ray(x, z, 5), top)
      for (const z of [626, 639.1, 650.8]) close(ray(x, z, 5), top - 0.34)
    }
    // Under a tall bay, against a braced frame, then into the low rake.
    assert.equal(floor(441, 636.5, 0), 0)
    for (const p of [
      [441, 638.4],
      [444.9, 636.5],
      [436, 635.3],
      [450.35, 640],
      [440, 615.5],
    ])
      assert.equal(floor(...p, 0), null)
  })
  await t.test('three full-width approach joins and shoulder clearance around both ends', () => {
    assert.equal(trees.filter((t) => t.type === 0).length, 5)
    for (const [key, { x, z, width }] of Object.entries(approaches)) {
      const west = key === 'west'
      for (const u of [0, width / 2 - 0.05, 0.05 - width / 2])
        close(ray(x + (west ? 0.05 : u), z + (west ? u : 0.05)), 0.058)
    }
    cross([
      [388, 638],
      [408, 637.2],
      [430, 637.2],
      [434.3, 637.2],
      [434.3, 624],
      [436, 617.75],
      [444, 617.75],
    ])
    cross([
      [434.3, 636],
      [434.3, 654],
      [435.5, 659.2],
      [444, 659.2],
    ])
    cross([
      [491.3, 563.15],
      [491.3, 576.35],
      [455.5, 576.35],
      [440, 598],
      [435, 609],
      [435, 621],
    ])
    cross([
      [444.25, 555.1],
      [436, 569.8],
      [435.6, 571.5],
      [433.9, 573],
      [433.9, 601],
      [434.2, 615],
      [434.2, 635],
    ])
    for (const z of [636.1, 638.3])
      cross([
        [430, z],
        [434, z],
      ])
    for (const p of [
      [432.35, 635],
      [432.35, 639.5],
      [488.5, 574],
      [494, 574],
      [534.55, 626],
      [515, 702.9],
    ])
      assert.equal(floor(...p, 0), null)
    // Both the old grass pad and the SW storage reservation belong to 018B.
    for (const p of [
      [438, 665],
      [437, 698],
    ])
      assert.equal(ray(...p), undefined)
  })
  await t.test('off-axis touchlines, both goal mouths and all four light arrays', () => {
    close(pitch.width, 67.17)
    close(pitch.length, 108.67)
    close(pitch.yaw, -0.023, 0.001)
    const at = (u, v) => [
      pitch.x + Math.cos(pitch.yaw) * u + Math.sin(pitch.yaw) * v,
      pitch.z - Math.sin(pitch.yaw) * u + Math.cos(pitch.yaw) * v,
    ]
    for (const s of [-1, 1]) {
      const d = (s * pitch.length) / 2
      close(ray(...at(s * 33.585, 15)), 0.098, 0.004)
      close(ray(...at(s * 33, 15)), 0.072, 0.004)
      close(ray(...at(0, d)), 2.6)
      cross([at(0, d - 3 * s), at(0, d + s)])
      for (const p of [at(-3.66, d), at(3.66, d), at(0, d + 2.12 * s), at(3.66, d + s)])
        assert.equal(floor(...p, 0), null)
    }
    for (const p of [
      [432.35, 609.7],
      [432.35, 665.4],
      [534.5, 612],
      [534.5, 667.5],
    ]) {
      close(ray(...p), 27.14)
      assert.equal(floor(...p, 0), null)
    }
    close(ray(534.1, 638), 5.86)
    close(ray(531.68, 638), 3.23)
    for (const z of [621, 656]) assert.equal(floor(532.12, z, 0), null)
    cross([
      [461, 612],
      [492, 620],
      [517, 646],
      [522, 687],
    ])
  })
  await t.test('walk reveal, gate camera and driver exit clear the new solids', () => {
    const origin = walk.landing(arrival.x, arrival.z, arrival, title)
    close(origin.x, view[0])
    close(origin.z, view[2])
    assert.equal(walk.cameraDistance(origin, origin.angle, 4, 2.6), 4)
    assert.equal(walk.cameraDistance({ x: 434.3, y: 0, z: 637.2 }, Math.PI / 2, 4, 2.6), 4)
    assert.ok(walk.cameraDistance({ x: 434.3, y: 0, z: 640 }, Math.PI / 2, 4, 2.6) < 2.1)
    assert.ok(walk.exit(arrival))
  })
})
