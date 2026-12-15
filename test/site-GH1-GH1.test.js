import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, PlaneGeometry, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { clearForProp, nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { greekHouse } from '../src/sites/GH1-GH1/model.js'
import {
  GH1,
  bow,
  greekHouseEye,
  greekHouseFloor,
  landing,
  piers,
  site,
  view,
  walk,
  yaw,
} from '../src/sites/GH1-GH1/plan.js'

function near(a, b, tol = 0.035) {
  assert.ok(Math.abs(a - b) < tol, `${a} outside ${b} ± ${tol}`)
}
function position(u, y, v) {
  const [x, z] = site(u, v)
  return new Vector3(x, y, z)
}

test('GH1 north of Jelke', async (t) => {
  const root = new Group(),
    garden = new Group()
  greekHouse(root, (kind, x, z, h) => {
    assert.ok(clearForProp(x, z, 0))
    if (kind !== 0) return
    const tree = new Mesh(new PlaneGeometry())
    tree.position.set(x, h / 2, z)
    tree.scale.y = h
    tree.userData.trunk = 0.19
    garden.add(tree)
  })
  batch(root)
  root.updateMatrixWorld(true)
  garden.updateMatrixWorld(true)
  const map = walkingMap(root, garden)
  function ray(from, to) {
    const a = position(...from),
      b = position(...to)
    const far = a.distanceTo(b)
    const hit = new Raycaster(a, b.sub(a).normalize(), 0, far).intersectObject(root)[0]
    assert.ok(hit, `Missed from ${from} to ${to}`)
    return hit.distance
  }
  function height(u, v, h = 20) {
    return h - ray([u, h, v], [u, -1, v])
  }
  function both(points, end = 0, floor = map.floor) {
    for (const [path, y] of [
      [points, 0],
      [points.toReversed(), end],
    ]) {
      const blocked = trace({ points: path, mode: 'walk', y }, floor)
      assert.equal(blocked, null, `Blocked at ${blocked} on ${JSON.stringify(path)}`)
    }
  }

  await t.test('offset roof and closed garden bay', () => {
    assert.equal(groundPlans.GH1, GH1)
    assert.equal(map.floor(1589, 847), null)
    assert.equal(map.floor(1590.4, 834.15), 0)
    assert.equal(map.floor(1589.5, 860), null)
    near(height(0, 0), 11.64)
    near(height(-8.9, -4.27), 10.36)
    near(height(10.45, 0.7), 8.23)
    near(height(0.04, -8.35), 11.13)
    near(height(0, 11.55), 4.57)
    near(height(0, -11.59), 4.57)
    for (const u of [-4.3, 0, 4.3]) {
      const v = bow(u)
      assert.equal(map.floor(...site(u, v - 0.3)), null)
      near(ray([u, 2, 16], [u, 2, 8]), 16 - v - 0.08, 0.13)
    }
  })

  await t.test('each arch has a solid lintel and an open approach to the threshold', () => {
    for (const u of [-4.3, 0, 4.3]) {
      both([site(u, -14.7), site(u, -9.85)], landing)
      near(ray([u, 1.83, -16], [u, 1.83, -8]), 6.91, 0.08)
      near(ray([u, 3.88, -16], [u, 3.88, -8]), 16 - bow(u), 0.14)
      assert.equal(map.floor(...site(u, -9.2), landing), null)
    }
    for (const u of piers) {
      assert.equal(map.floor(...site(u, -bow(u)), landing), null)
      near(ray([u, 1.65, -16], [u, 1.65, -8]), 16 - bow(u) - 0.31)
    }
    for (const [v, h] of [
      [-13.15, 0.18],
      [-12.72, 0.32],
      [-12.32, 0.48],
      [-10.62, 0.48],
    ])
      near(height(0, v, 2), h)
    assert.ok(greekHouseEye(...site(0, -11.5)))
    assert.ok(!greekHouseEye(...site(0, -17)))
    const [x, z] = site(0, -9.48)
    // The high follow camera must pull in before looking through the fascia.
    assert.ok(map.cameraDistance({ x, z, y: landing }, yaw, 8, 5.6) <= 2.15)
    for (const u of [-12.6, -8.45, -4.35, 4.35, 8.45, 12.6, 16.65]) {
      near(ray([u + 0.2, 6, -15], [u + 0.2, 6, -8]), 5.94)
      near(ray([u + 1.24, 6, -15], [u + 1.24, 6, -8]), 6)
    }
  })

  await t.test('the ramp crosses both seams and the rail blocks a sideways shortcut', () => {
    const path = [
      [15.35, -13.72],
      [15.35, -9.98],
      [6, -9.98],
      [0, -9.98],
    ].map((p) => site(...p))
    both(path, landing)
    both(path, landing, (x, z, y) => {
      const grade = greekHouseFloor(x, z, y, 0.4)
      return grade === undefined ? map.floor(x, z, y) : grade
    })
    for (const [u, y] of [
      [6.8, 0.469],
      [10.5, 0.27],
      [14.2, 0.071],
    ]) {
      near(greekHouseFloor(...site(u, -10), y), y)
      near(height(u, -10, 2), y)
      assert.equal(map.floor(...site(u, -10.83), y), null)
      assert.equal(greekHouseFloor(...site(u, -10.82), y), undefined)
      assert.ok(greekHouseEye(...site(u, -10)))
    }
    assert.equal(greekHouseFloor(...site(7, -10), 0), null)
  })

  await t.test('paved returns meet the avenue and the south drop-off', () => {
    const north = site(...walk.north),
      drop = site(...walk.drop)
    near(north[0], 1590.4, 0.05)
    near(north[1], 834.15, 0.05)
    near(drop[0], 1613.4, 0.05)
    near(drop[1], 861, 0.05)
    both([[1590.47, 832.4], north, site(0, -9.76)], landing)
    both([
      [1613.4, 862],
      drop,
      site(...walk.east),
      site(22.52, -12.93),
      site(20, -13.72),
      site(7, -13.72),
      site(2.4, -14.95),
      north,
    ])
    both([
      north,
      site(-7, -13.72),
      site(-16.7, -13.72),
      site(-19.1, -12.9),
      site(...walk.west),
      site(-20.2, 0),
      site(-15.35, 0),
    ])
    both([drop, site(23.35, 0), site(19.37, 0)])
    for (const [u, v] of [
      walk.north,
      walk.east,
      walk.west,
      [23.9, 10.8],
      [23.35, 4],
      [-19.1, -12.9],
      [-20.2, 2],
      [10, -13.72],
      [-12, -13.72],
    ])
      near(height(u, v, 1), 0.055, 0.012)
    assert.equal(map.floor(...site(18.7, 0)), null)
    assert.equal(map.floor(...site(-14.7, 0)), null)
    near(ray([-20, 2, 0], [-10, 2, 0]), 5.19)
    near(ray([24, 2, 0], [10, 2, 0]), 5.19)
  })

  await t.test('map stop and full car release', () => {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === 'GH1')
    const car = landingAt(...point(pin), name)
    assert.equal(car.view, view)
    assert.equal(coreViews.GH1, view)
    const player = map.landing(...point(pin), car, name)
    near(player.x, 1590.75, 0.08)
    near(player.z, 826.02, 0.08)
    both([[player.x, player.z], site(0, -14.95), site(0, -9.75)], landing)
    const dx = Math.sin(car.angle),
      dz = Math.cos(car.angle)
    for (let i = 0; i <= 8; i += 0.2) {
      const x = car.x + i * dx,
        z = car.z + i * dz
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const s of [-carWidth / 2, carWidth / 2])
        for (const l of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + dx * l + dz * s, z + dz * l - dx * s))
    }
  })
})
