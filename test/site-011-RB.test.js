import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, TextureLoader, Texture, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { labels, point, onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { campusPoint as at, RB, view, rotation } from '../src/sites/011-RB/plan.js'
import edges from '../src/sites/011-RB/edges.json' with { type: 'json' }

function near(value, expected, tol = 0.035) {
  assert.ok(
    Number.isFinite(value) && Math.abs(value - expected) < tol,
    `Expected ${expected} ± ${tol}, got ${value}`,
  )
}

test('Ryder Business Building and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
        scale() {},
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
  const { ryder } = await import('../src/sites/011-RB/model.js')
  const { garden } = await import('../src/landscape.js')
  const root = new Group(),
    scene = new Group(),
    plants = garden(),
    positions = []
  scene.add(root)
  ryder(root, (...p) => {
    plants.surveyed(...p)
    positions.push(p)
  })
  batch(root)
  const foliage = plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  const hit = (from, dir) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 100).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const xyz = (x, y, z) => {
    const [u, v] = at([x, z])
    return [u, y, v]
  }
  const up = [0, 1, 0],
    down = [0, -1, 0]
  const height = (x, z) => 32 - hit(xyz(x, 32, z), down)
  const floor = (x, z, y = 0) => walk.floor(...at([x, z]), y)
  function cross(points, start = 0, end = 0) {
    for (const [p, y] of [
      [points, start],
      [points.toReversed(), end],
    ])
      assert.equal(trace({ mode: 'walk', points: p, y }, walk.floor), null, JSON.stringify(p))
  }

  await t.test('The lantern, east terraces, hall and west cantilever have different silhouettes', () => {
    assert.equal(groundPlans.RB, RB)
    near(height(36.8, 8.5), 19.34, 0.1)
    near(height(3, 22), 13.98)
    near(height(52, 18), 13.98)
    near(height(52, 21), 9.12)
    near(height(52, 26), 4.53)
    for (const x of [-3, 76]) {
      near(height(x, 12.7), 13.48)
      assert.equal(floor(x, 12.7), null)
    }
    for (const [x, z] of RB.flat()) assert.ok(!onStreet(x, z))
    for (const [x, z] of [
      [4, 6],
      [35, 5],
      [59, 21],
      [36.8, 20],
      [52, 25],
      [8, 22],
    ])
      assert.equal(floor(x, z), null)
    near(hit(xyz(2, 1.7, 20), up), 2.75)
  })
  await t.test('Twelve open north bays beneath two rows of punched windows', () => {
    const northWall = [Math.sin(rotation), 0, Math.cos(rotation)]
    for (const flip of [(x) => x, (x) => 73.6 - x]) {
      for (let i = 0; i < 9; i++) {
        const x = flip(((i + 0.5) * 27.8) / 9)
        for (const y of [6.62, 10.69]) {
          near(hit(xyz(x, y, -1), northWall), 0.83)
          near(hit(xyz(x + 0.94, y, -1), northWall), 0.78)
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = flip(9.4 + (18.4 * (i + 0.5)) / 6)
        near(hit(xyz(x, 2, 0.21), up), 1.69)
        for (const s of [-1, 1]) {
          assert.equal(floor(x + (s * 18.4) / 12, 0.18, 0.62), null)
          cross([at([x + s * 0.44, -2]), at([x + s * 0.44, 1.46])], 0.62, 0.62)
        }
        assert.equal(floor(x, 2.75, 0.62), null)
      }
      cross([at([flip(10.36), -10]), at([flip(10.36), 1.45]), at([flip(28.65), 1.45])], 0, 0.62)
      cross([at([flip(23.2), -8]), at([flip(23.2), -1.5]), at([flip(29.45), -1.12])], 0, 0.62)
      for (let i = 0; i < 4; i++) {
        const z = -4.88 + i * 0.38,
          y = (i + 1) * 0.155
        near(floor(flip(23.2), z, y), y)
        near(2 - hit(xyz(flip(23.2), 2, z), down), y)
      }
      // Stop at the angled door leaf and the metal handrail return.
      assert.equal(floor(flip(30.21), 0.09, 0.62), null)
      assert.equal(floor(flip(24.75), -4, 0.36), null)
    }
  })
  await t.test('South and west thresholds sit behind the open corner and recessed door pairs', () => {
    for (const z of [17.55, 20.65, 23.75]) {
      cross([at([-1, z]), at([2.4, z])])
      near(hit(xyz(0.2, 1.7, z), up), 1.37)
    }
    for (const z of [16, 19.1, 22.2, 25.3]) assert.equal(floor(0.1, z), null)
    for (const s of [-1, 1]) {
      const x = 21.6 + s * 1.25
      cross([at([21.6, 29]), at([21.6, 25.7]), at([x - s * 0.69, 24.74])])
      assert.equal(floor(x, 24.05), null)
      cross([at([36.85, 28]), at([36.85 + s * 0.94, 21.1])])
      assert.equal(floor(36.85 + s * 0.94, 20.23), null)
    }
    cross([at([56.53, -2.8]), at([56.53, 1.35]), at([55.3, 1.68])], 0.62, 0.62)
    assert.equal(floor(55.3, 2.56, 0.62), null)
  })
  await t.test('CW8 and CBC meet clear, paved sections at their declared widths', () => {
    assert.deepEqual(edges, [
      {
        id: 'rb-cw8',
        kind: 'covered-walk',
        point: [909.35, 0, 472.2],
        width: 2.79,
        heading: 215,
        owner: 'CW8-CW8',
      },
      { id: 'rb-cbc', kind: 'sidewalk', point: [918.5, 0, 435], width: 3.6, heading: 0, owner: '030-CBC' },
    ])
    for (const {
      point: [x, , z],
      width,
      heading,
      kind,
    } of edges) {
      const a = (heading * Math.PI) / 180
      const sample = (d, u) => [x - Math.sin(a) * d + Math.cos(a) * u, z + Math.cos(a) * d + Math.sin(a) * u]
      for (const u of [-1, 0, 1].map((s) => s * (width / 2 - 0.03))) {
        const [X, Z] = sample(0.13, u)
        near(hit([X, 1, Z], down), kind === 'covered-walk' ? 0.932 : 0.952, 0.012)
        if (kind === 'covered-walk') near(hit([X, 1, Z], up), 2.71)
        cross([sample(-0.7, u), sample(0.58, u)])
      }
    }
    cross([[907.9, 474.25], [909.35, 472.2], at([0.08, 23.65]), at([3.4, 21.8]), at([4.15, 22.17])])
    cross(
      [
        [918.5, 429],
        [918.5, 435],
        [918.5, 436.2],
        at([10.38, -9.3]),
        at([10.38, 1.45]),
        at([26.7, 1.45]),
        at([28.65, 0.9]),
      ],
      0,
      0.62,
    )
    cross([at([1.6, 28]), at([1.6, 21]), at([3.12, 17])])
    cross([[950.55, 484.4], [949.9, 476], at([36.8, 25]), at([36.8, 21.02])])
    cross([[998, 445], [990, 448], [986.2, 450.2], at([74.7, 6.9])])
    for (const [x, z] of [
      [3.12, 16],
      [5, 22.17],
      [73.6, 6.9],
      [37.7, 20.1],
    ])
      assert.equal(floor(x, z), null)
    for (const [kind, x, z, , base] of positions) {
      assert.ok(!onStreet(x, z))
      if (!base) assert.equal(hit([x, 1, z], down), Infinity)
      if (kind < 2 && !base) assert.equal(walk.floor(x, z), null)
    }
    assert.equal(positions.filter(([k, , , , y]) => !k && y > 0).length, 6)
  })

  await t.test('Loop, service turn and parking aisle clear the car in both directions', () => {
    function drive(x, z, y, a) {
      if (!fitsGarage(x, z, a, y) || nearby(x, z, false, 2.25)) return null
      for (const side of [-carWidth / 2, carWidth / 2]) {
        const X = x + Math.cos(a) * side,
          Z = z - Math.sin(a) * side
        if (floorAt(X, Z, y) === null || nearby(X, Z, false, 1.47)) return null
        assert.ok(hit([X, 1.1, Z], [Math.sin(a), 0, Math.cos(a)]) > carLength / 2)
      }
      return 0
    }
    for (const r of [
      [
        [929, 388],
        [929, 399],
        [930, 407],
        [932, 413],
        [935, 416],
        [941, 418],
        [961, 417],
        [965, 415],
        [967, 410],
        [967, 392],
      ],
      [
        [1011, 406],
        [1010, 419],
        [1008, 429],
        [1004, 437],
        [1001, 443],
        [996, 447],
        [990, 450],
      ],
      [
        [1012, 400],
        [1012, 409],
        [1013, 412],
        [1015, 414],
        [1020.41, 414.34],
      ],
    ])
      for (const points of [r, r.toReversed()])
        assert.equal(trace({ mode: 'drive', points }, null, drive), null)
    const bay = nearby(1020.41, 414.34, true, 0.4)
    assert.ok(bay && walk.exit(bay))
    cross(
      [
        [1018.5, 414.34],
        [1014, 414.34],
        [1008, 420],
        [1001, 424],
        [991, 426],
        [978, 411],
        [978, 419],
        [976.5, 427],
        [971, 432],
        [975, 436],
        at([63.2, -9.2]),
        at([63.2, 1.4]),
        at([55.3, 1.4]),
      ],
      0,
      0.62,
    )
  })
  await t.test('Named street and walking cameras face the atrium in both orientations', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'RB')
    assert.equal(coreViews.RB, view)
    const pin = point([x, z])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const p = walk.landing(...pin, undefined, name)
    near(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(58, aspect, 0.18, 420)
      camera.position.set(...view.slice(0, 3))
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const target of [
        [36.8, 19.3, 8.5],
        [36.8, 9, -6.45],
        [36.8, 0.64, -10],
      ]) {
        const screen = new Vector3(...xyz(...target)).project(camera)
        assert.ok(Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1 && screen.z < 1)
      }
    }
  })
})
