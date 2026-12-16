import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, labelPanel } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { paths } from '../src/court-site.js'
import { nearby } from '../src/route.js'
import edges from '../src/sites/014-ZEB/edges.json' with { type: 'json' }
import { sitePoint, view, yaw, ZEB } from '../src/sites/014-ZEB/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const at = (x, z) => sitePoint([x, z])
const near = (a, b, d = 0.04) => assert.ok(Math.abs(a - b) < d, a + ' vs ' + b)

test('Ziff Education courtyard and approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const saved = globalThis.document
  const context = {
    scale() {},
    fillRect() {},
    ...canvasPaths,
    fillText() {},
    putImageData() {},
    createImageData: () => ({ data: new Uint8ClampedArray(0) }),
    createRadialGradient: () => ({ addColorStop() {} }),
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (saved === undefined) delete globalThis.document
    else globalThis.document = saved
  })
  const { ziff } = await import('../src/sites/014-ZEB/model.js')
  const { garden } = await import('../src/landscape.js')
  const plants = garden(),
    root = new Group()
  ziff(root, plants.surveyed)
  batch(root)
  const foliage = plants.install(new Group())
  root.updateMatrixWorld(true)
  foliage.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function both(...waypoints) {
    for (const points of [waypoints, waypoints.toReversed()]) {
      const blocked = trace({ mode: 'walk', points }, walk.floor)
      assert.equal(blocked, null, 'obstruction at ' + blocked)
    }
  }
  function ray(x, y, z, dx, dy, dz) {
    const [u, v] = at(x, z)
    const dir = new Vector3(dx, dy, dz).applyAxisAngle(new Vector3(0, 1, 0), yaw)
    return (
      new Raycaster(new Vector3(u, y, v), dir, 0, 55).intersectObject(root, true)[0]?.distance ?? Infinity
    )
  }
  const height = (x, z) => 22 - ray(x, 22, z, 0, -1, 0)

  await t.test('Both blind round ends are low, the window cove recedes and the court stays open', () => {
    assert.equal(groundPlans.ZEB, ZEB)
    for (const [x, z] of [
      [29, 4],
      [16.8, 71],
    ]) {
      near(height(x, z), 6.25)
      assert.equal(walk.floor(...at(x, z)), null)
    }
    for (const [x, z] of [
      [5, 40],
      [27, 46],
      [16, 62],
      [7, 9],
    ])
      near(height(x, z), 13.06)
    near(height(15, 32), 0.022)
    near(ray(29, 10.2, 4.25, -Math.SQRT1_2, 0, Math.SQRT1_2), 7.82, 0.1)
    near(ray(38, 10.19, 16.08, -1, 0, 0), 4.54)
    near(ray(38, 10.19, 17.45, -1, 0, 0), 4.42)
    assert.equal(walk.floor(...at(19.95, 50.45)), null)
    assert.equal(walk.floor(...at(-2.76, 31.45)), null)
  })

  await t.test('Every east arch has a solid pier, a curved soffit and a clear passage', () => {
    for (let i = 0; i < 18; i++) {
      const z = 14.4 + ((i + 0.5) * 51) / 18
      near(ray(33.15, 1, z, 0, 1, 0), 2.575)
      assert.ok(ray(33.15, 1, z + 0.89, 0, 1, 0) < 2.32)
      near(ray(35, 1.7, z, -1, 0, 0), 4, 0.23)
      both(at(34.6, z), at(32.2, z))
    }
    for (let i = 0; i <= 18; i++) assert.equal(walk.floor(...at(33.15, 14.4 + (i * 51) / 18)), null)
    for (const x of [31.85, 32.25]) both(at(x, 13.6), at(x, 74))
    both([917.5, 271.55], at(33.7, 12.6), at(32.2, 13.5))
    for (const x of [35, 40, 45, 48.9]) near(height(x, 11.65), 0.022)
  })

  await t.test('West entrance, door thresholds and both sides of the south end remain accessible', () => {
    for (const z of [26.9, 27.35, 27.8]) both(at(-18.9, z), at(20, z))
    near(ray(0.26, 1, 27.35, 0, 1, 0), 2.575)
    for (const z of [26, 28.6]) assert.equal(walk.floor(...at(0.24, z)), null)
    for (const [x, z] of [
      [-18.7, 27.35],
      [5, 27.35],
      [9.1, 55],
      [24.55, 67],
      [16.2, -5],
      [-7, 12],
    ])
      near(1 - ray(x, 1, z, 0, -1, 0), 0.025)
    for (const x of [9.12, 24.57]) {
      both(at(16.8, 27.35), at(x, 27.35), at(x, 68), at(x, 75.2))
      assert.equal(walk.cameraDistance({ x: at(x, 61)[0], y: 0, z: at(x, 61)[1] }, yaw, 4, 2.6), 4)
    }
    both(at(13.4, 28), at(13.4, 59), at(16.85, 59), at(16.85, 59.8))
    both(at(16.25, -7), at(16.25, -0.8))
    both(at(-17, 12), at(-1.9, 12))
    for (const [x, z] of [
      [16.25, -0.1],
      [16.85, 60.6],
      [8.32, 38.85],
      [25.8, 47.2],
      [31, 21.55],
      [-1.05, 12],
    ])
      assert.equal(walk.floor(...at(x, z)), null)
  })

  await t.test('CBC connection is on the existing sidewalk, including both edges', () => {
    const [edge] = edges
    assert.deepEqual(edge, {
      id: 'zeb-cbc',
      kind: 'sidewalk',
      point: [917.5, 0, 342],
      width: 3.2,
      heading: 180,
      owner: '030-CBC',
    })
    const [x, , z] = edge.point
    const cuts = []
    for (const rings of paths)
      for (const ring of rings) {
        let [a, b] = ring.at(-1)
        for (const [u, v] of ring) {
          if (v > z !== b > z) cuts.push(a + ((u - a) * (z - b)) / (v - b))
          a = u
          b = v
        }
      }
    assert.ok(cuts.filter((u) => u < x).length % 2)
    assert.ok(cuts.every((u) => Math.abs(u - x) > edge.width / 2))
    for (const dx of [-1.1, 0, 1.1]) both([x + dx, 347], [x + dx, 336.55], [894.6, 336.55], at(24.62, 68))
  })

  await t.test('Sweep a whole car from the west aisle, exit and walk from the marked open space', () => {
    const bay = nearby(835.38, 288.61, true, 0.25)
    assert.ok(bay)
    const check = (x, z, a) => {
      const s = Math.sin(a),
        c = Math.cos(a)
      for (const d of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, 0, carWidth / 2]) {
          const u = x + d * s + w * c,
            v = z + d * c - w * s
          assert.equal(floorAt(u, v, 0), 0)
          assert.equal(nearby(u, v, false, 1.15), null)
        }
    }
    for (let i = 0; i <= 48; i++) {
      const a = (i * Math.PI) / 96
      check(828 + 4.5 * (1 - Math.cos(a)), bay.z - 4.5 * (1 - Math.sin(a)), a)
    }
    for (let x = 832.5; x < bay.x; x += 0.15) check(x, bay.z, Math.PI / 2)
    check(bay.x, bay.z, bay.angle)
    const exit = walk.exit(bay)
    assert.ok(exit)
    both([exit.x, exit.z], [838.4, exit.z], [839, 288.8], [850, 289.1], at(-2, 27.35), at(15, 27.35))
  })

  await t.test('Both lines of the west inscription fit the portrait approach', () => {
    const camera = new PerspectiveCamera(62, 390 / 844, 0.18, 420)
    camera.position.set(857.4, 1.65, 288.55)
    camera.lookAt(873, 2.76, 288)
    camera.updateMatrixWorld()
    let lines = 0
    root.traverse((obj) => {
      if (obj.geometry !== labelPanel || obj.matrixWorld.elements[12] > 870) return
      lines++
      for (const x of [-0.46, 0.46]) {
        const p = new Vector3(x, 0, 0).applyMatrix4(obj.matrixWorld).project(camera)
        assert.ok(Math.abs(p.x) < 0.97 && p.y > 0 && p.y < 1 && Math.abs(p.z) < 1)
      }
    })
    assert.equal(lines, 2)
  })

  await t.test('Named landings keep the approach and both driving cameras clear', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'ZEB')
    assert.equal(coreViews.ZEB, view)
    const car = landingAt(...point([x, z]), name)
    assert.equal(car.view, view)
    const foot = walk.landing(...point([x, z]), car, name)
    near(foot.x, view[0])
    near(foot.z, view[2])
    assert.equal(walk.cameraDistance(foot, foot.angle, 4, 2.6), 4)
    for (const [r, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const dir = new Vector3(r * Math.sin(car.angle), 1 - h, r * Math.cos(car.angle))
      const eye = new Vector3(car.x, 1, car.z).sub(dir)
      assert.equal(
        new Raycaster(eye, dir.clone().normalize(), 0, dir.length()).intersectObject(root, true).length,
        0,
      )
    }
  })
})
