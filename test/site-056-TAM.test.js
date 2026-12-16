import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { TAM, view } from '../src/sites/056-TAM/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function close(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)
}

test('056 Tamiami Hall', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, ...canvasPaths, fillText() {}, fillRect() {} }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { tamiamiHall } = await import('../src/sites/056-TAM/model.js')
  const root = new Group(),
    plants = []
  tamiamiHall(root, (...p) => plants.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function hit(from, dir, far = 65) {
    return new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, far).intersectObject(
      root,
      true,
    )[0]
  }

  await t.test('Folded roof, tower, low plant and open west end', () => {
    assert.equal(groundPlans.TAM, TAM)
    for (const [x, z, y] of [
      [929, 961, 44.36],
      [1040, 955, 44.36],
      [965, 961.5, 48.63],
      [994, 965, 44.36],
      [1048, 955, 45.855],
    ])
      close(hit([x, 60, z], [0, -1, 0]).point.y, y)
    for (const [x, z] of [
      [953, 964],
      [961, 963],
      [913, 961],
      [907.27, 952.81],
      [1074.35, 959.14],
    ])
      assert.equal(walk.floor(x, z), null, String([x, z]))
    for (const [x, z, y] of [
      [909, 955, 8.72],
      [957.4, 963, 7.375],
      [957.4, 968.2, 3.925],
    ]) {
      assert.equal(walk.floor(x, z), 0)
      close(hit([x, 1, z], [0, 1, 0]).point.y, y)
    }
    // The rounded west cheek narrows the opening a metre inside the entry.
    const width = (z) => [-1, 1].reduce((sum, s) => sum + hit([957.4, 1.65, z], [s, 0, 0]).distance, 0)
    close(width(962), 5.88)
    close(width(963), 5.69)
  })

  await t.test('Eleven glazed lounge levels and staggered, recessed bays facing the lake', () => {
    for (let i = 0; i < 11; i++) {
      const p = hit([1066, 10.32 + i * 3.14, 938], [0, 0, 1])
      assert.ok(p.object.material.envMap)
      close(p.point.z, 949.82, 0.04)
    }
    // The wider pair steps across the same ray on alternate panel courses.
    const sample = (y) =>
      hit([1019.85 - 0.994 * 8.85 - 0.109 * 5, y, 954.66 + 0.109 * 8.85 - 0.994 * 5], [0.109, 0, 0.994])
    const glass = sample(10),
      panel = sample(23)
    assert.ok(glass.object.material.envMap)
    assert.ok(!panel.object.material.envMap)
    close(glass.distance - panel.distance, 0.1325)
  })

  await t.test('Walk the full pavement in both directions without clipping tables, planting or piers', () => {
    function pavement(x, z) {
      const y = hit([x, 1, z], [0, -1, 0])?.point.y
      return y > 0.04 && y < 0.09 && plants.every(([, u, v]) => Math.hypot(x - u, z - v) > 0.56) ? 0 : null
    }
    for (const route of [
      [
        [906, 950.1],
        [906, 956],
        [909, 961.5],
        [911, 966.5],
        [917, 967],
        [918.35, 961],
      ],
      [
        [957.3, 947.1],
        [957.3, 963],
        [957.7, 970],
        [961.7, 970],
        [965.7, 970],
      ],
      [
        [1079.95, 956],
        [1075, 956],
      ],
      [
        [988.94, 944.1],
        [986, 948],
        [985.8, 952.5],
        [986.6, 959.5],
      ],
      [
        [956.2, 974.9],
        [957.5, 971],
        [957.3, 961],
        [957.3, 947.05],
      ],
      ...[956.1, 958.6].map((x) => [
        [x, 947.15],
        [x, 971],
        [959, 974.9],
      ]),
    ])
      for (const points of [route, route.toReversed()]) {
        assert.equal(trace({ points, mode: 'walk' }, walk.floor), null)
        assert.equal(trace({ points, mode: 'walk' }, pavement), null)
      }
    for (let z = 949; z <= 963; z += 0.25) assert.equal(walk.floor(1079.8, z), 0)
  })

  await t.test('Map lands facing the portal and the name stays in frame on both phone orientations', () => {
    const [, name, x, z] = namedPlaces.find(([code]) => code === 'TAM')
    const stop = landingAt(...point([x, z]), name)
    assert.equal(stop.view, coreViews.TAM)
    assert.equal(stop.view, view)
    const p = walk.landing(stop.x, stop.z, stop, name, stop.view)
    close(p.x, 957.14)
    close(p.z, 937)
    assert.equal(
      trace(
        {
          mode: 'walk',
          points: [
            [p.x, p.z],
            [957.4, 970],
          ],
        },
        walk.floor,
      ),
      null,
    )
    for (const [fov, aspect] of [
      [93.45, 390 / 844],
      [52, 844 / 390],
    ])
      for (const r of [0, 1.18, 2.8]) {
        const cam = new PerspectiveCamera(fov, aspect, 0.1, 500)
        cam.position.set(view[0] - 2 * r, view[1] + r, view[2])
        // At full leftward sweep the camera passes the shade tree on the
        // shared promenade. Start beyond its billboard and the path lamp.
        assert.ok(cam.position.z > 935.36 + cam.near)
        cam.lookAt(...view.slice(3))
        cam.updateMatrixWorld()
        for (const x of [955.6, 959.3]) {
          const label = new Vector3(x, 8.1, 959.42)
          const dir = label.clone().sub(cam.position)
          assert.ok(!hit(cam.position.toArray(), dir.toArray(), dir.length() - 0.12))
          label.project(cam)
          assert.ok(Math.abs(label.x) < 0.9 && Math.abs(label.y) < 0.9 && label.z < 1)
        }
      }
  })

  await t.test('Both through lanes and the pull-in to the west lay-by clear the full car', () => {
    const west = [
      [1056, 982.3],
      [1007.2, 983.3],
      [989.05, 983.51],
      [940, 984.8],
    ]
    const east = west.map(([x, z]) => [x, z + 3.1]).reverse()
    function sweep(points, fixedHeading) {
      const block = trace({ mode: 'drive', points }, null, (x, z, y, direction) => {
        const heading = fixedHeading ?? direction
        const c = Math.cos(heading),
          s = Math.sin(heading)
        if (nearby(x, z, false, Math.hypot(carLength, carWidth))) return null
        for (const f of [-carLength / 2, carLength / 2])
          for (const k of [-carWidth / 2, carWidth / 2]) {
            if (!onStreet(x + f * s + k * c, z + f * c - k * s)) return null
          }
        return y
      })
      assert.equal(block, null)
    }
    sweep(west)
    sweep(east)
    // Free Drive slides into a parallel surface space from the street.
    // Approach past the two other stalls without driving along their row.
    const pullIn = [west[0], west[1], [1007.2, 977.65]]
    sweep(pullIn, -1.55)
    sweep(pullIn.toReversed(), -1.55)
  })
})
