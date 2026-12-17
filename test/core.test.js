import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { caseX, caseZ } from '../src/sites/008-CASE/plan.js'
import { coreViews } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { garages, walkRoute } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { namedPlaces, point } from '../src/streets.js'

// Build the actual meshes without a GPU. Only label rasterization and image
// loading need stubs. This catches props and upper walls missing from the map.
test('The modeled passages and both Free Drive camera paths stay clear', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { greenLibrary } = await import('../src/sites/005-GL/model.js')
  const { grahamCenter } = await import('../src/sites/003-GC/model.js')
  const { primeraCasa } = await import('../src/sites/001-PC/model.js')
  const { deuxiemeMaison } = await import('../src/sites/002-DM/model.js')
  const { computing } = await import('../src/sites/008-CASE/model.js')
  const { stocker } = await import('../src/sites/038-ASTRO/model.js')
  const { healthCenters } = await import('../src/health.js')
  const scene = new Group()
  for (const build of [
    greenLibrary,
    grahamCenter,
    primeraCasa,
    deuxiemeMaison,
    computing,
    stocker,
    healthCenters,
  ])
    build(scene, () => {})
  scene.updateMatrixWorld(true)

  function clear(start, end) {
    const dir = end.clone().sub(start)
    const length = dir.length()
    const hits = new Raycaster(start, dir.normalize(), 0, length).intersectObject(scene, true)
    assert.equal(hits.length, 0, 'Obstruction from ' + start.toArray() + ' to ' + end.toArray())
  }
  for (const y of [1.75, 2.6]) {
    for (const [x, z, u, v] of [
      [1128, 509.6, 1215, 509.6],
      [1145, 646, 1221, 646],
      [1153, 681, 1214, 681],
      [1083.5, 599, 1102.6, 599],
      [1272.6, 672, 1272.6, 661],
    ])
      clear(new Vector3(x, y, z), new Vector3(u, y, v))
  }
  // A roof may cross a route. Solid walls, piers and low obstructions may
  // not. Check both the actual triangle surfaces and Roary’s shoulder width.
  const walk = walkingMap(scene)
  await t.test('CASE steps from one storey to four, with an open court and separate lake bridge', () => {
    function height(x, z) {
      const start = new Vector3(caseX + x, 24, caseZ + z)
      const ray = new Raycaster(start, new Vector3(0, -1, 0), 0, 25)
      return ray.intersectObject(scene, true)[0].point.y
    }
    for (const s of [-1, 1]) {
      assert.ok(Math.abs(height(s * 17, -25) - 4.44) < 0.1, 'single-storey north lab')
      assert.ok(Math.abs(height(s * 16, 37) - 8.7) < 0.1, 'two-storey lake wing')
      assert.ok(Math.abs(height(s * 18, 0) - 17.08) < 0.1, 'transverse spine')
      assert.ok(height(s * 39.57, 7.71) > 18, 'tower')
      assert.ok(Math.abs(height(s * 4, 30) - 4.4) < 0.1, 'mural bridge')
    }
    assert.ok(Math.abs(height(0, 20) - 1.28) < 0.05, 'open raised palm court')
    clear(new Vector3(caseX + 13, 1.8, caseZ + 41), new Vector3(caseX + 13, 1.8, caseZ + 34))
  })
  await t.test('Both CASE wing entrances have clear openings below the concrete lintels', () => {
    for (const s of [-1, 1]) {
      // Check the meshes as well as the walking surface. A solid panel
      // between the piers can be invisible to the elevated floor test.
      const point = (x, y, z) => new Vector3(caseX + s * x, y, caseZ + z)
      for (const z of [29.3, 29.89, 30.5])
        for (const y of [4.65, 6.1, 7.1]) clear(point(7, y, z), point(10.1, y, z))
      const up = new Raycaster(point(8.55, 6.1, 29.89), new Vector3(0, 1, 0), 1, 1.55)
      assert.ok(up.intersectObject(scene, true).length, 'overhead lintel')
      for (const z of [29, 30.8])
        assert.equal(walk.floor(caseX + s * 8.4, caseZ + z, 4.4), null, 'pier blocks shoulder')
      assert.equal(walk.floor(caseX + s * 10.36, caseZ + 29.89, 4.4), null, 'stop at wing door')
    }
  })
  await t.test('Both side stairs lead up to the mural bridge and back down without crossing a rail', () => {
    const [, name] = namedPlaces.find(([id]) => id === 'CASE')
    const here = walk.landing(caseX, caseZ, undefined, name)
    assert.ok(here.z > caseZ + 44 && Math.cos(here.angle) < -0.9, 'facing CASE from the lake')
    function cross(x, z, u, v, previous) {
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.095)
      for (let i = 0; i <= steps; i++) {
        const a = x + ((u - x) * i) / steps,
          b = z + ((v - z) * i) / steps
        previous = walk.floor(caseX + a, caseZ + b, previous)
        assert.notEqual(previous, null, 'blocked at ' + a + ', ' + b)
      }
      return previous
    }
    for (const s of [-1, 1]) {
      const path = [
        [s * 2.07, 28, 0],
        [s * 2.07, 36, 2.2],
        [0, 36, 2.2],
        [0, 30, 4.4],
        [s * 10.1, 30, 4.4],
      ]
      for (const points of [path, path.slice().reverse()]) {
        let [x, z, y] = points[0]
        for (const [u, v, h] of points.slice(1)) {
          y = cross(x, z, u, v, y)
          assert.equal(y, h)
          x = u
          z = v
        }
      }
      assert.equal(walk.floor(caseX + s * 1.15, caseZ + 35, 2.2), null, 'rail at landing')
      assert.equal(walk.floor(caseX + s * 4, caseZ + 31.17, 4.4), null, 'south bridge rail')
      assert.equal(walk.floor(caseX + s * 4, caseZ + 31.17, 0), 0, 'pass below the mural')
    }
    assert.equal(walk.floor(caseX, caseZ + 37.65, 2.2), null, 'curved outer rail')
    assert.equal(walk.floor(caseX, caseZ + 28.63, 4.4), null, 'north bridge rail')
  })
  await t.test('CASE north approach climbs the court and returns to grade before the mural', () => {
    const x = caseX + 4.25
    for (const eye of [1.75, 2.6]) {
      const path = [
        [-36, 0],
        [7.12, 0],
        [9.08, 1.28],
        [25.32, 1.28],
        [27.28, 0],
        [46, 0],
      ]
      for (let i = 1; i < path.length; i++) {
        const point = ([z, y]) => new Vector3(x, y + eye, caseZ + z)
        clear(point(path[i - 1]), point(path[i]))
      }
    }
    for (const dir of [-1, 1]) {
      let y = 0
      for (let i = 0; i <= 500; i++) {
        const z = 5 + dir * 82 * (i / 500 - 0.5)
        const next = walk.floor(x, caseZ + z, y)
        assert.ok(Number.isFinite(next) && Math.abs(next - y) < 0.15, 'CASE passage at ' + z)
        if (z < 7 || z > 27.3) assert.equal(next, 0)
        if (z > 9.1 && z < 25.3) assert.ok(Math.abs(next - 1.28) < 0.01)
        y = next
      }
    }
  })
  for (const [code, x, z, u, v] of [
    ['AHC1', 1447.68, 412, 1447.68, 446],
    ['AHC2', 1444, 408, 1444, 421],
    ['AHC3', 1449.87, 309.24, 1423.36, 335.76],
    ['AHC4', 1318.9, 226, 1318.9, 266],
    ['AHC5', 1405.5, 238.38, 1457, 238.38],
    ['AHC5 garden', 1414, 253.65, 1476, 253.65],
    ['Stocker', 1298, 394.68, 1314, 394.68],
  ]) {
    for (const y of [1.75, 2.6]) clear(new Vector3(x, y, z), new Vector3(u, y, v))
    for (let i = 0; i <= 500; i++) {
      const a = x + ((u - x) * i) / 500,
        b = z + ((v - z) * i) / 500
      assert.equal(walk.floor(a, b, 0), 0, code + ' at ' + a + ', ' + b)
    }
  }
  for (const [garage, destination] of [
    [4, 4],
    [4, 5],
    [5, 5],
  ]) {
    const path = walkRoute(
      garages.find((g) => g.number === garage),
      garages.find((g) => g.number === destination),
    )
    for (let i = 0; i <= 150; i++) {
      const p = path.sample(path.length - i * 0.2)
      assert.equal(walk.floor(p.x, p.z, 0), 0, 'Class approach from PG' + garage)
    }
  }
  for (const [code, [x, y, z]] of Object.entries(coreViews)) {
    const [, name, u, v] = namedPlaces.find(([id]) => id === code)
    const p = landingAt(...point([u, v]), name)
    for (const [distance, height] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const eye = new Vector3(p.x - Math.sin(p.angle) * distance, height, p.z - Math.cos(p.angle) * distance)
      clear(eye, new Vector3(p.x, 1, p.z))
      // Check the final descent from the plaza for overhead projections.
      for (let i = 0; i <= 20; i++) {
        const mix = i / 20
        const camera = eye.clone().lerp(new Vector3(x - 1.9, y + 0.95, z), mix)
        camera.y += 32 * Math.sin(Math.PI * mix)
        clear(camera, camera.clone().add(new Vector3(0, 5, 0)))
      }
    }
  }
})
