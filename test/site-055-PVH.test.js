import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, TextureLoader, Texture, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { onStreet, namedPlaces, point } from '../src/streets.js'
import { nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { PVH, view, decks, west, east, lounge, piers, forks } from '../src/sites/055-PVH/plan.js'

function near(value, goal, tolerance = 0.035) {
  assert.ok(Math.abs(value - goal) < tolerance, `${value} outside ${goal} ± ${tolerance}`)
}

test('055 Parkview Hall', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        fillRect() {},
        fillText() {},
        createLinearGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { parkviewHall, parkviewDeck } = await import('../src/sites/055-PVH/model.js')
  const root = new Group(),
    deck = new Group(),
    plants = []
  parkviewHall(root, (...p) => plants.push(p))
  parkviewDeck(deck)
  for (const item of [root, deck]) {
    batch(item)
    item.updateMatrixWorld(true)
  }
  const walk = walkingMap(root)
  const hit = (from, dir, parts = [root, deck], range = 40) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, range).intersectObjects(
      parts,
      true,
    )[0]
  const roof = (x, z) => 32 - hit([x, 32, z], [0, -1, 0]).distance
  const cross = (...path) => {
    for (const points of [path, path.toReversed()]) {
      const at = trace({ mode: 'walk', points }, walk.floor)
      assert.equal(at, null, `Obstruction at ${at} on ${JSON.stringify(points)}`)
    }
  }

  await t.test('Separate roof datums, wing angles and raised third-floor room', () => {
    assert.equal(groundPlans.PVH, PVH)
    for (const [x, z] of [west.at(0, 39), east.at(0, 34), [771, 815], [809, 801], [851, 861]])
      near(roof(x, z), 21.2)
    near(roof(774, 827.3), 24.13)
    near(roof(811, 827.5), 24.16)
    assert.equal(hit([791, 32, 803], [0, -1, 0]), undefined)
    const [x, z] = lounge.at(0, 20)
    near(hit([x, 1, z], [0, 1, 0]).distance, 6.2)
    near(roof(x, z), 14.32)
    for (const [a, , b] of [...piers, ...forks]) {
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2
      assert.equal(walk.floor(x, z), null)
      assert.ok(hit([x, 0.8, z], [0, -1, 0], [root], 0.5) || hit([x, 1.5, z + 1.8], [0, 0, -1], [root], 3))
    }
  })
  await t.test('Five storeys of paired sashes and three continuous glass strips above the arcade', () => {
    const depth = (x, y) => hit([x, y, 876], [0, 0, -1]).distance
    for (let i = 0; i < 9; i++) {
      const x = 817.6 + ((i + 0.5) * 46.9) / 9
      const strip = i % 3 === 1
      for (let j = 0; j < 5; j++) {
        const base = 4.84 + j * 3.18
        near(depth(x, base + 1.3), 5.376)
        near(depth(x, base + 1.3) - depth(x, base + 0.32), strip ? 0 : 0.131, 0.012)
      }
    }
    near(depth(810.1, 12.41), 4.76)
    near(depth(810.1, 6.4), 5.355)
  })
  await t.test('Public forecourts, secondary exits, signed doors and covered walks', () => {
    for (const d of [-0.55, 0, 0.55]) {
      for (const x of [821, 852]) cross([x + d, 874], [x + d, 850])
      cross([783, 833.1 + d], [761, 833.1 + d])
      cross([798, 831.5 + d], [818, 831.5 + d])
      cross([793, 777 + d], [810, 777 + d])
      cross([760 + d, 863], [764 + d, 855], [770 + d, 845], [774 + d, 841])
      cross([786, 823 + d], [780.6, 823 + d])
      cross([798, 824 + d], [802.4, 824 + d])
      for (const x of [824.8, 846.6]) cross([x + d, 832], [x + d, 827.1])
      cross([857, 819.3 + d], [853.3, 819.3 + d])
      cross([816, 743.4 + d], [818.8, 743.4 + d])
    }
    for (const [outside, threshold, wall] of [
      [
        [785, 823],
        [780.6, 823],
        [779.6, 823],
      ],
      [
        [797, 824],
        [802.4, 824],
        [803.5, 824],
      ],
      [
        [774.5, 845],
        [774.5, 841],
        [774.5, 840],
      ],
      [
        [765, 816],
        [766.6, 816],
        [768, 816],
      ],
      [
        [858, 863],
        [860.2, 863],
        [861.4, 863],
      ],
      [west.at(0.5, 29), west.at(0.5, 25.7), west.at(0.5, 24.6)],
      [east.at(0.5, 19), east.at(0.5, 15.3), east.at(0.5, 14.1)],
    ]) {
      cross(outside, threshold)
      assert.equal(walk.floor(...wall), null)
      const [x, z] = threshold
      assert.ok(hit([x, 1.41, z], [wall[0] - x, 0, wall[1] - z], [root], 1.45))
    }
    for (const [x, z] of [
      [852, 862],
      [810, 831.5],
      [774, 833],
      [802, 777],
    ]) {
      near(hit([x, 1, z], [0, 1, 0]).distance, 3.315)
      near(hit([x, 1, z], [0, -1, 0]).distance, 0.94, 0.02)
    }
    const p = { x: 852, z: 862, y: 0 }
    assert.ok(walk.cameraDistance(p, Math.PI / 2, 8, 5.6) < 6)
    assert.equal(walk.cameraDistance(p, Math.PI / 2, 5.65, 2.55), 5.65)
    const palms = plants.filter(([i]) => i === 0)
    assert.equal(palms.length, 9)
    assert.ok(
      palms.every(([, x, z]) => z === 829.65 && Math.min(Math.abs(824.8 - x), Math.abs(846.6 - x)) > 1.65),
    )
  })
  await t.test('Garage keeps one two-way vehicle opening and grade solids when the deck is hidden', () => {
    near(roof(840, 782), 6.96)
    near(roof(845, 750), 8.45)
    near(roof(852, 825), 10.71)
    const [l, r] = decks.gate
    near(hit([845.3, 1.2, 738.44], [-1, 0, 0], [root]).distance, 845.3 - l)
    near(hit([845.3, 1.2, 738.44], [1, 0, 0], [root]).distance, r - 845.3)
    for (const lane of [843.2, 847.4])
      for (const d of [-carWidth / 2, 0, carWidth / 2]) {
        const x = lane + d
        assert.equal(hit([x, 1, 733], [0, 0, 1], [root, deck], 18), undefined)
        near(hit([x, 1, 738.4], [0, 1, 0]).distance, 2.05)
        assert.equal(hit([x, 1, 747], [0, 1, 0], [root]), undefined)
      }
    for (const [x, z] of [
      [819, 739.3],
      [851, 824],
      [830, 738.4],
      [854.6, 761],
      [832, 828.45],
    ]) {
      assert.equal(walk.floor(x, z), null)
      assert.ok(hit([x, 3.4, z], [0, -1, 0], [root], 3))
    }
    cross([845.3, 734], [845.3, 750])
  })
  await t.test('Named car release, on-foot landing, elevated and chase sight lines', () => {
    assert.equal(coreViews.PVH, view)
    const [, name, ...pin] = namedPlaces.find(([id]) => id === 'PVH')
    const car = landingAt(...point(pin), name)
    near(car.x, 792.1, 0.12)
    near(car.z, 801.37, 0.12)
    assert.ok(walk.exit(car))
    const stop = walk.landing(...point(pin), car, name, view)
    assert.ok(stop && walk.cameraDistance(stop, stop.angle, 5.65, 2.55) > 4)
    assert.ok(!onStreet(stop.x, stop.z))
    for (const x of [788.6, 792.1])
      for (let z = 797; z < 838; z += 0.25) {
        for (const d of [-1, 1])
          for (const end of [-1, 1]) assert.ok(onStreet(x + (d * carWidth) / 2, z + (end * carLength) / 2))
        assert.equal(nearby(x, z, false, 2.25), null)
        for (const chase of [false, true])
          for (const portrait of [false, true]) {
            const zoom = portrait ? (chase ? 1.23 : 1.62) : 1.08
            const range = (chase ? 9.6 : 13) * zoom
            const rise = (chase ? 3.53 : 11.55) * zoom - 1
            const sign = x < 790 ? -1 : 1
            assert.equal(
              hit([x, 1, z], [0, rise, sign * range], [root, deck], Math.hypot(range, rise)),
              undefined,
            )
          }
      }
  })
})
