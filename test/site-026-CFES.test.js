import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, lotSpaces, nearby } from '../src/route.js'
import { CFES, entryPoint, view } from '../src/sites/026-CFES/plan.js'
import { namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, name, ...label] = namedPlaces.find(([code]) => code === 'CFES')
const pin = point(label)
const close = (a, b, tolerance = 0.05) =>
  assert.ok(Math.abs(a - b) < tolerance, `${a} outside ${b} ± ${tolerance}`)

function sweep(points) {
  for (const path of [points, points.toReversed()]) {
    const obstacle = trace({ points: path, mode: 'drive' }, null, (x, z, y, a) => {
      const s = Math.sin(a),
        c = Math.cos(a)
      for (const along of [-carLength / 2, 0, carLength / 2])
        for (const side of [-carWidth / 2, carWidth / 2])
          if (!drivable(x + s * along + c * side, z + c * along - s * side)) return null
      return nearby(x, z, false, 2.25) ? null : 0
    })
    assert.equal(obstacle, null, 'Car clearance at ' + obstacle)
  }
}

test('026 · drop-off bend, west aisle and parking on both sides of the loop', () => {
  sweep([
    [338, 231],
    [348, 240],
    [356, 246],
    [364, 249],
    [371, 249],
    [378, 247],
    [384, 242],
    [388, 237],
    [389, 231],
    [389, 225],
    [387.6, 220],
    [385, 215],
    [379, 208],
    [368, 197],
  ])
  sweep([
    [341.5, 256.4],
    [348, 262],
    [350, 266],
    [349, 273],
    [347, 280],
    [341, 286],
    [334, 291],
  ])
  for (const [x, z, side] of [
    [336.4, 270.8, -1],
    [412.2, 176.8, 1],
  ]) {
    const bay = lotSpaces.find((b) => Math.hypot(x - b.x, z - b.z) < 0.8)
    assert.ok(bay)
    const a = bay.angle % Math.PI
    const aisle = [bay.x + side * 5.8 * Math.sin(a), bay.z + side * 5.8 * Math.cos(a)]
    // Occupancy is seeded across the whole campus and can change with lot edits.
    const open = nearby(...aisle, true, 12)
    assert.ok(open?.open)
    assert.ok(drivable(open.x, open.z))
    if (bay.open && !bay.use) sweep([aisle, [bay.x, bay.z]])
  }
})

