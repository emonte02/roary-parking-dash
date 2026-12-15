import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { floorAt, fitsGarage } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { SHSC, view } from '../src/sites/012-SHC/plan.js'
import { trace } from '../scripts/sites/checks.mjs'

function close(value, expected, tolerance = 0.08) {
  assert.ok(Math.abs(value - expected) < tolerance, `${value} expected near ${expected}`)
}

const bay = nearby(909.4, 641.5, true, 0.8)

test('012 Student Health Center and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        fillRect() {},
        fillText() {},
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
        beginPath() {},
        arc() {},
        fill() {},
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { studentHealth } = await import('../src/sites/012-SHC/model.js')
  const { garden } = await import('../src/landscape.js')
  const { glazing } = await import('../src/materials.js')
  const scene = new Group(),
    root = new Group(),
    trees = garden()
  scene.add(root)
  studentHealth(root, trees.surveyed, [], new Set())
  const plants = trees.install(scene)
  batch(root)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root, plants)
  function hit(from, to) {
    const p = new Vector3(...from)
    const d = new Vector3(...to).sub(p)
    const length = d.length()
    return new Raycaster(p, d.normalize(), 0, length).intersectObject(root, true)[0]
  }
  const height = (x, z, y = 20) => hit([x, y, z], [x, -0.1, z])?.point.y
  function clear(points, paved = true, car) {
    for (const path of [points, points.toReversed()]) {
      const at = trace({ mode: 'walk', points: path }, (x, z, y) => {
        if (paved) assert.ok(height(x, z, 0.14) > 0, 'Paving missing at ' + [x, z])
        return walk.floor(x, z, y, car)
      })
      assert.equal(at, null, 'Shoulder blocked at ' + at)
    }
  }

  await t.test(
    'Both storey breaks, the step, screened service return and covered walk survive batching',
    () => {
      assert.equal(groundPlans.SHSC, SHSC)
      assert.notEqual(groundPlans.SHC, SHSC)
      for (const [x, z, y] of [
        [869, 603, 4.35],
        [882, 603, 8.51],
        [890, 629, 8.5],
        [879, 621, 7.02],
        [896, 644.7, 4.25],
        [885.7, 614, 4.01],
      ])
        close(height(x, z), y)
      assert.ok(height(891.8, 596.2) > 9.35)
      assert.ok(height(880, 614) < 0.1)
      for (const [x, z] of [
        [869, 604],
        [882, 603],
        [890, 629],
        [878, 620],
        [896, 644.7],
        [867.06, 610.38],
        [869.3, 631.1],
        [889.55, 594.65],
      ])
        assert.equal(walk.floor(x, z), null, 'Closed wall or prop at ' + [x, z])
      for (const z of [613.2, 614, 614.8]) {
        clear([
          [859.55, z],
          [905.98, z],
        ])
        for (const y of [1.65, 2.6]) assert.equal(hit([859.5, y, z], [906, y, z]), undefined)
      }
      clear(
        [
          [905.9, 614],
          [908, 613],
          [909, 612.25],
        ],
        false,
      )
      for (const z of [612.82, 615.18]) assert.ok(height(905.98, z, 0.14) > 0)
      assert.equal(height(906.1, 614, 0.14), undefined)
    },
  )

  await t.test('Two recessed entries, the diagonal fins and three rows of four lights along the lot', () => {
    for (const [x, z, soffit] of [
      [888.43, 594.83, 2.65],
      [870.3, 633.9, 2.86],
    ]) {
      close(hit([x, 1.65, z], [x, 5, z])?.point.y, soffit)
      assert.equal(walk.floor(x, z), 0)
    }
    for (const x of [888.02, 888.93]) {
      const door = hit([x, 1.24, 593], [x, 1.24, 596])
      assert.equal(door?.object.material, glazing)
      close(door.point.z, 595.5)
      assert.equal(walk.floor(x, 595.45), null)
    }
    const glass = hit([866.6, 1.24, 637.2], [875, 1.24, 629.7])
    close(glass.distance, 6.57, 0.14)
    assert.equal(walk.floor(871.61, 632.8), null)
    for (const y of [2.25, 5.8]) {
      let lights = 0,
        inside = false
      for (let z = 621; z < 642; z += 0.11) {
        const pane = hit([902, y, z], [898, y, z])?.object.material === glazing
        if (pane && !inside) lights++
        inside = pane
      }
      assert.equal(lights, 12)
    }
  })

  await t.test('Continuous pavement from the drop-off, angled aisle, tower, porches and service pad', () => {
    clear([
      [886.9, 593.15],
      [888.35, 593.15],
      [888.35, 594.83],
    ])
    clear([
      [859.63, 602.65],
      [863.05, 602.65],
    ])
    clear([
      [905.93, 601.4],
      [904.96, 601.4],
    ])
    clear([
      [885.68, 608.95],
      [885.68, 617.38],
    ])
    clear([
      [897.43, 608.74],
      [897.43, 614],
    ])
    clear([
      [904.72, 641.5],
      [904.72, 614],
      [885.68, 614],
    ])
    clear([
      [861.2, 629.75],
      [866.3, 631.7],
      [870.4, 634],
      [870.95, 633.46],
    ])
    clear([
      [880.62, 650.18],
      [880.5, 648.9],
      [875.25, 642.45],
      [873.5, 640.2],
      [870.8, 636.6],
      [869.45, 634.85],
      [870.95, 633.46],
    ])
    clear([
      [883.1, 649.1],
      [887.1, 645.6],
      [890.6, 644.7],
      [890.6, 643.4],
    ])
    const exit = walk.exit(bay)
    assert.ok(exit)
    clear(
      [
        [exit.x, exit.z],
        [914.6, exit.z],
        // Use the access aisle between the two bays, past the wheel stops.
        [914.6, 621.6],
        [905, 621.6],
        [905, 614],
      ],
      false,
      bay,
    )
  })

  await t.test(
    'Named arrival, portrait and landscape reveals and both drive cameras clear the building',
    () => {
      const [, name, x, z] = labels.find(([code]) => code === 'SHSC')
      const car = landingAt(...point([x, z]), name)
      assert.equal(car.view, view)
      assert.equal(coreViews.SHSC, view)
      close(car.x, 862.44)
      close(car.z, 633.79)
      const stop = walk.landing(...point([x, z]), car, name)
      close(stop.x, view[0])
      close(stop.z, view[2])
      assert.ok(walk.exit(car))
      for (const aspect of [390 / 844, 844 / 390]) {
        const camera = new PerspectiveCamera(aspect < 1 ? 93.5 : 52, aspect, 0.18, 420)
        for (let t = 1.18; t <= 2.81; t += 0.09) {
          camera.position.set(view[0] - 2 * t, view[1] + t, view[2])
          camera.lookAt(...view.slice(3))
          camera.updateMatrixWorld()
          for (const target of [
            [869.65, 3.47, 634.56],
            [871.39, 1.3, 633],
          ]) {
            const pt = new Vector3(...target).project(camera)
            assert.ok(Math.max(Math.abs(pt.x), Math.abs(pt.y)) < 0.96)
            assert.equal(hit(camera.position.toArray(), target), undefined, 'Occluded at ' + t)
          }
        }
        for (const [d, h] of aspect < 1
          ? [
              [21.06, 18.71],
              [11.81, 4.34],
            ]
          : [
              [14.04, 12.47],
              [10.37, 3.81],
            ]) {
          const start = new Vector3(car.x - d * Math.sin(car.angle), h, car.z - d * Math.cos(car.angle))
          assert.equal(hit(start.toArray(), [car.x, 1, car.z]), undefined)
          for (let j = 0; j <= 36; j++) {
            const t = j / 36,
              m = t * t * (3 - 2 * t)
            const p = start.clone().lerp(new Vector3(view[0] - 2.36 * t, view[1] + 1.18 * t, view[2]), m)
            p.y += revealLift(view, m)
            assert.equal(hit(p.toArray(), [p.x, p.y + 5, p.z]), undefined)
          }
        }
      }
    },
  )
})

test('A full car clears the circle, east aisle and ordinary open bay in both directions', () => {
  assert.ok(bay && bay.open && !bay.use)
  function drive(x, z, y, angle) {
    if (!fitsGarage(x, z, angle, y) || nearby(x, z, false, 2.25)) return null
    for (const end of [-carLength / 2, 0, carLength / 2])
      for (const side of [-carWidth / 2, carWidth / 2])
        if (
          !onStreet(
            x + end * Math.sin(angle) + side * Math.cos(angle),
            z + end * Math.cos(angle) - side * Math.sin(angle),
          )
        )
          return null
    return floorAt(x, z, y)
  }
  const circle = Array.from({ length: 49 }, (_, i) => [
    859 + 7.47 * Math.cos((i * Math.PI) / 24),
    642.3 + 7.47 * Math.sin((i * Math.PI) / 24),
  ])
  for (const path of [
    circle,
    [
      [915, 650],
      [915, 621],
    ],
    [
      [915, bay.z],
      [bay.x, bay.z],
    ],
  ])
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null)
})
