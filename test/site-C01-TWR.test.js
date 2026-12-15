import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { landingAt } from '../src/teleport.js'
import { labels, onStreet, point as survey } from '../src/streets.js'
import { nearby } from '../src/route.js'
import { floorAt, fitsGarage } from '../src/garages.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { TWR, point, towerFloor, towerStairCamera, view } from '../src/sites/C01-TWR/plan.js'
import { trace } from '../scripts/sites/checks.mjs'

function close(a, b, eps = 0.03) {
  assert.ok(Math.abs(a - b) < eps, `${a} should be within ${eps} of ${b}`)
}

test('C01 retains separate wing, gallery, north returns and cab through batching', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { veterans, controlTower } = await import('../src/sites/C01-TWR/model.js')
  const { glazing } = await import('../src/materials.js')
  const scene = new Group()
  const shrubs = []
  veterans(scene, (...item) => shrubs.push(item), [], new Set())
  const count = scene.children.length
  controlTower(scene)
  assert.equal(scene.children.length, count)
  assert.equal(groundPlans.TWR, TWR)
  batch(scene)
  scene.updateMatrixWorld(true)
  const map = walkingMap(scene)
  function hit(from, to) {
    const p = new Vector3(...from),
      d = new Vector3(...to).sub(p)
    const far = d.length()
    return new Raycaster(p, d.normalize(), 0, far).intersectObject(scene, true)[0]
  }
  const height = (x, z, y = 20) => hit([x, y, z], [x, -1, z])?.point.y
  function local(x, y, z) {
    const [u, v] = point(x, z)
    return [u, y, v]
  }
  await t.test('Height breaks and all eight glazed faces clear the platform', () => {
    close(height(917, 605), 2.955)
    close(height(930, 596.6), 3.23)
    close(height(927.75, 605.8), 9.6)
    close(height(931.1, 604.82), 12.575)
    close(hit([940, 5.98, 605.8], [930, 5.98, 605.8]).point.x, 934.8)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const eye = (r) =>
        local(
          3.715 + r * Math.sin(a) + 0.43 * Math.cos(a),
          11.24,
          3.715 + r * Math.cos(a) - 0.43 * Math.sin(a),
        )
      const pane = hit(eye(5), eye(1))
      assert.equal(pane.object.material, glazing)
      close(pane.distance, 2.27)
    }
    for (const y of [5.03, 8.23]) {
      for (const z of [2.86, 5.47])
        assert.equal(hit(local(-2, y, z), local(1, y, z)).object.material, glazing)
      for (const x of [1.79, 4.51])
        assert.equal(hit(local(x, y, 10), local(x, y, 6)).object.material, glazing)
    }
    for (const x of [-15.95, -8.72, -3.915])
      assert.equal(hit(local(x, 1.61, 9), local(x, 1.61, 6)).object.material, glazing)
  })

  await t.test('Both south curb cuts lead to actual door leaves. Service and north paths stay open', () => {
    const both = (points) => {
      for (const path of [points, points.toReversed()])
        assert.equal(trace({ points: path, mode: 'walk' }, map.floor), null)
    }
    for (const [x, cut, z, width] of [
      [914.78, 918.8, 616.9, 1.6],
      [926.45, 930, 616.5, 2.7],
    ]) {
      both([
        [cut, 622],
        [cut, 615.8],
        [x, 612.1],
        [x, 608.6],
      ])
      for (const sign of [-1, 1]) {
        const edge = cut + sign * (width / 2 - 0.04)
        close(height(edge, z - 0.05, 1), 0.038)
        assert.equal(height(cut + sign * (width / 2 + 0.06), z - 0.05, 1), undefined)
      }
      for (let i = 0; i < 20; i++) {
        const u = x + ((cut - x) * i) / 20,
          v = 612.1 + (3.7 * i) / 20
        assert.ok(height(u, v, 0.25) > 0.03)
        assert.ok(shrubs.every(([, a, b]) => Math.hypot(a - u, b - v) > 0.47))
      }
      assert.equal(hit([x, 1.6, 611], [x, 1.6, 608.5]), undefined)
      close(hit([x, 1.6, 611], [x, 1.6, 607]).point.z, 608, 0.15)
      assert.equal(map.floor(x, 608.16), null)
    }
    both([
      [907.9, 612.1],
      [926.45, 612.1],
    ])
    both([
      [908.35, 612.1],
      [908.35, 593],
      [917.3, 593],
      [917.3, 596.2],
    ])
    both([
      [924.5, 589],
      [924.5, 596.12],
    ])
    both([
      [942.75, 605],
      [937.55, 605],
      [937.55, 593],
    ])
    const ground = walkingMap()
    for (const x of [-11.28, -1.76]) {
      assert.equal(map.floor(...point(x, -5.45)), null)
      assert.equal(ground.floor(...point(x, -5.45)), 0)
    }
    for (const [x, z] of [
      [-1.94, 7.34],
      [-0.08, 7.37],
      [-2.79, -4.42],
      [-17.78, 0.1],
      [4, -4],
    ]) {
      assert.equal(map.floor(...point(x, z)), null)
      assert.equal(ground.floor(...point(x, z)), null)
    }
    for (const x of [920.57, 923.54, 926.38]) assert.equal(map.floor(x, 615.32), null)
  })

  await t.test(
    'Three north flights, both switchbacks and the high stopping point agree with the mesh',
    () => {
      // The integration checkout dispatches this hook before the ordinary
      // ground index. Check its precise contract on the isolated checkout too.
      function floor(x, z, y) {
        const h = towerFloor(x, z, y, 0.4)
        return h === undefined ? map.floor(x, z, y) : h
      }
      assert.equal(towerStairCamera(...point(0.76, -3)), false)
      assert.equal(towerStairCamera(...point(8, -0.56)), false)
      assert.equal(towerStairCamera(...point(-1, -1)), false)
      assert.equal(towerStairCamera(...point(4, 0.25)), false)
      const path = [
        [0.76, -6.5, 0],
        [0.76, -0.56, 0],
        [5.88, -0.56, 3.2],
        [5.88, -1.66, 3.2],
        [2.1, -1.66, 6.4],
        [2.1, -0.56, 6.4],
        [6.79, -0.56, 9.6],
      ]
      for (const walk of [path, path.toReversed()]) {
        let [x, z, y] = walk[0]
        for (const [u, v, top] of walk.slice(1)) {
          const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.09)
          for (let i = 0; i <= steps; i++) {
            const [a, b] = point(x + ((u - x) * i) / steps, z + ((v - z) * i) / steps)
            y = floor(a, b, y)
            assert.notEqual(y, null)
            close(height(a, b, y + 0.27), y, 0.255)
            assert.ok(!hit([a, y + 0.33, b], [a, y + 2.08, b]))
            // Match the two actual chase offsets and the close-quarters
            // fallback. The high landing is above the ground collision index.
            const angle = Math.atan2(point(u, v)[0] - point(x, z)[0], point(u, v)[1] - point(x, z)[1])
            for (const [distance, high] of [
              [8, 5.6],
              [5.65, 2.55],
            ]) {
              const near = towerStairCamera(a, b)
              const d = near ? 0 : map.cameraDistance({ x: a, y, z: b }, angle, distance, high)
              if (y > 0) assert.ok(near)
              if (d > 2.15) {
                const eye = [
                  a - d * Math.sin(angle),
                  y + 1.3 + ((high - 1.3) * d) / distance,
                  b - d * Math.cos(angle),
                ]
                assert.ok(!hit(eye, [a, y + 1.3, b]), 'chase view clips the base')
              } else {
                const aim = [a + 0.26 * Math.sin(angle), y + 1.7, b + 0.26 * Math.cos(angle)]
                assert.ok(!hit([a, y + 1.72, b], aim), 'eye clips the stairs')
              }
            }
          }
          close(y, top)
          x = u
          z = v
        }
      }
      for (const [x, z, h] of [
        [5.88, -0.56, 3.2],
        [2.1, -1.66, 6.4],
        [6.79, -0.56, 9.6],
      ]) {
        close(height(...point(x, z), h + 0.2), h)
        assert.equal(towerFloor(...point(x, -0.17), h, 0.4), null)
      }
      assert.equal(towerFloor(...point(3.5, -1.08), 1.62, 0.4), null)
      assert.equal(towerFloor(...point(3.5, -0.56), 0, 0.4), null)
      assert.equal(towerFloor(900, 600, 0, 0.4), undefined)
    },
  )

  await t.test(
    'Named arrival keeps the door and roof visible in both orientations and clears both drive cameras',
    () => {
      const [, name, x, z] = labels.find(([id]) => id === 'TWR')
      const car = landingAt(...survey([x, z]), name)
      assert.equal(car.view, view)
      assert.equal(coreViews.TWR, view)
      const arrival = map.landing(925, 605, car, name)
      close(arrival.x, 928.25)
      close(arrival.z, 624)
      assert.ok(Math.cos(arrival.angle) < -0.95)
      assert.ok(map.exit(car))
      for (const [distance, y] of [
        [21.06, 18.71],
        [11.81, 4.34],
      ]) {
        const eye = new Vector3(
          car.x - distance * Math.sin(car.angle),
          y,
          car.z - distance * Math.cos(car.angle),
        )
        assert.equal(hit(eye.toArray(), [car.x, 1, car.z]), undefined)
        for (let k = 0; k <= 20; k++) {
          const m = k / 20,
            p = eye.clone().lerp(new Vector3(view[0] - 1.9, view[1] + 0.95, view[2]), m)
          p.y += Math.sin(m * Math.PI) * 32
          assert.equal(hit(p.toArray(), [p.x, p.y + 5, p.z]), undefined)
        }
      }
      for (const aspect of [390 / 844, 844 / 390]) {
        for (let step = 0; step <= 18; step++) {
          const time = 1.18 + 0.09 * step
          const camera = new PerspectiveCamera(aspect < 1 ? 93.5 : 52, aspect, 0.18, 420)
          camera.position.set(view[0] - 2 * time, view[1] + time, view[2])
          camera.lookAt(...view.slice(3))
          camera.updateMatrixWorld()
          for (const target of [
            [926.45, 1.5, 608.35],
            [931, 12.6, 605],
          ]) {
            const pt = new Vector3(...target).project(camera)
            assert.ok(Math.max(Math.abs(pt.x), Math.abs(pt.y)) < 0.96)
            const surface = hit(camera.position.toArray(), target)
            if (target[1] < 2) assert.ok(!surface, 'door obscured at ' + time)
            else assert.ok(surface?.point.y > 10.8, 'cab obscured at ' + time)
          }
        }
      }
    },
  )
})

