import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, group } from '../src/art.js'
import { fitsGarage, floorAt, garageHeading, garages, openGarageBay } from '../src/garages.js'
import { showBayBanner } from '../src/parking-art.js'
import { front, upper } from '../src/sites/PG2-PG2/model.js'
import { walkingMap } from '../src/walking.js'

const garage = garages.find((g) => g.name === 'PG2')
const near = (actual, expected, tolerance = 0.03) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)

function distance(root, from, vector, limit = 40) {
  const ray = new Raycaster(new Vector3(...from), new Vector3(...vector), 0, limit)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

test('Blue Garage elevation, paint and both street thresholds', async (t) => {
  const previous = globalThis.document
  const context = {
    scale() {},
    rotate() {},
    translate() {},
    save() {},
    restore() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    stroke() {},
    fillText() {},
    measureText: (text) => ({ width: text.length * 56 }),
    createLinearGradient: () => ({ addColorStop() {} }),
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })

  const root = new Group()
  const base = group(root),
    shell = group(root),
    roof = group(root, garage.cx, 3.82, garage.cz)
  const paint = upper(roof, garage, 3.82, 0x253e82)
  front(base, shell, garage, 0x253e82)
  for (const part of [base, shell, roof]) batch(part)
  root.updateMatrixWorld(true)

  await t.test('Deck stays below shared paint, four stairs and the taller southwest lift', () => {
    const height = (x, z) => 30 - distance(roof, [x, 30, z], [0, -1, 0])
    const deck = height(1369, 828)
    near(deck, 12.5)
    assert.ok(3.82 + paint > deck && 3.82 + paint < deck + 0.08)
    near(height(1396.85, 837), 13.8)
    for (const [x, z] of [
      [1311, 819],
      [1392, 819],
      [1311, 884],
      [1392, 885],
    ])
      near(height(x, z), 15.75)
    near(height(1317, 888.5), 17)
    for (const z of [833.7, 870.3]) {
      for (const x of [1321.31, 1341.77, 1362.23, 1382.69]) near(height(x, z), 21.33)
    }
  })

  await t.test('Five east arch heads, recessed rails and separate stair return', () => {
    const east = (y, z) => distance(roof, [1400, y, z], [-1, 0, 0])
    for (const z of [829.6, 840.8, 852, 863.2, 874.4]) {
      near(east(12.4, z), 3.48)
      near(east(12.65, z), 2.94)
      assert.ok(east(11.13, z) < east(11.6, z))
      assert.ok(east(11.6, z + 5.4) < east(11.6, z) - 0.4)
    }
    assert.ok(east(8, 819) > east(8, 825) + 2)
    assert.ok(east(8, 885) > east(8, 879) + 2)
  })

  await t.test('No pier, fascia or cutaway wall in either 12 m opening', () => {
    for (const { x, z, dx, dz, width } of garage.gates) {
      const inward = [dx, 0, dz]
      const approach = (s, h) => [x - dx * 4 + s * dz, h, z - dz * 4 - s * dx]
      for (const offset of [-5.97, -3, 0, 3, 5.97]) {
        for (const y of [0.35, 1.65, 3.32])
          assert.equal(distance(root, approach(offset, y), inward, 6), Infinity)
        assert.equal(distance(base, approach(offset, 0.35), inward, 6), Infinity)
      }
      for (const sign of [-1, 1]) {
        const side = sign * (width / 2 + 0.15)
        assert.ok(distance(base, approach(side, 0.35), inward, 5) < 4.3)
        assert.ok(distance(root, approach(side, 1.6), inward, 5) < 4.3)
        assert.equal(floorAt(x + side * dz, z - side * dx, 0), null)
      }
      near(distance(root, [x + dx * 0.1, 0.2, z + dz * 0.1], [0, 1, 0]), 3.3)
    }
  })
})

test('Both PG2 entries keep right, turn to the target and return to the lawn and PAC', () => {
  const walk = walkingMap()
  for (const { x, z, dx, dz, offset, flow } of garage.gates) {
    assert.equal(flow, 'both')
    for (const sign of [-1, 1]) {
      const angle = Math.atan2(dx * sign, dz * sign)
      const lane = { x: x - sign * dz * offset, z: z + sign * dx * offset, angle }
      near(garageHeading(garage, lane, 0.1), angle)
      const wrong = { x: x + sign * dz * offset, z: z - sign * dx * offset, angle }
      assert.ok(garageHeading(garage, wrong, 0.1) < angle)
      for (let i = -4; i <= 4; i += 0.15) assert.ok(fitsGarage(lane.x + i * dx, lane.z + i * dz, angle, 0))
    }
  }
  const drive = (x, z, y, a) => (fitsGarage(x, z, a, y) ? floorAt(x, z, y) : null)
  const both = (mode, points) => {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode, points: path }, walk.floor, drive), null)
  }
  both('drive', [
    [1320, 803],
    [1320, 850],
    [1320, 872],
    [1321, 876],
    [1324, 878],
    [1327, 879],
    [1379, 879],
    [1383, 878],
    [1385, 876],
    [1386, 872],
    [1386, 867],
    [1387, 864],
    [1389, 862],
    [1392, 861],
    [1407, 861],
  ])
  const car = { x: 1320, z: 850, y: 0 }
  const bay = openGarageBay(garage, car)
  assert.ok(bay.target)
  assert.equal(openGarageBay(garage, { ...car, y: 4.2 }), null)
  assert.equal(showBayBanner({ x: 1336, y: 3, z: 850 }, car, bay), false)
  assert.equal(showBayBanner({ x: 1320, y: 13, z: 835 }, car, bay), true)
  both('walk', [
    [1320, 850],
    [1320, 811],
    [1306, 811],
    [1306, 891.6],
    [1281, 876.4],
    [1272.25, 871],
  ])
  both('walk', [
    [1306, 891.6],
    [1306, 899],
    [1305.07, 912.17],
    [1302.41, 917.4],
  ])
  both('walk', [
    [1386, 861],
    [1411, 861],
  ])
  for (const [x, z] of [
    [1312, 815],
    [1397, 854],
    [1307, 876],
    [1330, 889],
  ])
    assert.equal(walk.floor(x, z, 0), null)
})
