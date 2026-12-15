import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { NOAA, campusPoint, view } from '../src/sites/041-NOAA/plan.js'

function close(actual, expected, tolerance = 0.05) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} expected near ${expected}`)
}

test('041 Hurricane Center exterior and visitor approach', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { hurricaneCenter } = await import('../src/sites/041-NOAA/model.js')
  const scene = new Group(),
    trees = new Group()
  hurricaneCenter(scene, (kind, x, z, h) => {
    if (kind < 2) cyl(trees, 0, x, h / 2, z, kind ? 0.32 : 0.19, h)
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const walk = walkingMap(scene, trees)
  function hit(a, b) {
    const start = new Vector3(...a),
      dir = new Vector3(...b).sub(start),
      length = dir.length()
    return new Raycaster(start, dir.normalize(), 0, length).intersectObject(scene)[0]?.point
  }
  function clear(a, b) {
    assert.equal(hit(a, b), undefined, `Blocked from ${a} to ${b}`)
  }
  const height = (x, z) => hit([x, 35, z], [x, -1, z])?.y
  function both(...path) {
    for (const points of [path, path.slice().reverse()]) {
      let y = 0
      for (let i = 1; i < points.length; i++) {
        const [x, z] = points[i - 1],
          [u, v] = points[i],
          n = Math.ceil(Math.hypot(u - x, v - z) / 0.1)
        for (let j = 0; j <= n; j++) {
          const a = x + ((u - x) * j) / n,
            b = z + ((v - z) * j) / n
          y = walk.floor(a, b, y)
          assert.equal(y, 0, `Walk blocked at ${a}, ${b}`)
        }
      }
    }
  }

  await t.test('five horizontal decks, bowed north cap and open gap under the truss', () => {
    assert.equal(groundPlans.NOAA, NOAA)
    for (const [x, z, h] of [
      [179, 769, 4.67],
      [214, 793, 4.66],
      [193, 789, 6.35],
      [190, 765, 4],
      [198, 812, 4.53],
      [211, 743.8, 6.69],
    ]) {
      close(height(x, z), h)
      assert.equal(walk.floor(x, z), null)
    }
    assert.ok(height(211, 740) < 6.25)
    close(height(205, 753), 8.46)
    both([201, 753], [211, 753])
    clear([201, 2, 753], [211, 2, 753])
    for (const [x, z] of [
      [168.7, 728.75],
      [180.2, 733.1],
      [191.4, 737.65],
    ]) {
      assert.ok(height(x, z) > 4)
      assert.equal(walk.floor(x, z), null)
    }
    assert.ok(height(199.54, 784.14) > 10)
    close(hit([224, 3.4, 796], [207, 3.4, 796]).x, 217, 0.12)
    close(hit([214, 3.4, 822], [214, 3.4, 802]).z, 816.3, 0.12)
  })

  await t.test('nine solid piers and eight shaded walk-through bays', () => {
    for (const u of [6.35, 9.4, 12.45, 15.5, 18.55, 21.6, 24.65, 27.95, 31.85]) {
      const [x, z] = campusPoint([u, 65.55])
      assert.equal(walk.floor(x, z), null)
      assert.ok(hit([x, 1.5, z + 2], [x, 1.5, z - 2]))
    }
    for (const u of [7.88, 10.93, 13.98, 17.03, 20.08, 23.13, 26.18, 29.9]) {
      const [x, z] = campusPoint([u, 65.55])
      close(hit([x, 1, z], [x, 6, z]).y, 3.6)
      clear([x, 1.7, z + 1.7], [x, 1.7, z - 2.1])
      both([x, z + 1.7], [x, z - 2.1])
    }
    close(height(209.1, 824), 8.12)
    close(hit([207.2, 5.47, 830], [207.2, 5.47, 820]).z, 824.62, 0.06)
  })

  await t.test('south island, east walk and drop-off join the public threshold only', () => {
    both([219, 762], [219.5, 777], [219.9, 793], [220.4, 811], [220.5, 824.7], [207.4, 826], [206.7, 816])
    both([185, 827], [185, 821.95], [207, 821.4], [206.7, 816])
    for (const dx of [-0.55, 0, 0.55]) {
      both([209 + dx, 833], [209 + dx, 830], [207.1 + dx, 825], [206.7 + dx, 816])
      clear([207.1 + dx, 1.7, 826], [206.7 + dx, 1.7, 816])
      assert.equal(walk.floor(206.7 + dx, 814.9), null)
    }
    for (const z of [816, 818, 820, 822, 824]) close(hit([207, 1.7, z], [207, 0, z]).y, 0.062)
    close(hit([206.6, 1.7, 823], [206.6, 1.7, 813]).z, 814.8, 0.08)
  })

  await t.test('named walker and driving reveal from both camera distances', () => {
    const [, name, u, v] = labels.find(([code]) => code === 'NOAA')
    const pin = point([u, v]),
      car = landingAt(...pin, name)
    assert.equal(coreViews.NOAA, view)
    assert.equal(car.view, view)
    assert.ok(walk.exit(car))
    const here = walk.landing(...pin, car, name)
    close(here.x, 209)
    close(here.z, 831)
    close(walk.cameraDistance(here, here.angle, 4, 2.6), 4)
    // A straight walk in the initial direction should reach the glass,
    // not catch the eastern pier on the way through.
    const walker = { ...here }
    for (let j = 0; j < 165; j++) walk.move(walker, car, 0.1)
    close(walker.z, 815.2, 0.18)
    close(walker.x, 206, 0.25)
    clear(view.slice(0, 3), view.slice(3))
    // Check the top of the badge against the travel banner while the
    // game holds the reveal, including the initial lateral offset.
    for (const [width, height, fov, header] of [
      [844, 390, 52, 115],
      [390, 844, 93.5, 170],
    ]) {
      const camera = new PerspectiveCamera(fov, width / height, 0.18, 420)
      for (const time of [1.18, 2, 2.8]) {
        camera.position.set(view[0] - 2 * time, view[1] + time, view[2])
        camera.lookAt(...view.slice(3))
        camera.updateMatrixWorld()
        const badge = new Vector3(207.2, 6.16, 824.63).project(camera)
        assert.ok(Math.abs(badge.x) < 0.8 && ((1 - badge.y) * height) / 2 > header)
      }
    }
    for (const origin of [car, { x: 209, z: 837, angle: Math.PI / 2 }]) {
      for (const [distance, h] of [
        [21.06, 18.71],
        [11.81, 4.34],
        [14.04, 12.47],
        [10.37, 3.81],
      ]) {
        const eye = new Vector3(
          origin.x - distance * Math.sin(origin.angle),
          h,
          origin.z - distance * Math.cos(origin.angle),
        )
        clear(eye.toArray(), [origin.x, 1, origin.z])
        for (let i = 0; i <= 48; i++) {
          const time = (2.8 * i) / 48,
            f = Math.min(time / 1.18, 1),
            mix = f * f * (3 - 2 * f)
          const camera = eye.clone().lerp(new Vector3(view[0] - 2 * time, view[1] + time, view[2]), mix)
          camera.y += revealLift(view, mix)
          clear(camera.toArray(), [camera.x, camera.y + 3, camera.z])
        }
      }
    }
  })

  await t.test('visitor aisle and swept northern curve clear the convertible, with an open bay', () => {
    function drive(x, z, angle) {
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2]) {
          const a = x + u * Math.cos(angle) + v * Math.sin(angle),
            b = z - u * Math.sin(angle) + v * Math.cos(angle)
          assert.ok(drivable(a, b), `Curb at ${a},${b}`)
        }
    }
    for (let x = 188; x <= 241; x += 0.15) drive(x, 837, Math.PI / 2)
    for (let a = -Math.PI / 2; a <= Math.PI / 2; a += 0.02)
      drive(176.5 + 7.5 * Math.sin(a), 837.6 - 7.5 * Math.cos(a), Math.PI / 2 - a)
    const bay = nearby(216, 831.3, true, 3)
    assert.ok(bay?.open)
    for (let z = 837; z >= bay.z; z -= 0.1) {
      assert.ok(drivable(bay.x, z))
      assert.equal(nearby(bay.x, z, false, 2.25), null)
    }
  })
})
