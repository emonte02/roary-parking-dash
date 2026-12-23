import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { RDB, view } from '../src/sites/027-RDB/plan.js'

function close(value, target, tolerance = 0.05) {
  assert.ok(Math.abs(value - target) < tolerance, `${value} expected near ${target}`)
}

test('RDB roof steps, two courts and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })

  const { law } = await import('../src/sites/027-RDB/model.js')
  const scene = new Group(),
    trunks = new Group()
  function plant(kind, x, z, h) {
    if (kind === 0) cyl(trunks, 0, x, h / 2, z, 0.19, h)
  }
  law(scene, plant, [], new Set())
  batch(scene)
  scene.updateMatrixWorld(true)
  trunks.updateMatrixWorld(true)
  const walk = walkingMap(scene, trunks)
  const hit = (a, b) => {
    const start = new Vector3(...a)
    const dir = new Vector3(...b).sub(start)
    const distance = dir.length()
    return new Raycaster(start, dir.normalize(), 0, distance).intersectObject(scene, true)[0]?.point
  }
  const height = (x, z) => hit([x, 32, z], [x, -1, z])?.y
  const clear = (a, b) => assert.equal(hit(a, b), undefined, `obstruction ${a} to ${b}`)
  function both(...path) {
    for (const pts of [path, path.slice().reverse()]) {
      for (let i = 1; i < pts.length; i++) {
        const [x, z] = pts[i - 1],
          [u, v] = pts[i]
        const n = Math.ceil(Math.hypot(u - x, v - z) / 0.09)
        for (let j = 0; j <= n; j++) {
          const a = x + ((u - x) * j) / n,
            b = z + ((v - z) * j) / n
          assert.equal(walk.floor(a, b), 0, `walk blocked at ${a}, ${b}`)
        }
      }
    }
  }

  await t.test('county roof zones and open sky above both courts', () => {
    assert.equal(groundPlans.RDB, RDB)
    for (const [x, z, h] of [
      [812, 486, 24.29],
      [759, 490, 14.8],
      [823, 508, 14.73],
      [805, 522, 14.73],
      [802, 565, 10.09],
      [741, 548, 10.1],
      [760, 531, 10.1],
      [776, 574, 10.1],
    ]) {
      close(height(x, z), h)
    }
    for (const [x, z] of [
      [772, 506.4],
      [766.4, 546],
    ])
      assert.ok(height(x, z) < 0.12)
    close(hit([772, 8, 511], [772, 8, 490]).z, 500.36, 0.15)
    close(hit([780.5, 1, 547], [780.5, 12, 547]).y, 4.12)
  })

  await t.test('east portico, medallion wall, door pairs and arcade piers', () => {
    for (const z of [474.1, 486.7, 499.3, 511.9]) {
      assert.equal(walk.floor(826, z), null)
      close(hit([828, 8, z], [824, 8, z]).x, 826.52)
    }
    for (const z of [477.37, 483.59, 489.81, 496.03]) {
      assert.ok(hit([828, 6.31, z], [825, 6.31, z]).x > 825.78)
    }
    for (const z of [504.02, 508.78]) {
      assert.equal(walk.floor(817.2, z), null)
      assert.ok(hit([818, 1.5, z], [816, 1.5, z]))
    }
    for (const [x, z] of [
      [738, 514],
      [817, 519],
      [795.2, 580],
      [778.5, 566.7],
      [751.6, 526.3],
      [766.65, 553.05],
    ]) {
      assert.equal(walk.floor(x, z), null, `solid at ${x}, ${z}`)
      assert.ok(height(x, z) > 0.4)
    }
    clear([776, 1.7, 563.4], [782, 1.7, 563.4])
    assert.ok(hit([776, 1.7, 566.7], [782, 1.7, 566.7]))
    for (const x of [755, 761.7, 768.4, 775.2, 781.8]) both([x, 524], [x, 528])
    for (const z of [543.3, 550, 556.7, 563.4]) both([776.6, z], [781.6, z])
  })

  await t.test('walk from parking, lake, avenue and rear to the thresholds', () => {
    both([752.56, 467.4], [755.9, 468.1], [759, 470.9], [790, 470.9], [795.45, 471.2])
    both([795.45, 462], [795.45, 506.4], [788, 506.4])
    both([732.5, 483], [736.4, 486], [736.4, 509.5], [752, 509.5], [754, 506.4], [790, 506.4])
    both([828.8, 518.2], [822.2, 518.2], [822.2, 501], [826.6, 501])
    both([828.8, 529], [828.8, 576])
    both([795.2, 585.5], [795.2, 581.25])
    for (const dz of [-0.54, 0, 0.54]) {
      both([840, 506.4 + dz], [787, 506.4 + dz])
      clear([840, 1.9, 506.4 + dz], [787, 1.9, 506.4 + dz])
    }
    clear([795.45, 2, 462], [795.45, 2, 506.4])
    clear([731, 1.7, 509.5], [753, 1.7, 509.5])
    both(
      [768.5, 524],
      [768.5, 540],
      [766.4, 541.4],
      [766.4, 550],
      [763, 553],
      [766.4, 556.4],
      [766.4, 566],
      [775, 566],
      [775, 563.4],
      [780.5, 563.4],
      [780.5, 539],
    )
    // Protected clear ring between the rim and the planted corners.
    for (let a = 0; a < Math.PI * 2; a += 0.04)
      assert.equal(walk.floor(766.65 + 2.65 * Math.sin(a), 553.05 + 2.65 * Math.cos(a)), 0)
  })

  await t.test('named arrival, camera return, drop lane and a nearby open stall', () => {
    const [, name, u, v] = labels.find(([id]) => id === 'RDB')
    const pin = point([u, v]),
      car = landingAt(...pin, name)
    assert.equal(coreViews.RDB, view)
    assert.equal(car.view, view)
    const here = walk.landing(...pin, car, name)
    close(here.x, 840)
    close(here.z, 506.4)
    close(here.angle, -Math.PI / 2)
    assert.equal(walk.cameraDistance(here, here.angle, 4, 2.6), 4)
    assert.ok(walk.exit(car))
    clear(view.slice(0, 3), view.slice(3))
    for (const [d, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const eye = new Vector3(car.x - Math.sin(car.angle) * d, h, car.z - Math.cos(car.angle) * d)
      clear(eye.toArray(), [car.x, 1, car.z])
      for (let i = 0; i <= 40; i++) {
        const cam = eye.clone().lerp(new Vector3(view[0] - 1.9, view[1] + 0.95, view[2]), i / 40)
        cam.y += 32 * Math.sin((Math.PI * i) / 40)
        clear(cam.toArray(), [cam.x, cam.y + 5, cam.z])
      }
    }
    for (let x = 744; x <= 752.6; x += 0.12) {
      assert.equal(nearby(x, 467.4, false, 2.25), null)
      for (const sign of [-1, 1])
        for (const side of [-1, 1])
          assert.ok(drivable(x + (sign * carLength) / 2, 467.4 + (side * carWidth) / 2))
    }
    // Approach on the centreline of the repainted diagonal stall.
    const bay = nearby(753.7, 435.3, true, 8)
    close(bay?.x, 748.28)
    close(bay?.z, 429.99)
    assert.ok(bay?.open)
    for (let i = 0; i <= 50; i++) {
      const x = 753.7 + ((bay.x - 753.7) * i) / 50,
        z = 435.3 + ((bay.z - 435.3) * i) / 50
      assert.ok(drivable(x, z))
      assert.equal(nearby(x, z, false, 2.25), null)
    }
  })
})
