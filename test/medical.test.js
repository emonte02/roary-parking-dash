import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { lotSpaces, nearby } from '../src/route.js'
import { floorAt, garages } from '../src/garages.js'
import { batch, cyl } from '../src/art.js'
import { medicineBridge, obscuresPlayer } from '../src/passages.js'
import { eastWalk, medicalPaths } from '../src/medical-site.js'
import { onStreet, stalls } from '../src/streets.js'
import { trace } from '../scripts/sites/checks.mjs'
import { walkingMap } from '../src/walking.js'

function mockTextures(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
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

test('The third-floor medicine bridge carries the rooftop walk above the east approach', async (t) => {
  mockTextures(t)
  const { passages } = await import('../src/architecture.js')
  const scene = new Group(),
    piers = new Group()
  scene.add(piers)
  passages(piers, scene)
  batch(piers)
  scene.updateMatrixWorld(true)
  const hit = (from, dir, far = 20) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir), 0, far).intersectObject(scene, true)[0]
  for (const x of [1448.6, 1450.35, 1452.1]) {
    const soffit = hit([x, 1, 412.45], [0, 1, 0])
    const deck = hit([x, 16, 412.45], [0, -1, 0])
    assert.ok(Math.abs(soffit.point.y - 8.88) < 0.01)
    assert.ok(Math.abs(deck.point.y - 13.325) < 0.01)
  }
  const east = new Vector3(1450.35, 0, 413)
  assert.equal(obscuresPlayer(medicineBridge, new Vector3(1450.35, 7.4, 413), east), false)
  assert.equal(obscuresPlayer(medicineBridge, new Vector3(1450.35, 12, 413), east), true)
  const walking = walkingMap(piers)
  for (const z of [405.84, 410.3, 414.76, 419.22]) assert.equal(walking.floor(1452, z), null)
  for (const path of [
    [
      [1447.68, 412],
      [1447.68, 420],
    ],
    [
      [1444, 408],
      [1444, 419],
    ],
    [
      [1444, 412.45],
      [1469.2, 412.45],
    ],
    eastWalk,
  ]) {
    for (const points of [path, path.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points }, walking.floor), null)
  }
  for (const ring of medicalPaths) for (const [x, z] of ring) assert.ok(!onStreet(x, z))

  // Once assembled, the span itself hides the former view of the
  // chamfer. Probe both facades separately from inside the link, then
  // trace the finished underside without excluding any objects.
  const { ahc1 } = await import('../src/sites/021-AHC1/model.js')
  const { ahc2 } = await import('../src/sites/021A-AHC2/model.js')
  const walls = new Group()
  ahc1(walls, () => {})
  ahc2(walls, () => {})
  batch(walls)
  scene.add(walls)
  scene.updateMatrixWorld(true)
  for (let i = 0; i <= 40; i++) {
    const x = 1448.35 + i / 10
    for (const y of [9.1, 11.1, 13.1]) {
      for (const sign of [-1, 1]) {
        const sight = new Raycaster(new Vector3(x, y, 412), new Vector3(0, 0, sign), 0, 13)
        const contact = sight.intersectObject(walls, true)[0]
        assert.ok(contact, 'Missing bridge landing at ' + [x, y, sign])
        assert.ok(sign > 0 ? contact.point.z <= 422 : contact.point.z >= 399.9)
      }
    }
  }
  for (const x of [1448.39, 1450.35, 1452.31]) {
    for (let j = 0; j <= 190; j++) {
      const z = 403.4 + j / 10
      const ceiling = hit([x, 3, z], [0, 1, 0], 6)
      assert.ok(ceiling && ceiling.point.y > 4.17, `Missing ceiling at ${x}, ${z}`)
      if (z >= 405 && z <= 419.9) assert.ok(ceiling.point.y >= 8.43)
    }
  }
})

test('AHC1 reserved rows open onto the aisle without creating playable vacancies', () => {
  const bays = lotSpaces.filter(({ x, z }) => x > 1410 && x < 1447 && z > 451 && z < 471)
  assert.equal(bays.length, 8)
  assert.equal(bays.filter(({ use }) => use === 'accessible').length, 7)
  assert.equal(bays.filter(({ use }) => use === 'service').length, 1)
  assert.ok(bays.some(({ open }) => open))
  for (const bay of bays) {
    assert.equal(nearby(bay.x, bay.z, true, 3), null)
    for (let j = 0; j <= 70; j++) {
      const z = bay.z + ((461.5 - bay.z) * j) / 70
      for (const dx of [-1.1, 0, 1.1]) assert.equal(floorAt(bay.x + dx, z), 0)
    }
  }
  assert.equal(floorAt(1440, 474), null)
  assert.ok(nearby(1387.55, 472.09, true, 0.2))
})

test('AHC1 shade, hedge and wheel stops leave both parking approaches and all four access aisles open', async (t) => {
  mockTextures(t)
  const { medicalGrounds } = await import('../src/medical-grounds.js')
  const scene = new Group()
  medicalGrounds(scene, (type, x, z) => {
    if (type < 2) cyl(scene, 0, x, 3, z, 0.32, 6)
    assert.equal(onStreet(x, z), false)
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  const { floor } = walkingMap(scene)
  assert.equal(floor(1399, 465.6), null)
  assert.equal(floor(1417, 406.05), null)
  assert.equal(floor(1435.75, 417.34), null)
  const routes = [
    [
      [1387.55, 472.09],
      [1387.55, 469],
      [1384.6, 464],
      [1384.6, 456],
    ],
    [
      [1380, 468.6],
      [1373.4, 463.8],
    ],
    [
      [1415.43, 452.3],
      [1415.43, 461.5],
    ],
    [
      [1414, 471.67],
      [1448.5, 471.67],
      [1448.5, 457.89],
    ],
    [
      [1448.5, 472.98],
      [1464, 472.98],
      [1462, 465.4],
      [1464, 457.6],
    ],
    ...[1421.1, 1431.6, 1442.1].map((x) => [
      [x, 461.5],
      [x, 471.67],
    ]),
  ]
  for (const route of routes)
    for (const points of [route, route.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points }, floor), null)
})

test('Market Station keeps every rooftop stripe on the deck with one upward face', async (t) => {
  mockTextures(t)
  const { roofStripes } = await import('../src/roof-stripes.js')
  const g = garages.find((garage) => garage.number === 5)
  const bays = stalls.filter(([, , , n]) => n === g.number)
  const paint = roofStripes(g, 19.994, stalls)
  assert.equal(paint.geometry.index.count, 6)
  assert.equal(paint.count, 2 * bays.length)
  assert.equal(paint.geometry.attributes.normal.getY(0), 1)
  assert.ok(Math.abs(3.82 + paint.position.y - 23.814) < 1e-5)
  const matrix = new Matrix4()
  for (const [i, [x, z, angle]] of bays.entries()) {
    for (const side of [-1, 1]) {
      paint.getMatrixAt(2 * i + (side + 1) / 2, matrix)
      const center = new Vector3().setFromMatrixPosition(matrix)
      assert.ok(Math.abs(center.x + g.cx - x - side * 1.335 * Math.cos(angle)) < 1e-4)
      assert.ok(Math.abs(center.z + g.cz - z + side * 1.335 * Math.sin(angle)) < 1e-4)
    }
  }
  assert.equal(floorAt(1339, 140, 0), null)
  assert.equal(floorAt(1339, 151.5, 0), 0)
})