test('026 · Finlay exterior and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
        beginPath() {},
        arc() {},
        fill() {},
        fillText() {},
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { finlaySchool } = await import('../src/sites/026-CFES/model.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    root = new Group(),
    plants = garden()
  scene.add(root)
  finlaySchool(root, plants.surveyed)
  batch(root)
  const foliage = plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function hit(from, to) {
    const start = new Vector3(...from),
      dir = new Vector3(...to).sub(start)
    const far = dir.length()
    return new Raycaster(start, dir.normalize(), 0, far).intersectObject(root, true)[0]?.point
  }
  function clear(points, paved = false, car) {
    for (const p of [points, points.toReversed()]) {
      const blocked = trace({ points: p, mode: 'walk' }, (x, z, y) => {
        if (paved) assert.ok(hit([x, 0.14, z], [x, -0.1, z])?.y >= 0, 'Missing paving at ' + [x, z])
        return walk.floor(x, z, y, car)
      })
      assert.equal(blocked, null, 'Walk blocked at ' + blocked)
    }
  }
  const at = (u, y, v) => {
    const [x, z] = entryPoint([u, v])
    return [x, y, z]
  }
  await t.test('Roof changes, notched edges and the open play shelter', () => {
    assert.equal(groundPlans.CFES, CFES)
    for (const [x, z, y] of [
      [405, 214, 4.87],
      [407, 239, 4.87],
      [363, 276, 5.45],
      [370, 291, 7.2],
      [380, 315, 5.5],
      [399, 293, 5.6],
      [402, 265, 7.37],
      [420, 270, 4.86],
      [413, 263, 8.38],
      [449, 311, 8.95],
      [413.5, 286.4, 4.47],
      [423, 286, 3.52],
      [447.25, 270.2, 5.55],
    ])
      close(hit([x, 20, z], [x, 0, z])?.y, y)
    close(hit([435.6, 4, 268.4], [435.6, 0, 268.4])?.y, 3.19)
    for (const [x, z] of [
      [405, 214],
      [361, 274],
      [396, 265],
      [410, 291],
      [460, 310],
      [385, 313],
    ])
      assert.equal(walk.floor(x, z), null)
    for (const [x, z] of [
      [421, 207],
      [459, 225],
      [461, 317],
      [398, 314],
      [447, 270],
      [414, 286],
    ])
      assert.equal(walk.floor(x, z), 0)
    clear(
      [
        [429, 268],
        [437, 269],
        [456, 272],
        [463.4, 273],
      ],
      true,
    )
    clear(
      [
        [356.5, 283.5],
        [390, 283.5],
      ],
      true,
    )
    clear([
      [416.8, 285.55],
      [423, 286],
      [428, 284.9],
      [432, 282.1],
      [435, 278.65],
      [437, 275],
    ])
  })
  await t.test('The arch has curved headroom, solid piers and two walking lanes', () => {
    for (const s of [-1, 1]) {
      assert.ok(hit(at(3 * s, 1.6, 2), at(3 * s, 1.6, -2)))
      assert.ok(hit(at(1.9 * s, 4.36, 2), at(1.9 * s, 4.36, -2)))
      assert.equal(walk.floor(...entryPoint([3.1 * s, 0])), null)
      assert.equal(walk.floor(...entryPoint([1.8 * s, -3.2])), null)
      clear([entryPoint([0.9 * s, 1.35]), entryPoint([0.9 * s, -10.75])], true)
      assert.equal(walk.floor(...entryPoint([0.9 * s, -12])), null)
    }
    assert.equal(walk.floor(...entryPoint([0, 0.65])), null)
    assert.equal(hit(at(0, 4.36, 2), at(0, 4.36, -2)), undefined)
    assert.ok(hit(at(0, 5.2, 2), at(0, 5.2, -2)))
    close(hit(at(0.8, 1, -4), at(0.8, 6, -4))?.y, 3.42)
    // Follow the outer walk continuously past all four yellow posts.
    clear([
      [349, 248],
      [357, 253.4],
      [365, 255],
      [377, 253],
      [383.49, 248.55],
      [385.75, 247.07],
      [391.5, 242],
      [394.6, 232],
      [393.8, 220],
      [395, 205],
    ])
    clear([
      [349, 249],
      [354, 252],
      [360, 254.7],
      [368, 255.7],
      [379, 254.4],
      [385, 250.1],
      entryPoint([0.92, 1.7]),
      entryPoint([0.92, -8.8]),
    ])
    clear([
      [395, 205],
      [391.3, 210],
      [390.5, 214],
      [393.4, 219.7],
      [394.65, 225],
      [394.6, 233],
      [393.3, 238.2],
      [391.9, 241],
      entryPoint([-0.92, 1.7]),
      entryPoint([-0.92, -8.8]),
    ])
  })
  await t.test('Northbound turn keeps the car and both trailing cameras clear at speed', () => {
    for (const speed of [12, 24]) {
      let x = 389,
        z = 232,
        angle = Math.PI,
        yaw = angle
      const dt = 1 / 60
      const path = [[x, z]]
      for (let i = 0; i < 300 && z > 197; i++) {
        if (z < 226) angle = Math.min(Math.PI * 1.25, angle + (speed * dt) / 20)
        yaw += (angle - yaw) * (1 - Math.exp(-9 * dt))
        x += speed * dt * Math.sin(angle)
        z += speed * dt * Math.cos(angle)
        path.push([x, z])
        for (const [zoom, chase] of [
          [1.08, false],
          [1.08, true],
          [1.23, true],
          [1.62, false],
        ]) {
          const d = (chase ? 9.6 : 13) * zoom
          const eye = [x - d * Math.sin(yaw), (chase ? 3.53 : 11.55) * zoom, z - d * Math.cos(yaw)]
          assert.equal(hit(eye, [x, 1, z]), undefined)
        }
      }
      assert.ok(z <= 197 && x < 370)
      sweep(path)
    }
  })
  await t.test('Named release, walk heading, door exit and both phone cameras', () => {
    assert.equal(coreViews.CFES, view)
    const car = landingAt(...pin, name)
    assert.equal(car.view, view)
    assert.ok(walk.exit(car))
    const stop = walk.landing(...pin, car, name)
    close(stop.x, view[0])
    close(stop.z, view[2])
    const end = entryPoint([-0.85, -10.5])
    close(stop.angle, Math.atan2(end[0] - stop.x, end[1] - stop.z))
    // The shared release sits farther north than the fallback on the old road mask.
    const release = { x: 389, z: 232, angle: Math.PI }
    clear([[stop.x, stop.z], end], false, release)
    for (const [x, z, angle] of [
      [car.x, car.z, car.angle],
      [389, 232, Math.PI],
    ]) {
      const s = Math.sin(angle),
        c = Math.cos(angle)
      for (const phone of [false, true])
        for (const chase of [0, 1]) {
          const zoom = phone ? 1.62 - 0.39 * chase : 1.08
          const d = (13 - 3.4 * chase) * zoom,
            h = (11.55 - 8.02 * chase) * zoom
          const camera = new Vector3(x - d * s, h, z - d * c)
          for (let i = 0; i <= 36; i++) {
            const f = i / 36,
              mix = f * f * (3 - 2 * f)
            const eye = camera.clone().lerp(new Vector3(view[0] - f * 2.36, view[1] + f * 1.18, view[2]), mix)
            eye.y += revealLift(view, mix)
            if (f <= 0.3)
              for (const u of [-0.9, 0.9])
                for (const v of [-1.6, 1.6])
                  assert.equal(hit(eye.toArray(), [x + u * c + v * s, 1.18, z - u * s + v * c]), undefined)
            assert.equal(hit(eye.toArray(), [eye.x, eye.y - 0.23, eye.z]), undefined)
          }
        }
    }
  })
})
