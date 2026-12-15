import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { arcades, at, UH, view, walkEnds } from '../src/sites/019A-UT/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, title, ...pin] = namedPlaces.find(([code]) => code === 'UH')
const arrival = landingAt(...point(pin), title)
const close = (value, expected, tolerance = 0.025) =>
  assert.ok(Math.abs(value - expected) < tolerance, `${value} vs ${expected}`)
function sweep(path) {
  const curve = route(path)
  for (let d = 0; d <= curve.length; d += 0.15) {
    const { x, z, angle } = curve.sample(d),
      c = Math.cos(angle),
      s = Math.sin(angle)
    assert.equal(nearby(x, z, false, 2.25), null)
    assert.equal(floorAt(x, z, 0), 0)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2]) {
        assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'swept corner near ' + [x, z])
      }
  }
}
test('University Towers retains the east release, turn into Lot 13 and access to a free space', () => {
  assert.equal(arrival.view, view)
  assert.equal(coreViews.UH, view)
  close(arrival.x, 1036.02)
  close(arrival.z, 715.6)
  sweep([
    [1028.5, 710.7],
    [arrival.x, arrival.z],
    [1046.7, 722.4],
  ])
  sweep([
    [1004, 690],
    [1008, 694],
    [1009, 697],
    [1007, 701],
    [1002, 706],
    [996, 709],
    [989, 710],
    [984, 712],
    [982, 717],
    [978, 721],
    [970, 722],
    [957, 722],
    [932, 722],
    [925, 723],
  ])
  const bay = nearby(925, 725, true, 8)
  assert.ok(bay && !bay.use)
  assert.equal(nearby(bay.x, bay.z, false, 2.25), null)
  assert.equal(floorAt(bay.x, bay.z, 0), 0)
})

