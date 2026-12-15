import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Matrix4, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { contacts } from '../src/sites/050-TBDC/grounds.js'
import { SHC, bow, mix, tower, view } from '../src/sites/050-TBDC/plan.js'

test('050 Bell Chapel at East Loop', async (t) => {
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
        createRadialGradient: () => ({ addColorStop() {} }),
        fillRect() {},
      }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { bellChapel } = await import('../src/sites/050-TBDC/model.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    root = new Group(),
    plants = garden()
  scene.add(root)
  bellChapel(root, plants.surveyed, [], new Set())
  const foliage = plants.install(scene)
  batch(root)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function hit(from, to) {
    const origin = new Vector3(...from),
      dir = new Vector3(...to).sub(origin)
    const length = dir.length()
    return new Raycaster(origin, dir.normalize(), 0, length).intersectObject(root, true)[0]
  }
  const height = (x, z, y = 32) => hit([x, y, z], [x, -0.2, z])?.point.y
  const close = (value, expected, tol = 0.1) =>
    assert.ok(Math.abs(value - expected) < tol, `${value} should be within ${tol} of ${expected}`)
  function clear(points, surface = false) {
    for (const p of [points, points.toReversed()]) {
      const obstruction = trace({ mode: 'walk', points: p }, (x, z, y) => {
        if (surface) assert.ok(height(x, z, 0.14) > 0, 'Unpaved at ' + [x, z])
        return walk.floor(x, z, y)
      })
      assert.equal(obstruction, null, 'Obstruction at ' + obstruction)
    }
  }
  await t.test('Distinct crest, lower wings, canopy, supports and solid walls', () => {
    assert.equal(groundPlans.SHC, SHC)
    assert.equal(coreViews.SHC, view)
    close(height(1495, 574.5), 7.25)
    close(height(1545, 586), 6.45)
    close(height(1537, 572), 14.8, 0.35)
    close(height(1513, 590), 6.86)
    close(hit([1513, 1.7, 590], [1513, 9, 590]).point.y, 6.25)
    close(hit([1514, 1.7, 600], [1514, 1.7, 570]).point.z, 583, 0.25)
    close(hit([1508, 1.7, 551], [1508, 1.7, 580]).point.z, 566.9, 0.3)
    for (const [x, z] of [
      [1514, 582.8],
      [1516.8, 589],
      [1509, 591.7],
      [1498, 581],
      [1527, 561],
      [1548.5, 574],
      [1517.17, 596.72],
    ]) {
      assert.equal(walk.floor(x, z), null, 'Closed at ' + [x, z])
    }
    assert.ok(walk.cameraDistance({ x: 1514, z: 585, y: 0 }, 0, 4, 2.6) < 2.5)
    assert.equal(walk.cameraDistance({ x: 1514, z: 585, y: 0 }, Math.PI, 4, 2.6), 4)
  })
  await t.test('The approach has staggered recessed windows and a sealed roof edge', () => {
    for (let i = 9; i <= 14; i++) {
      const a = bow[i - 1],
        b = bow[i]
      const ray = (t, y) => {
        const [x, z] = mix(a, b, t)
        return hit([x, y, z + 1], [x, y, z - 0.4])
      }
      // The pane is behind its adjacent white cheek. The last six lights
      // alternate in height with two particularly low panes near the door.
      const glass = ray(0.7, 2)
      assert.ok(glass.distance > ray(0.28, 2).distance + 0.08)
      const low = ray(0.7, 1.2).distance
      assert.equal(low < 0.98, [10, 12, 13].includes(i))
    }
    for (let z = 571; z < 591; z += 0.15) assert.ok(height(1529, z) > 6, 'Open roof seam at ' + z)
  })
  await t.test('Slanted campanile, four bronze shells, clear air beside and between', () => {
    close(height(tower.x, tower.z), 23.43)
    const p = (u, y, d) => [tower.x + u * 0.509 - d * 0.861, y, tower.z + u * 0.861 + d * 0.509]
    assert.ok(height(1517.68, 597.58) - height(1516.66, 595.86) > 1.3)
    const cross = (u, y) => hit(p(u, y, 2), p(u, y, -2))
    for (const y of [15.64, 17.43, 19.22, 21.01]) {
      assert.equal(cross(0, y)?.object.geometry.type, 'LatheGeometry')
      assert.equal(cross(0.59, y), undefined)
      assert.ok(cross(0.96, y))
      assert.equal(cross(0, y - 0.8), undefined)
    }
  })
  await t.test('Each shared walk has three metres of paving and crosses its join in both directions', () => {
    for (const [name, x, z, dx, dz] of [
      ['west', 1471, 580, 1, 0],
      ['south', 1504, 599, 0, -1],
      ['east', 1554, 595, 0, -1],
    ]) {
      const [a, b] = contacts[name]
      assert.deepEqual(mix(a, b, 0.5), [x, z])
      close(Math.hypot(a[0] - b[0], a[1] - b[1]), 3, 0.01)
      for (const t of [0.04, 0.24, 0.5, 0.76, 0.96]) {
        const [u, v] = mix(a, b, t)
        assert.ok(height(u + dx * 0.03, v + dz * 0.03, 0.14) > 0, name + ' paving ' + t)
        clear([
          [u - dx * 0.6, v - dz * 0.6],
          [u + dx * 0.6, v + dz * 0.6],
        ])
      }
    }
    clear(
      [
        [1471.2, 580],
        [1475.5, 584],
        [1481, 589],
        [1493, 594],
        [1504, 598.5],
        [1510.3, 596],
        [1512.9, 590.6],
        [1514.1, 584.4],
      ],
      true,
    )
    clear(
      [
        [1554, 594.9],
        [1558.9, 592.3],
        [1560, 588],
        [1556, 578],
        [1550, 574.9],
        [1548, 577.6],
      ],
      true,
    )
    clear(
      [
        [1471.4, 580],
        [1473.6, 573],
        [1474.3, 565],
        [1484, 556.3],
        [1490, 555.4],
        [1498, 561],
        [1508, 563],
        [1508, 566],
      ],
      true,
    )
    clear(
      [
        [1508, 563],
        [1511, 562],
        [1513, 557],
        [1523, 554.7],
        [1535, 555.5],
        [1549, 560.7],
        [1556, 568],
        [1560, 581],
        [1560, 588],
      ],
      true,
    )
    clear(
      [
        [1523, 554.7],
        [1531.9, 560],
      ],
      true,
    )
    clear(
      [
        [1490, 555.4],
        [1491.6, 559.9],
      ],
      true,
    )
    clear(
      [
        [1559.6, 588],
        [1555.25, 582.6],
      ],
      true,
    )
    assert.equal(walk.floor(1526, 551.6), null)
    const matrix = new Matrix4(),
      palms = []
    for (const tree of foliage.children)
      if (tree.userData.trunk)
        for (let i = 0; i < tree.count; i++) {
          tree.getMatrixAt(i, matrix)
          const [x, , z] = matrix.elements.slice(12)
          if (z > 585 && x < 1507) {
            palms.push(x)
            assert.equal(walk.floor(x, z), null)
          }
        }
    assert.equal(palms.length, 2)
  })
  await t.test(
    'From a real open stall to the west crossing, plus full-width swept turns on East Loop and drop-off',
    () => {
      const stall = nearby(1434.27, 533.5, true, 0.25)
      assert.ok(stall)
      const exit = walk.exit(stall)
      assert.ok(exit)
      clear([
        [exit.x, exit.z],
        [1429.6, exit.z],
        [1429.6, 540.6],
        [1451, 540.6],
        [1471, 540.6],
        [1471, 566],
        [1471, 580],
      ])
      clear([
        [1449, 583.6],
        [1460, 581.7],
        [1471, 580],
      ])
      const drive = (x, z, y, a) => {
        for (const u of [-carLength / 2, 0, carLength / 2])
          for (const v of [-carWidth / 2, carWidth / 2]) {
            if (!onStreet(x + u * Math.sin(a) + v * Math.cos(a), z + u * Math.cos(a) - v * Math.sin(a)))
              return null
          }
        return nearby(x, z, false, 2.25) ? null : floorAt(x, z, y)
      }
      for (const points of [
        [
          [1474, 598],
          [1484, 598.4],
          [1495, 600.7],
          [1504, 604.8],
          [1511, 608.9],
          [1517, 613.7],
          [1525, 621.1],
        ],
        [
          [1459.8, 541],
          [1458.2, 560],
          [1458.7, 575],
          [1461, 584],
          [1468, 599],
          [1474, 608],
          [1481, 617],
        ],
        [
          [1465.9, 541],
          [1464.4, 560],
          [1464.8, 575],
          [1467.3, 584],
          [1474, 597],
          [1480, 607],
          [1486, 614],
        ],
      ])
        for (const route of [points, points.toReversed()])
          assert.equal(trace({ mode: 'drive', points: route }, null, drive), null)
    },
  )
  await t.test('Named walking stop, both driving cameras and the flight to the chapel stay clear', () => {
    const [, title, x, z] = labels.find(([code]) => code === 'SHC')
    const p = landingAt(...point([x, z]), title)
    assert.equal(p.view, view)
    const landing = walk.landing(...point([x, z]), p, title)
    assert.ok(landing && walk.floor(landing.x, landing.z, 0, p) === 0)
    const eye = new Vector3(...view.slice(0, 3))
    for (const [d, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const start = new Vector3(p.x - Math.sin(p.angle) * d, h, p.z - Math.cos(p.angle) * d)
      assert.ok(!hit(start.toArray(), [p.x, 1, p.z]))
      for (let j = 0; j <= 40; j++) {
        const a = start.clone().lerp(eye.clone().add(new Vector3(-1.9, 0.95, 0)), j / 40)
        a.y += 32 * Math.sin((j * Math.PI) / 40)
        assert.ok(!hit(a.toArray(), [a.x, a.y + 5, a.z]))
      }
    }
  })
})
