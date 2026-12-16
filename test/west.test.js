import { canvasPaths } from './textures.js'
import { westDrives } from './west-drives.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { inCrossing } from '../src/markings.js'
import { greenBridge, greenDecks, obscuresPlayer } from '../src/passages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { onStreet, roads } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { greenCourt, porchHeight } from '../src/west-site.js'

test('Both Student Health aisles keep clear entrances and six reserved bays out of game parking', () => {
  const spaces = lotSpaces.filter(({ x, z }) => x > 860 && x < 925 && z > 617 && z < 677)
  assert.equal(spaces.length, 36)
  const reserved = spaces.filter((b) => b.use === 'accessible')
  assert.equal(reserved.length, 6)
  for (const bay of reserved) {
    assert.equal(nearby(bay.x, bay.z, true, 1.9), null)
    assert.ok(Math.abs(bay.width - 3.58) < 0.02)
  }
  assert.ok(nearby(909.47, 641.55, true, 0.25))
  const west = landingAt(884, 551)
  for (const bay of reserved) assert.ok(Math.hypot(west.x - bay.x, west.z - bay.z) > 4.6)
  for (const [x, z] of [
    [889.2, 674.55],
    [918, 657.4],
  ]) {
    assert.ok(inCrossing(x, z))
    assert.ok(spaces.every((b) => Math.hypot(b.x - x, b.z - z) > 5))
  }
  assert.equal(nearby(915.78, 659.13, false, 3.65), null)
})

function drive(x, z, y, angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  if (nearby(x, z, false, 2.25)) return null
  for (const a of [-carLength / 2, 0, carLength / 2])
    for (const b of [-carWidth / 2, 0, carWidth / 2])
      if (!onStreet(x + s * a + c * b, z + c * a - s * b)) return null
  return 0
}
test('The convertible clears the two parking aisles, both parking turns and the entire Green School loop', () => {
  assert.ok(greenCourt(roads)[1].length >= 10)
  assert.ok(!onStreet(962.2, 583.45) && !onStreet(859.01, 642.31))
  for (const course of Object.values(westDrives))
    for (const points of [course, course.toReversed()])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, JSON.stringify(points[0]))
})
function mockTextures(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
      }),
    }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
}

test('The north steps, bypass and four independent southern links have real clearance', async (t) => {
  mockTextures(t)
  const { passages } = await import('../src/architecture.js')
  const { westGrounds } = await import('../src/west-grounds.js')
  const root = new Group(),
    scene = new Group()
  scene.add(root)
  passages(root, scene)
  westGrounds(root, (kind, x, z) => {
    if (kind < 2) {
      assert.equal(onStreet(x, z), false, String([x, z]))
      cyl(root, 0x625339, x, 1.8, z, 0.38, 3.6)
    }
  })
  batch(root)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const hit = (x, y, z, dy) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(0, dy, 0), 0, 6).intersectObject(scene, true)[0]?.point.y
  assert.equal(walk.floor(914, 542.1), null)
  assert.equal(walk.floor(910.32, 548.84), null)
  for (const x of [916, 919.6, 922.04]) {
    for (const direction of [1, -1]) {
      let y = 0
      for (let i = 0; i <= 105; i++) {
        const z = (direction > 0 ? 534.7 : 545.2) + direction * 0.1 * i
        y = walk.floor(x, z, y)
        assert.ok(Number.isFinite(y) && Math.abs(y - porchHeight(x, z)) < 0.02, JSON.stringify([x, z, y]))
      }
    }
    for (const z of [537, 539.5, 543]) {
      const h = hit(x, 1, z, 1)
      assert.ok(h > 4.32 && h < 4.41)
      if (x < 921) assert.ok(Math.abs(hit(x, 1, z, -1) - porchHeight(x, z)) < 0.01)
    }
  }
  const player = { x: 922.3, z: 581.8 }
  assert.ok(!obscuresPlayer(greenBridge, { ...player, y: 4 }, player))
  assert.ok(obscuresPlayer(greenBridge, { ...player, y: 18 }, player))
  for (const top of greenDecks)
    for (const x of [921.24, 922.29, 923.45])
      for (const z of [581.05, 581.8, 582.55]) {
        assert.ok(Math.abs(hit(x, top + 1.5, z, -1) - top) < 0.01)
        assert.ok(Math.abs(hit(x, top - 1, z, 1) - (top - 0.28)) < 0.01)
      }
})

test('Both wings meet each deck and the canopy, and the spiral stair returns to the court', async (t) => {
  mockTextures(t)
  const { westWing } = await import('../src/sites/036A-SIPA2/model.js')
  const { greenSchool } = await import('../src/sites/036-SIPA1/model.js')
  const { flights, turns } = await import('../src/sites/036A-SIPA2/plan.js')
  const { westGrounds } = await import('../src/west-grounds.js')
  const joined = new Group()
  for (const [build, dx, end] of [
    [westWing, -1, 921.05],
    [greenSchool, 1, 923.6],
  ]) {
    const shell = new Group()
    build(shell, () => {})
    shell.updateMatrixWorld(true)
    for (const y of greenDecks) {
      for (const z of [581.02, 581.8, 582.58]) {
        const p = new Vector3(922.3, y + 0.77, z),
          v = new Vector3(dx, 0, 0)
        const hit = new Raycaster(p, v, 0, 2).intersectObject(shell, true)[0]
        assert.ok(hit && dx * (end - hit.point.x) > 0.03, JSON.stringify([dx, y, z, hit?.point.x]))
      }
    }
    joined.add(shell)
  }
  westGrounds(joined, () => {})
  joined.updateMatrixWorld(true)
  for (const z of [545.1, 546.3]) {
    for (const x of [908.55, 909.35, 910, 915, 918, 921, 923.12, 923.32]) {
      const hit = new Raycaster(new Vector3(x, 3.7, z), new Vector3(0, 1, 0), 0, 1.13)
      assert.ok(hit.intersectObject(joined, true).length, 'gap at ' + [x, z])
    }
  }
  batch(joined)
  joined.updateMatrixWorld(true)
  const walk = walkingMap(joined)
  const points = [...turns, ...turns, turns[0]]
  for (const [path, start, end] of [
    [points, 0, greenDecks[1]],
    [points.toReversed(), greenDecks[1], 0],
  ]) {
    let y = start
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      for (let j = 0; j <= 45; j++) {
        const a = x + ((u - x) * j) / 45,
          b = z + ((v - z) * j) / 45
        y = walk.floor(a, b, y)
        assert.ok(Number.isFinite(y), 'blocked at ' + [a, b])
        assert.equal(walk.cameraDistance({ x: a, y, z: b }, 0, 4, 2.6), 0)
      }
    }
    assert.ok(Math.abs(y - end) < 0.02)
  }
  assert.equal(flights.length, 6)
})
