import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, TextureLoader, Texture, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { onStreet, namedPlaces, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { lotSpaces } from '../src/route.js'
import { drive } from './drive.js'
import {
  UAC,
  view,
  campusPoint,
  flights,
  flightPoint,
  top,
  steps,
  run,
  apartmentCFloor,
} from '../src/sites/THC-UAC/plan.js'

test('THC · University Apartments C', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { apartmentC } = await import('../src/sites/THC-UAC/model.js')
  const { paths } = await import('../src/sites/THC-UAC/court.js')
  const root = new Group(),
    plants = []
  apartmentC(root, (...args) => plants.push(args))
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root, new Group())
  const [code, name, a, b] = namedPlaces.find(([key]) => key === 'UAC')
  const [x, z] = point([a, b])

  function height([u, v], start = 10) {
    const hits = new Raycaster(new Vector3(u, start, v), new Vector3(0, -1, 0)).intersectObject(root)
    return hits.length ? start - hits[0].distance : null
  }
  function close(actual, expected, tol = 0.015) {
    assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < tol, actual + ' expected ' + expected)
  }

  await t.test('Stepped ground and low return agree with the roof breaks and the map', () => {
    assert.equal(groundPlans[code], UAC)
    assert.equal(coreViews[code], view)
    for (const p of [
      [1604, 393],
      [1592, 410],
      [1623, 409],
      [1604, 428],
    ]) {
      close(height(p), 5.67)
      assert.equal(map.floor(...p), null)
    }
    close(height([1616, 414]), 2.95)
    assert.equal(map.floor(1616, 414), null)
    assert.equal(map.floor(1610, 411), 0)
    assert.equal(
      plants.filter(([kind, u, v]) => kind === 1 && u > 1601 && u < 1613 && v > 410 && v < 418).length,
      1,
    )
    for (const ring of [...UAC, ...paths]) for (const p of ring) assert.equal(onStreet(...p), false)
    const landing = map.landing(x, z, null, name)
    close(landing.x, view[0])
    close(landing.z, view[2])
    assert.equal(map.cameraDistance(landing, landing.angle, 4, 2.6), 4)
  })

  await t.test('The C stays in the portrait frame throughout the initial pan', () => {
    const camera = new PerspectiveCamera(52, 390 / 844, 0.18, 420)
    const [u, h, v, ax, ay, az] = view
    for (const t of [2.8, 2, 1.18]) {
      camera.position.set(u - 2 * t, h + t, v)
      camera.lookAt(ax, ay, az)
      camera.updateMatrixWorld(true)
      for (const dx of [25.43, 25.97]) {
        const [x, z] = campusPoint(dx, 25.61)
        const letter = new Vector3(x, 2.35, z)
        const projected = letter.clone().project(camera)
        assert.ok(Math.abs(projected.x) < 0.88 && Math.abs(projected.y) < 0.8)
        const line = letter.sub(camera.position)
        const ray = new Raycaster(camera.position, line.clone().normalize(), 0, line.length() - 0.05)
        assert.equal(ray.intersectObject(root).length, 0)
      }
    }
  })

  await t.test('The parking and D walks connect to every toe on actual concrete', () => {
    for (const [i, contact, width] of [
      [0, [1629, 426], 1.6],
      [1, [1612.4, 435.5], 1.5],
    ]) {
      const l = paths[i][0],
        r = paths[i].at(-1)
      close(Math.hypot(l[0] - r[0], l[1] - r[1]), width)
      close((l[0] + r[0]) / 2, contact[0])
      close((l[1] + r[1]) / 2, contact[1])
    }
    for (const ring of paths) {
      for (let i = 1; i < ring.length / 2; i++) {
        const [start, end] = [i - 1, i].map((j) => ring[j].map((v, k) => (v + ring.at(-1 - j)[k]) / 2))
        const n = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]) / 0.24)
        for (let j = 1; j < n; j++) {
          const p = start.map((v, k) => v + ((end[k] - v) * j) / n)
          const y = height(p, 0.105)
          assert.ok(y > 0 && y < 0.075, 'uncovered apron ' + p)
        }
      }
    }
    const fork = [1612.7, 422.2],
      junction = [1613.2, 411.5]
    const routes = [
      [[1629, 426], [1618.8, 426], [1616.9, 425.7], fork],
      [[1612.4, 435.5], [1613.3, 432.55], fork, [1612.85, 416.5], junction],
      [junction, [1609.9, 410.65], [1606.9, 405.6], flightPoint(flights[0], 0, 5.12)],
      [junction, [1607, 410.65], flightPoint(flights[1], 0, 5.12)],
      [fork, [1609, 420.25], flightPoint(flights[2], 0, 5.12)],
      [junction, [1614, 408.25], flightPoint(flights[3], 0, 5.12)],
    ]
    for (const path of routes)
      for (const points of [path, path.toReversed()])
        assert.equal(trace({ mode: 'walk', points }, map.floor), null)
    for (const u of [26.28, 28.4]) {
      assert.equal(map.floor(...campusPoint(u, 21.5)), 0)
      assert.equal(map.floor(...campusPoint(u, 22.18)), null)
    }
  })

  await t.test(
    'All four stairs carry a pedestrian in both directions and keep the underpasses at grade',
    () => {
      assert.equal(flights.length, 4)
      for (const flight of flights) {
        const at = (side, out) => flightPoint(flight, side, out)
        // This file can run before shared walking.js has wired the new hook.
        const floor = (x, z, y) => {
          const h = apartmentCFloor(x, z, y, 0.4)
          return h === undefined ? map.floor(x, z, y) : h
        }
        for (let i = 0; i < steps; i++) {
          const d = (run * (i + 0.5)) / steps
          const y = top * (1 - i / steps)
          close(height(at(0, d), 4.5), y)
          close(floor(...at(0, d), y), y, 0.11)
        }
        for (const side of [-1.37, 1.37]) {
          const climb = [at(0, run + 0.65), at(0, -0.67), at(side, -0.67)]
          const ground = [at(side, run + 0.65), at(side, -0.67), at(-side, -0.67)]
          assert.equal(trace({ mode: 'walk', points: climb }, floor), null)
          assert.equal(trace({ mode: 'walk', points: climb.toReversed(), y: top }, floor), null)
          assert.equal(trace({ mode: 'walk', points: ground }, map.floor), null)
          assert.equal(floor(...at(side, -0.1), top), null)
          assert.equal(floor(...at(side, -1.22), top), null)
          assert.equal(map.floor(...at(side, -1.22)), null)
        }
        assert.equal(floor(...at(0, -0.66), 0), 0)
        assert.equal(floor(...at(0, -0.66), top), top)
        assert.equal(floor(...at(0, run / 2), 0), null)
        assert.equal(floor(...at(0.63, run / 2), top / 2), null)
      }
    },
  )

  await t.test('The east aisle and a playable parking bay remain clear', () => {
    const car = landingAt(x, z, name)
    assert.ok(onStreet(car.x, car.z))
    const bay = lotSpaces
      .filter((b) => b.open && !b.use && b.x > 1631 && b.x < 1636 && b.z > 417 && b.z < 439)
      .sort((a, b) => Math.abs(a.z - 426) - Math.abs(b.z - 426))[0]
    assert.ok(bay)
    for (const points of [
      [
        [1639.15, 419],
        [1639.15, 438],
      ],
      [
        [1639.15, bay.z],
        [bay.x, bay.z],
      ],
    ]) {
      assert.equal(trace({ mode: 'drive', points }, null, drive), null)
      assert.equal(trace({ mode: 'drive', points: points.toReversed() }, null, drive), null)
    }
    assert.ok(map.exit({ ...bay, y: 0 }))
  })
})