test('Parking aisle turn, bay entrance and east service lane keep a full car on asphalt', () => {
  const turn = Array.from({ length: 15 }, (_, j) => {
    const a = (j * Math.PI) / 28
    return [919 - 4.5 * Math.cos(a), 624 - 4.5 * Math.sin(a)]
  })
  const bay = nearby(911.5, 624.23, true, 3.5)
  assert.ok(bay && bay.x < 911 && Math.abs(bay.z - 624.23) < 0.6)
  function drive(x, z, y, angle) {
    if (floorAt(x, z, y) === null || !fitsGarage(x, z, angle, y) || nearby(x, z, false, 2.25)) return null
    for (const side of [-carWidth / 2, carWidth / 2]) {
      for (const end of [-carLength / 2, 0, carLength / 2]) {
        const a = x + end * Math.sin(angle) + side * Math.cos(angle)
        const b = z + end * Math.cos(angle) - side * Math.sin(angle)
        if (!onStreet(a, b)) return null
      }
    }
    return 0
  }
  for (const points of [
    [[914.5, 634], ...turn, [939, 619.5]],
    [
      [914.5, bay.z],
      [bay.x, bay.z],
    ],
    [
      [956, 605.5],
      [941.5, 605.5],
    ],
  ]) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'drive', points: path }, null, drive), null)
  }
})
