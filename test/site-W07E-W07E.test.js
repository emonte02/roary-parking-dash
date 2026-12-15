import assert from 'node:assert/strict'
import test from 'node:test'
import { Color, Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { westCanopyE } from '../src/sites/W07E-W07E/model.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
westCanopyE(model)
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
const angle = 0.026
const s = Math.sin(angle)
const c = Math.cos(angle)
const point = (u, v) => [256.06 + u * c + v * s, 628.4 + v * c - u * s]
function hit(x, y, z, direction, range = 15) {
  return new Raycaster(new Vector3(x, y, z), direction.clone().normalize(), 0, range).intersectObject(
    model,
    true,
  )[0]
}
const down = new Vector3(0, -1, 0)
const top = (x, z) => hit(x, 12, z, down)?.point.y

test('W07E · blue gable fits the county roof samples and stays separate from C and A', () => {
  assert.deepEqual(groundPlans.W07E, [])
  assert.equal(coreViews.W07E, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W07E'))
  // Independent heights above the apron, including the south end beyond the old shell.
  for (const [x, z, level] of [
    [256, 620, 5.17],
    [256, 628, 5.21],
    [256, 636.6, 5.2],
    [250, 621.5, 4.59],
    [262, 622, 4.57],
    [250, 636, 4.57],
    [262, 635, 4.6],
    [253, 624, 4.92],
    [259, 634.5, 4.94],
  ])
    assert.ok(Math.abs(top(x, z) - level) < 0.17, 'Roof at ' + [x, z])
  for (const [x, z] of [
    [249, 618],
    [256, 618.6],
    [263.65, 624],
    [248.6, 633],
    [256, 638.2],
  ])
    assert.equal(top(x, z), undefined)
  const meshes = model.getObjectsByProperty('isMesh', true)
  assert.equal(meshes.length, 1)
  assert.ok(meshes[0].isInstancedMesh && meshes[0].count <= 70)
  const [west, east] = [253, 259].map((x) => {
    const { object, instanceId } = hit(x, 12, 628, down)
    const color = new Color()
    object.getColorAt(instanceId, color)
    assert.ok(color.b > color.g && color.g > color.r)
    return color
  })
  assert.ok(east.g > west.g && east.b > west.b)
})

function cross(points, car) {
  for (const path of [points, points.toReversed()]) {
    const at = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(at, null, 'Walk blocked at ' + at)
  }
}

test('W07E · four open frames with solid feet, clear gables and side passages', () => {
  for (const side of [-1, 1]) {
    for (const v of [-9, -3, 3, 9]) {
      const [x, z] = point(side * 6.63, v)
      assert.ok(hit(x - 0.5, 1.6, z, new Vector3(1, 0, 0), 1))
      assert.equal(walk.floor(x, z), null)
      assert.equal(walk.floor(...point(side * 6.07, v)), null)
      assert.equal(walk.floor(...point(side * 5.91, v)), 0)
    }
    cross([point(side * 5.5, -10.1), point(side * 5.5, 10.1)])
  }
  for (const v of [-6, 0, 6]) {
    const [x, z] = point(-7.6, v)
    assert.equal(hit(x, 2.1, z, new Vector3(c, 0, -s), 15.2), undefined)
    for (const u of [-6, 0, 6]) {
      const [a, b] = point(u, v)
      assert.ok(Math.abs(hit(a, 1, b, down).point.y - 0.065) < 0.01)
    }
  }
  // The straight line clips the third footing. Pass through the next opening.
  assert.equal(walk.floor(249.5, 632), null)
  cross([
    [247.5, 632],
    [248.5, 633.3],
    [250.5, 634.5],
    [261, 634.3],
    [264, 633.4],
    [266.5, 632],
  ])
  cross([
    [248, 629.6],
    [256, 629.5],
    [262, 629.25],
  ])
  cross([
    [248, 622.6],
    [255.9, 622.4],
    [262, 622.2],
  ])
  cross([
    [249, 618],
    [256, 618],
    [261.1, 618],
    [261.1, 625],
  ])
  cross([
    [256, 610],
    [256, 643],
  ])
})

test('W07E · high and chase walking cameras clear the pitched soffit in both directions', () => {
  for (const a of [angle, angle + Math.PI, angle + Math.PI / 2, angle - Math.PI / 2]) {
    const dx = Math.sin(a),
      dz = Math.cos(a)
    for (let i = -60; i <= 60; i++) {
      const x = 256.06 + (i * dx) / 5,
        z = 628.4 + (i * dz) / 5
      for (const [back, eye] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const d = walk.cameraDistance({ x, z, y: 0 }, a, back, eye)
        const h = (d * (eye - 1.3)) / back
        assert.ok(d > 2.65, 'Keep the player visible at phone aspect')
        const ray = new Vector3(d * dx, -h, d * dz)
        assert.equal(hit(x - d * dx, 1.3 + h, z - d * dz, ray, ray.length()), undefined)
      }
    }
  }
})

test('W07E · turn from SW 116th into both parking rows and return to the car on foot', () => {
  for (const [drive, steps] of [
    [
      [
        [235.8, 577],
        [235.8, 590],
        [238, 594],
        [242, 595.5],
        [253, 595.5],
        [257, 594],
        [260, 592.3],
        [270.84, 592.31],
      ],
      [
        [276, 592.48],
        [276, 602],
        [257, 602],
        [256, 613],
        [256, 624],
      ],
    ],
    [
      [
        [237.5, 640],
        [237.5, 653],
        [240, 657],
        [244, 658],
        [254, 658],
        [260, 660],
        [274, 660],
        [277.32, 657.5],
        [277.32, 653.34],
      ],
      [
        [259.4, 657.3],
        [257.5, 649],
        [256, 641],
        [256, 631],
      ],
    ],
  ]) {
    const path = route(drive)
    for (let d = 0; d <= path.length; d += 0.2) {
      const { x, z, angle: a } = path.sample(d)
      assert.equal(nearby(x, z, false, 2.25), null)
      // The high and chase views pull farther back in portrait.
      for (const [back, eye] of [
        [13 * 1.62, 11.55 * 1.62],
        [9.6 * 1.23, 3.53 * 1.23],
      ]) {
        const ray = new Vector3(back * Math.sin(a), 0.95 - eye, back * Math.cos(a))
        assert.equal(hit(x - ray.x, eye, z - ray.z, ray, ray.length()), undefined)
      }
      for (const l of [-carLength / 2, 0, carLength / 2]) {
        for (const w of [-carWidth / 2, carWidth / 2]) {
          const u = x + l * Math.sin(a) + w * Math.cos(a)
          const v = z + l * Math.cos(a) - w * Math.sin(a)
          assert.ok(onStreet(u, v), 'Pavement at ' + [u, v])
          assert.equal(top(u, v), undefined)
        }
      }
    }
    const bay = nearby(...drive.at(-1), true, 1)
    assert.ok(bay?.open)
    const exit = walk.exit(bay)
    assert.ok(exit)
    cross([[exit.x, exit.z], ...steps], bay)
  }
})