test('019A-UT assembled thresholds and skyline', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { universityTowers } = await import('../src/sites/019A-UT/model.js')
  const site = new Group(),
    palms = []
  universityTowers(site, (type, x, z) => {
    if (type === 0) palms.push([x, z])
  })
  batch(site)
  site.updateMatrixWorld(true)
  const walk = walkingMap(site)
  const floor = (x, z, y) =>
    palms.some(([a, b]) => Math.hypot(x - a, z - b) < 0.59) ? null : walk.floor(x, z, y)
  const hit = (x, y, z, dx = 0, dy = -1, dz = 0) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz), 0, 65).intersectObject(site, true)[0]
  const height = ([x, z], y = 44) => hit(x, y, z)?.point.y
  const ceiling = ([x, z]) => hit(x, 1, z, 0, 1, 0)?.point.y
  function cross(points) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, floor), null, JSON.stringify(path))
  }
  await t.test('two roof datums, two different caps and three separate five-light bows', () => {
    close(height([934, 739]), 13.49)
    close(height([974, 744]), 13.49)
    for (const side of [-1, 1]) close(height(at(3, side * 18)), 31.2, 0.14)
    close(height(at(-6.3, -14)), 35.98, 0.1)
    close(height(at(-6.45, 11)), 35.05, 0.1)
    for (const y of [8.12, 16.9, 25.68]) {
      for (let j = 0; j < 5; j++) {
        const [x, z] = at(-16, -6.51 + 2.48 * j)
        const h = hit(x, y, z, Math.SQRT1_2, 0, -Math.SQRT1_2)
        assert.ok(h.distance < 4.65 && h.object.material.envMap, 'bow glazing ' + [y, j])
      }
    }
    for (const y of [4.8, 11.5, 20.4]) {
      const [x, z] = at(-16)
      close(hit(x, y, z, Math.SQRT1_2, 0, -Math.SQRT1_2).distance, 6.3, 0.13)
    }
  })
  await t.test('every pool and quad arch opens to a sheltered walk with a solid back wall', () => {
    assert.deepEqual(
      arcades.map((a) => a.count),
      [9, 4],
    )
    for (const { start, end, count, front } of arcades) {
      const pitch = (end - start) / count
      for (let j = 0; j < count; j++) {
        const x = start + (j + 0.5) * pitch
        cross([
          [x, front + 0.9],
          [x, front - 2.45],
        ])
        close(ceiling([x, front - 0.3]), 3.04, 0.045)
        assert.equal(walk.floor(start + j * pitch + 0.35, front - 0.35), null)
        assert.equal(walk.floor(x, front - 4.3), null)
      }
    }
    cross([
      [911, 749.6],
      [960, 749.6],
    ])
    cross([
      [960, 755.5],
      [960, 759.4],
      [968.25, 759.4],
      [968.25, 755.5],
      [988, 755.5],
    ])
    assert.equal(walk.floor(964, 755.5), null)
  })
  await t.test('continuous pavement from the four shared joins, shoulder clearance and closed doors', () => {
    assert.equal(groundPlans.UH, UH)
    assert.deepEqual(
      walkEnds.map((u) => at(u)),
      [
        [1002, 759],
        [1033, 728],
      ],
    )
    for (const offset of [-1, 0, 1]) {
      cross([
        [960 + offset, 724],
        [960 + offset, 762],
      ])
      cross([at(-33, offset), at(17, offset)])
    }
    for (const s of [-1, 1]) {
      for (const [z, w] of [
        [732.03, 3],
        [757.97, 3.6],
      ])
        close(height([960 + s * (w / 2 - 0.04), z], 1), 0.055)
      for (const u of [walkEnds[0] + 0.05, walkEnds[1] - 0.05]) close(height(at(u, 1.96 * s), 1), 0.057)
      cross([at(-8, 0), at(-8, 1.45 * s)])
      cross([at(-5.6, 0), at(-5.6, 5.23 * s)])
      for (const u of [-5.2, -5.8, -6.17, -6.35])
        for (const v of [2.36, 3.2, 4.6, 5.8]) close(height(at(u, v * s), 1), 0.0555, 0.001)
      cross([at(-11, 0), at(-11, 5.23 * s), at(-10.4, 5.23 * s)])
      assert.equal(walk.floor(...at(-8, 2.24 * s)), null)
      assert.equal(walk.floor(...at(-9.6, 5.2 * s)), null)
      assert.equal(walk.floor(...at(-20, 12 * s)), null)
      cross([at(-20, 9.1 * s), at(-20, 11 * s)])
      assert.equal(walk.floor(...at(-6.5, 5.23 * s)), null)
      assert.equal(walk.floor(...at(-20, 21 * s)), null)
      cross([
        [960, 744],
        [960 + 1.7 * s, 744],
      ])
      assert.equal(walk.floor(960 + 2.6 * s, 744), null)
    }
    close(ceiling([960, 747]), 3.35)
    close(ceiling(at(-8)), 2.88)
    assert.ok(palms.length >= 12)
    for (const [x, z] of palms) assert.ok(Math.abs(x + z - 1761) * Math.SQRT1_2 > 2.6)
  })
  await t.test('on-foot camera responds to bridge clearance, car reveal clears both diagonal wings', () => {
    const p = walk.landing(...point(pin), arrival, title)
    close(p.x + p.z, 1761)
    close(p.angle, -Math.PI / 4)
    cross([[p.x, p.z], at(-32)])
    const [x, z] = at(-10.8)
    const person = { x, y: 0, z }
    assert.ok(walk.cameraDistance(person, p.angle, 8, 5.6) < 8)
    assert.equal(walk.cameraDistance(person, p.angle, 5.65, 2.55), 5.65)
    for (const portrait of [true, false])
      for (const chase of [0, 1]) {
        const zoom = portrait ? 1.62 - 0.39 * chase : 1.08
        const d = (13 - 3.4 * chase) * zoom
        const a = arrival.x - d * Math.sin(arrival.angle),
          b = arrival.z - d * Math.cos(arrival.angle)
        for (let i = 0; i <= 140; i++) {
          const remaining = i * 0.02,
            t = Math.min(1, remaining / 1.18),
            mix = t * t * (3 - 2 * t)
          const cx = a * (1 - mix) + (view[0] - 2 * remaining) * mix,
            cz = b * (1 - mix) + view[2] * mix
          const cy =
            (11.55 - 8.02 * chase) * zoom * (1 - mix) + (view[1] + remaining) * mix + revealLift(view, mix)
          const top = height([cx, cz]) ?? 0
          assert.ok(cy - top > 0.35, 'camera clearance ' + [portrait, chase, remaining, cx, cz, cy, top])
        }
      }
  })
})
