import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { batch, group } from '../src/art.js'
import { fitsGarage, floorAt, garages, garageBays, openGarageBay, garageHeading } from '../src/garages.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { front, upper } from '../src/sites/PG1-PG1/model.js'
import edges from '../src/sites/PG1-PG1/edges.json' with { type: 'json' }

const gold = garages.find((g) => g.name === 'PG1')
function distance(root, from, direction, far = 40) {
  return (
    new Raycaster(new Vector3(...from), new Vector3(...direction), 0, far).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  )
}
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.03, `Expected ${expected}, found ${actual}`)
}

test('Gold Garage exterior after batching', async (t) => {
  // The headless ray tests exercise the real geometry without loading images.
  const previous = globalThis.document
  const noop = () => {}
  const ctx = Object.fromEntries(
    'beginPath fillRect fillText moveTo quadraticCurveTo rect restore rotate save scale stroke translate'
      .split(' ')
      .map((k) => [k, noop]),
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const scene = new Group()
  const roof = group(scene, gold.cx, 3.82, gold.cz)
  const base = group(scene),
    shell = group(scene)
  const paint = 3.82 + upper(roof, gold, 3.82)
  front(base, shell, gold)
  for (const root of [roof, base, shell]) batch(root)
  scene.updateMatrixWorld(true)

  await t.test('The fifth level has opposing slopes, four caps and a higher glazed lift', () => {
    const height = (x, z) => 30 - distance(roof, [x, 30, z], [0, -1, 0])
    near(height(1340, 714), 12.72)
    near(paint - height(1340, 714), 0.034)
    near(height(1307.3, 745), 13.88)
    for (const [x, z] of [
      [1310, 708],
      [1311, 775],
      [1391, 705],
      [1391, 773],
    ])
      near(height(x, z), 15.82)
    near(height(1316, 703), 17.3)
    near(height(1335, 731) - height(1371, 731), 2.4)
    near(height(1371, 749) - height(1335, 749), 2.4)
    // A ray at the crown reaches the dark recess. At the spring it meets masonry.
    const south = (x) => distance(roof, [x, 11.5, 780], [0, 0, -1])
    assert.ok(south(1354.625) > south(1351.5) + 0.5)
    // The first wide west arch begins beyond a solid shoulder. Its
    // return must reach the stair without leaving a slit beside the lift.
    const west = (y, z) => distance(roof, [1304, y, z], [1, 0, 0])
    near(west(13, 713), west(11, 713))
    assert.ok(west(11, 719) > west(11, 713) + 0.5)
    assert.ok(west(6, 711.42) < 3.1)
  })

  await t.test('The PC landing meets the arcade, admits walkers and stays closed to vehicles', () => {
    const [edge] = edges
    const [x, y, z] = edge.point
    assert.equal(edge.id, 'gold-arcade')
    assert.equal(edge.owner, 'CW7-CW7')
    assert.deepEqual(edge.point, [1305, 0, 710])
    assert.equal(edge.heading, 270)
    assert.equal(edge.kind, 'sidewalk')
    assert.equal(edge.width, 3)
    const walk = walkingMap(new Group())
    const crossing = [
      [x - 1, z],
      [x, z],
      [x + 1.4, z],
    ]
    for (const points of [crossing, crossing.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
    for (const s of [-1, 1]) {
      const inside = z + s * (edge.width / 2 - 0.04),
        outside = z + s * (edge.width / 2 + 0.04)
      near(distance(base, [x + 0.03, y + 1, inside], [0, -1, 0]), 0.925)
      assert.equal(distance(base, [x - 0.03, y + 1, inside], [0, -1, 0]), Infinity)
      assert.equal(distance(base, [x + 0.03, y + 1, outside], [0, -1, 0]), Infinity)
      for (const h of [0.3, 1.6, 2.6])
        assert.equal(distance(scene, [x - 1, h, inside], [1, 0, 0], 16), Infinity)
      assert.ok(distance(shell, [x, 1.6, outside], [1, 0, 0]) < 2.1)
      assert.equal(floorAt(gold.left, inside, 0), null)
      assert.equal(fitsGarage(gold.left, inside, Math.PI / 2, 0), false)
    }
    assert.ok(distance(shell, [1304, 1.5, 774.1], [1, 0, 0]) < 3.2)
    assert.equal(walk.floor(1307, 774.1, 0), null)
  })

  await t.test('Both portal envelopes and cutaway barriers agree with the driving mask', () => {
    assert.deepEqual(
      gold.gates.map((g) => [g.face, g.width, g.flow]),
      [
        ['S', 12, 'both'],
        ['E', 12, 'both'],
      ],
    )
    for (const { x, z, dx, dz, offset, width } of gold.gates) {
      const point = (side, d) => [x + dx * d - dz * side, z + dz * d + dx * side]
      const ray = (root, side, h) => {
        const [a, b] = point(side, -3)
        return distance(root, [a, h, b], [dx, 0, dz], 8)
      }
      for (const sign of [-1, 1]) {
        for (const side of [0, sign * offset, sign * (width / 2 - 0.04)]) {
          for (const y of [0.3, 1.6, 3.35]) assert.equal(ray(scene, side, y), Infinity)
        }
        const jamb = sign * (width / 2 + 0.15)
        assert.ok(ray(shell, jamb, 1.8) < 3.3)
        assert.ok(ray(base, jamb, 0.39) < 3.3)
        assert.equal(ray(base, jamb, 1.8), Infinity)
        const angle = Math.atan2(dx * sign, dz * sign)
        for (let d = -5; d <= 5; d += 0.25) {
          const [a, b] = point(sign * offset, d)
          assert.ok(fitsGarage(a, b, angle, 0))
          near(garageHeading(gold, { x: a, z: b, angle }, 0.1), angle)
        }
        const [a, b] = point(sign * (width / 2 - 0.6), 0)
        assert.equal(fitsGarage(a, b, angle, 0), false)
      }
      near(distance(shell, [x, 0, z], [0, 1, 0]), 3.45)
    }
    const bay = garageBays(gold).find((b) => b.target)
    assert.equal(openGarageBay(gold, { x: 1320, z: 740, y: 0 }), bay)
    assert.equal(openGarageBay(gold, { x: 1320, z: 740, y: 3.82 }), null)
    assert.equal(distance(base, [1320, 0.8, 740], [1, 0, 0], 8), Infinity)
  })
})
