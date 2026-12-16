import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby, lotSpaces } from '../src/route.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { WRC, view } from '../src/sites/033-WRC/plan.js'

function close(n, expected, tolerance = 0.06) {
  assert.ok(Math.abs(n - expected) < tolerance, `${n} expected near ${expected}`)
}

test('033 WRC public approaches and two generations of construction', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prior = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (prior === undefined) delete globalThis.document
    else globalThis.document = prior
  })
  const { wellnessCenter } = await import('../src/sites/033-WRC/model.js')
  const site = new Group(),
    garden = new Group()
  wellnessCenter(site, (kind, x, z, h) => {
    if (kind < 2) cyl(garden, 0, x, h / 2, z, kind === 0 ? 0.21 : 0.34, h)
  })
  batch(site)
  site.updateMatrixWorld(true)
  garden.updateMatrixWorld(true)
  const walk = walkingMap(site, garden)
  function hit(a, b) {
    const start = new Vector3(...a),
      d = new Vector3(...b).sub(start),
      length = d.length()
    return new Raycaster(start, d.normalize(), 0, length).intersectObject(site, true)[0]?.point
  }
  const top = (x, z) => hit([x, 30, z], [x, -1, z])?.y
  function both(...points) {
    for (const path of [points, points.slice().reverse()]) {
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [u, v] = path[i]
        const n = Math.ceil(Math.hypot(x - u, z - v) / 0.1)
        for (let k = 0; k <= n; k++) {
          const a = x + ((u - x) * k) / n,
            b = z + ((v - z) * k) / n
          assert.equal(walk.floor(a, b), 0, `walk at ${a}, ${b}`)
        }
      }
    }
  }
  await t.test('roof datums, unoccupied overhangs and the independent court elevation', () => {
    assert.equal(groundPlans.WRC, WRC)
    for (const [x, z, y] of [
      [746, 619, 9.1],
      [710, 596, 9.1],
      [728, 603, 6.73],
      [782, 615, 10.2],
      [739, 660, 13.95],
      [807, 661, 12.2],
      [764, 696, 14.48],
    ])
      close(top(x, z), y)
    assert.ok(top(828, 660) < 0.1)
    assert.equal(walk.floor(710, 596), 0)
    assert.equal(walk.floor(765, 696), 0)
    for (const x of [788, 806, 822]) close(hit([x, 7, 680], [x, 7, 670]).z, 674.6, 0.16)
    close(hit([833, 7, 663], [820, 7, 663]).x, 826, 0.16)
    close(hit([711, 1, 598], [711, 8, 598]).y, 3.65, 0.08)
    close(hit([750, 1, 683], [750, 11, 683]).y, 8.55)
  })
  await t.test('both approach axes are clear at shoulder height and terminate at solid returns', () => {
    for (const offset of [-0.65, 0, 0.65]) {
      const x = 734 + offset,
        u = 765 + offset
      both([x, 593], [x, 607.2])
      both([u, 699], [u, 692.1])
      assert.equal(hit([x, 1.7, 594], [x, 1.7, 607.2]), undefined)
      assert.equal(hit([u, 1.7, 699], [u, 1.7, 692.1]), undefined)
    }
    for (const [x, z] of [
      [728, 603],
      [734, 609],
      [738, 605],
      [765, 690],
      [769, 694],
      [756.2, 695.3],
      [773.8, 695.3],
      [805, 617],
      [784.45, 640],
      [801, 674],
      [707, 601],
    ]) {
      assert.equal(walk.floor(x, z), null, `solid at ${x}, ${z}`)
    }
    for (const [x, z] of [
      [734, 598],
      [734, 606],
      [765, 693],
      [752, 688],
      [786.31, 640],
      [804, 644.89],
      [827, 660],
      [713, 654.5],
    ]) {
      const y = hit([x, 0.14, z], [x, -0.1, z])?.y
      assert.ok(y > 0 && y < 0.11, `paving at ${x}, ${z}`)
    }
  })
  await t.test('walk from Law, the west bend, the courts and the drive in both directions', () => {
    both([734, 594], [734, 606])
    both([711, 588], [711, 604], [715, 622], [706, 627])
    both(
      [711, 655],
      [724, 650.4],
      [725.35, 652.8],
      [728, 658.6],
      [731, 664.2],
      [734.25, 669.45],
      [738.15, 674.6],
      [742.5, 679.3],
      [747.1, 683.7],
      [750.7, 684.7],
    )
    both(
      [739.9, 702.2],
      [744, 695],
      [750.1, 686.8],
      [751.4, 686.8],
      [751, 694.5],
      [755, 696.9],
      [765, 696.9],
      [765, 692.2],
    )
    both(
      [837.2, 641],
      [837.2, 646],
      [827.3, 646],
      [827.3, 676.6],
      [778, 676.6],
      [778, 696.6],
      [765, 696.6],
      [765, 693],
    )
    both([830, 642], [818, 641], [810, 641], [785.5, 640])
    both([807.2, 595], [807.2, 636])
  })
  await t.test('named walk landing and drive reveal remain clear in both camera modes', () => {
    const [, name, u, v] = labels.find(([code]) => code === 'WRC')
    const pin = point([u, v]),
      car = landingAt(...pin, name)
    assert.equal(coreViews.WRC, view)
    assert.equal(car.view, view)
    const start = walk.landing(...pin, car, name)
    close(start.x, 739.9, 0.13)
    close(start.z, 702.2, 0.13)
    assert.equal(walk.cameraDistance(start, start.angle, 5.65, 2.55), 5.65)
    assert.ok(walk.exit(car))
    assert.ok(walk.exit({ x: 833, z: 642, angle: -Math.PI / 2 }))
    for (const [d, y] of [
      [21.06, 18.71],
      [11.81, 4.34],
      [14.04, 12.47],
      [10.37, 3.81],
    ]) {
      const eye = new Vector3(833 + d, y, 642)
      assert.equal(hit(eye.toArray(), [833, 0.8, 642]), undefined)
      for (let i = 0; i <= 40; i++) {
        const mix = i / 40
        const cam = eye.clone().lerp(new Vector3(view[0] - 1.9, view[1] + 0.95, view[2]), mix)
        cam.y += revealLift(view, mix)
        assert.equal(hit(cam.toArray(), [cam.x, cam.y + 6, cam.z]), undefined)
      }
    }
    assert.equal(hit(view.slice(0, 3), [749, 6, 684]), undefined)
  })
  await t.test('portrait and landscape keep all three screen letters in the moving reveal', () => {
    // Check the outer strokes, not just the center of the track wing.
    for (const aspect of [390 / 844, 844 / 390]) {
      const fov = 52 + Math.max(0, (1.1 - aspect) * 65)
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      for (const remaining of [2.8, 2, 1.2]) {
        camera.position.set(view[0] - 2 * remaining, view[1] + remaining, view[2])
        camera.lookAt(...view.slice(3))
        camera.updateMatrixWorld()
        for (const [x, z] of [
          [732.78, 671.86],
          [738.2, 678.8],
          [744.6, 684.9],
        ]) {
          for (const y of [6.3, 11.3]) {
            const ndc = new Vector3(x, y, z).project(camera)
            assert.ok(Math.abs(ndc.x) < 0.95 && Math.abs(ndc.y) < 0.78 && Math.abs(ndc.z) < 1)
          }
        }
      }
    }
  })
  await t.test('swept street bend, east release and a parking maneuver', () => {
    function clear(x, z, dx, dz) {
      assert.ok(!nearby(x, z, false, 2.25))
      for (const a of [-carLength / 2, carLength / 2])
        for (const b of [-carWidth / 2, carWidth / 2]) {
          assert.ok(drivable(x + dx * a - dz * b, z + dz * a + dx * b), `corner near ${x}, ${z}`)
        }
    }
    for (let i = 0; i <= 120; i++) clear(830 + i / 10, 642, -1, 0)
    const bend = [
      [699, 663],
      [702.8, 670],
      [709, 680],
      [717, 690],
      [722, 695],
      [728, 700],
      [742.5, 710],
      [755, 720],
    ]
    for (let i = 1; i < bend.length; i++) {
      const [x, z] = bend[i - 1],
        [u, v] = bend[i],
        d = Math.hypot(x - u, z - v)
      for (let j = 0; j < d; j += 0.14)
        clear(x + ((u - x) * j) / d, z + ((v - z) * j) / d, (u - x) / d, (v - z) / d)
    }
    const row = lotSpaces.filter((b) => b.x > 832 && b.x < 842 && Math.abs(b.z - 636.6) < 0.6)
    assert.equal(row.length, 3)
    // The shared parking layer opens the middle stall. The isolated
    // checkout has three occupied stalls and a free one in the next row.
    const middle = row.find((b) => b.x === 837.12 && b.z === 636.56)
    const bay = middle ?? nearby(864.75, 657.65, true, 5)
    if (middle) {
      assert.equal(middle.open, true)
      assert.equal(nearby(833, 642, true, 8), middle)
      const [, name, u, v] = labels.find(([code]) => code === 'WRC')
      const car = landingAt(...point([u, v]), name)
      close(car.x, 833)
      close(car.z, 642)
      close(car.angle, -Math.PI / 2)
    }
    assert.ok(bay)
    for (let d = 0; d <= 5.45; d += 0.1) {
      const x = bay.x + d * Math.sin(bay.angle),
        z = bay.z + d * Math.cos(bay.angle)
      assert.ok(drivable(x, z))
      assert.equal(nearby(x, z, false, 2.25), null)
    }
  })
})
