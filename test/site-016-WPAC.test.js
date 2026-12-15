import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, drivable } from '../src/route.js'
import { areas, namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import {
  WPAC,
  center,
  music,
  theatre,
  court,
  galleries,
  stage,
  pitch,
  sitePoint,
  view,
} from '../src/sites/016-WPAC/plan.js'

function close(a, b, tolerance = 0.04) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} expected within ${tolerance} of ${b}`)
}

test('016 · two arcades, open rotunda and performing arts approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { wertheim, hallDetails } = await import('../src/sites/016-WPAC/model.js')
  const root = new Group(),
    foliage = new Group(),
    palms = []
  function plant(kind, x, z, h) {
    if (kind === 0) palms.push([x, z, h])
    if (kind < 2) cyl(foliage, 0, x, h / 2, z, kind === 0 ? 0.19 : 0.32, h)
  }
  hallDetails(root, plant)
  assert.equal(root.children.length, 0)
  wertheim(root, plant)
  batch(root)
  root.updateMatrixWorld(true)
  foliage.updateMatrixWorld(true)
  const map = walkingMap(root, foliage)
  function hit(a, b) {
    const eye = new Vector3(...a),
      ray = new Vector3(...b).sub(eye)
    return new Raycaster(eye, ray.clone().normalize(), 0, ray.length()).intersectObject(root, true)[0]?.point
  }
  const at = ([x, z], y) => [x, y, z]
  const height = (p, from = 30) => hit(at(p, from), at(p, -1))?.y
  function both(points, low = 0, high = 0) {
    for (const rev of [false, true]) {
      let h = rev ? high : low
      const path = rev ? points.slice().reverse() : points
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [u, v] = path[i]
        const n = Math.ceil(Math.hypot(u - x, v - z) / 0.08)
        for (let j = 0; j <= n; j++) {
          const a = x + ((u - x) * j) / n,
            b = z + ((v - z) * j) / n
          const next = map.floor(a, b, h)
          assert.ok(next !== null && Math.abs(next - h) < 0.24, `step blocked at ${a}, ${b} from ${h}`)
          h = next
        }
      }
      close(h, rev ? low : high)
    }
  }

  await t.test('roof rays distinguish stage tower, concert hall, rehearsal, shops and service steps', () => {
    assert.equal(groundPlans.WPAC, WPAC)
    for (const [x, z, h] of [
      [1272, 1038, 18.96],
      [1282, 1028, 11.4],
      [1328, 1009, 16.94],
      [1266, 1013, 9.02],
      [1251, 1031, 7.77],
      [1269, 1052, 5.88],
      [1319, 984, 11.43],
      [1353, 1009, 11.45],
      [1301, 954, 5.21],
      [1265, 987, 5.33],
      [1341, 979, 4.34],
    ]) {
      close(height([x, z]), h)
      assert.equal(map.floor(x, z), null)
    }
    close(height(center), 10.64)
    close(height(center, 3), stage)
    assert.equal(height([1283, 967]), undefined)
    assert.equal(height([1294, 937]), undefined)
    assert.equal(height([1241, 1016]), undefined)
  })

  await t.test('every bay has a solid pier, an arched reveal and a clear covered lane', () => {
    assert.deepEqual(
      galleries.map((g) => g.bays),
      [15, 13],
    )
    assert.equal(palms.filter((p) => p[2] > 8.8).length, 15)
    for (const { angle, bays, start, side, height: h, wall } of galleries) {
      const p = (x, z) => sitePoint(angle, x * side, z)
      for (let i = 0; i <= bays; i++) {
        const z = start + i * pitch
        assert.equal(map.floor(...p(-1.72, z), stage), null)
        assert.ok(hit(at(p(-2.6, z), 1.6), at(p(-1.25, z), 1.6)))
        if (i === bays) continue
        const test = (s, y) => hit(at(p(-2.6, z + s), y), at(p(-1.28, z + s), y))
        assert.equal(test(pitch / 2, 2.5), undefined)
        assert.ok(test(0.51, h - 1.37))
        assert.equal(test(pitch / 2, h - 1.37), undefined)
        assert.ok(test(pitch / 2, h - 0.89))
        assert.equal(map.floor(...p(wall, z + pitch / 2), stage), null)
      }
      for (const dx of [-0.45, 0, 0.45]) {
        both([p(dx, start - 1.1), p(dx, -20), p(dx, -5)], 0, stage)
        assert.equal(hit(at(p(dx, start - 1.1), 2.3), at(p(dx, -5), 2.3)), undefined)
      }
      assert.ok(hit(at(p(5.65, -13), 2), at(p(5.65, -13), 6)))
      assert.equal(hit(at(p(0.5, -13), 2), at(p(0.5, -13), 6)), undefined)
    }
  })

  await t.test('raised porches, rear inclines, drum openings, side doors and curb contacts', () => {
    const m = (x, z) => sitePoint(music, x, z),
      w = (x, z) => sitePoint(theatre, x, z)
    both([
      [1293.7, 936],
      [1294, 943.5],
      m(0, -65),
      m(0, -20),
      center,
      m(-0.2, 20),
      [1299.5, 1054],
      [1299.6, 1059],
    ])
    both([[1247, 965], w(0, -65), w(0, -60.8), w(0, -20), center, w(1, 20), [1334.5, 1044]])
    both([
      [1354, 976.5],
      [1348, 976.5],
      [1347, 978.7],
    ])
    for (const x of [-0.44, 0, 0.44]) {
      const p = (z) => sitePoint(court, x, z)
      both([p(-27), p(17)])
      assert.equal(hit(at(p(-27), 2.2), at(p(17), 2.2)), undefined)
    }
    for (const side of [-1, 1]) {
      // The chamfered auditorium walls narrow the high ends of both ramps.
      const p = (z, offset = 0) => sitePoint(court, side * (4.45 + (z - 10) * 0.29 + offset), z)
      for (const d of [-0.32, 0, 0.32]) both([p(19, d), p(10, d)], 0, stage)
      for (const z of [11, 13, 15, 17, 18]) close(height(p(z), 2), 0.646 - ((z - 10.8) * 0.6) / 7.68, 0.02)
    }
    for (let i = 0; i < 16; i++) {
      const pier = sitePoint(court + ((i + 0.5) * Math.PI) / 8, 0, 8.31)
      assert.equal(map.floor(...pier, stage), null)
      both([center, sitePoint(court + (i * Math.PI) / 8, 0, 8.55)], stage, stage)
    }
    both([w(-8.88, 0), center, m(8.82, 0)], stage, stage)
    for (const wall of [w(-9.7, 0), m(9.85, 0)]) {
      assert.equal(map.floor(...wall, stage), null)
      assert.ok(hit(at(center, 2.3), at(wall, 2.3)))
    }
  })

  await t.test('named and scenic walker landings and both car camera flights', () => {
    const [, name, x, z] = namedPlaces.find(([code]) => code === 'WPAC')
    const named = landingAt(...point([x, z]), name)
    assert.equal(coreViews.WPAC, view)
    assert.equal(named.view, view)
    const scenic = areas.find((a) => a.name === 'The Wertheim')
    for (const car of [named, scenic]) {
      const { view: v, angle: a } = car
      assert.ok(map.exit(car))
      const here = map.landing(car.x, car.z, car, car.name, v)
      assert.equal(map.floor(here.x, here.z, here.y, car), here.y)
      assert.equal(map.cameraDistance(here, here.angle, 4, 2.6), 4)
      if (car === named) {
        close(Math.hypot(here.x - center[0], here.z - center[1]), 22)
        const beyond = [center[0] + 9 * Math.sin(here.angle), center[1] + 9 * Math.cos(here.angle)]
        both([[here.x, here.z], center, beyond], 0, stage)
      }
      // The first object on the named sightline should be the center banner.
      const front = hit(v.slice(0, 3), v.slice(3))
      if (car === named) close(Math.hypot(front.x - center[0], front.z - center[1]), 8.4)
      else assert.equal(front, undefined)
      for (const [dist, h] of [
        [21.06, 18.71],
        [11.81, 4.34],
        [14.04, 12.47],
        [10.37, 3.81],
      ]) {
        const eye = new Vector3(car.x - Math.sin(a) * dist, h, car.z - Math.cos(a) * dist)
        assert.equal(hit(eye.toArray(), [car.x, 1, car.z]), undefined)
        for (let i = 0; i <= 48; i++) {
          const f = i / 48,
            mix = f * f * (3 - 2 * f),
            r = 1.18 * f
          const p = eye.clone().lerp(new Vector3(v[0] - 2 * r, v[1] + r, v[2]), mix)
          p.y += revealLift(v, mix)
          assert.equal(hit(p.toArray(), [p.x, p.y + 1, p.z]), undefined)
        }
      }
    }
  })

  await t.test('eastbound drop loop, aisle and open surface parking', () => {
    for (const [x, z, a] of [
      [1291, 937, Math.PI / 2],
      [1368, 970, 0],
    ]) {
      for (let d = -2; d < 9; d += 0.125) {
        const u = x + d * Math.sin(a),
          v = z + d * Math.cos(a)
        assert.equal(nearby(u, v, false, 2.25), null)
        for (const s of [-1, 1])
          for (const f of [-1, 1]) {
            assert.ok(
              drivable(
                u + (s * carWidth * Math.cos(a) + f * carLength * Math.sin(a)) / 2,
                v + (f * carLength * Math.cos(a) - s * carWidth * Math.sin(a)) / 2,
              ),
            )
          }
      }
    }
    const bay = nearby(1362.3, 977.6, true, 9)
    assert.ok(bay?.open)
    for (let i = 0; i <= 48; i++) {
      const x = 1368 + ((bay.x - 1368) * i) / 48
      assert.ok(drivable(x, bay.z))
      assert.equal(nearby(x, bay.z, false, 2.25), null)
    }
    assert.ok(map.exit(bay))
  })
})
