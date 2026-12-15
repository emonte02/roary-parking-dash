import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { LHS, plaza, portal, rows, view, wing } from '../src/sites/019CS-LHS/plan.js'
import edges from '../src/sites/019CS-LHS/edges.json' with { type: 'json' }

function close(actual, expected, epsilon = 0.06) {
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} outside ${expected} ± ${epsilon}`)
}

test('019CS Lakeview South', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const { lakeviewSouth } = await import('../src/sites/019CS-LHS/model.js')
  const root = new Group(),
    plants = []
  lakeviewSouth(root, (...p) => plants.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  // Recursive Three rays also visit hidden LOD children. Measure the same
  // recessed panes that the camera sees at the public entrance.
  const eye = new PerspectiveCamera()
  eye.position.fromArray(view)
  eye.updateMatrixWorld()
  root.traverse((obj) => {
    if (obj.isLOD) obj.update(eye)
  })
  function hit([x, z], y, dir, max = 50) {
    const ray = new Raycaster(new Vector3(x, y, z), new Vector3(...dir).normalize(), 0, max)
    return ray.intersectObject(root, true).find(({ object }) => object.visible && object.parent.visible)
  }
  const height = (pos) => 30 - hit(pos, 30, [0, -1, 0]).distance
  const cross = (...points) => {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null, JSON.stringify(path))
  }

  await t.test('Ground solids leave a diagonal crossing with a roof above both thresholds', () => {
    for (const ring of LHS) assert.ok(groundPlans.LH.includes(ring))
    for (const p of [[1087, 855], [1148, 820], wing(5, 3), portal(0.4, 0), portal(4, 8.5), portal(-6, -7)]) {
      close(height(p), 19.93)
    }
    close(height([1070, 867]), 3.83)
    close(hit(portal(0.4, 0.6), 0.16, [0, 1, 0]).distance, 3.12)
    close(hit(portal(0, 2.2), 1.5, [-1, 0, 1]).distance, 7.74)
    close(hit(portal(0, 0.7), 1.5, [1, 0, -1]).distance, 7.39)
    assert.equal(walk.floor(...portal(-8.1, 2.2)), null)
    assert.equal(walk.floor(...portal(7.8, 0.7)), null)
    assert.equal(rows[0].posts.length, 4)
    for (const { posts, d } of rows) {
      for (const u of posts) assert.equal(walk.floor(...portal(u, d)), null)
      for (const [i, u] of posts.slice(1).entries()) {
        const middle = (u + posts[i]) / 2
        const p = portal(middle, d)
        assert.equal(walk.floor(...p), 0)
        assert.ok(!hit(p, 0.35, [0, 1, 0], 2.35))
        close(hit(p, 0.35, [0, 1, 0]).distance, 3.04)
      }
    }
  })

  await t.test('Offset projections and all six courses of the gridded drum face the quad', () => {
    close(hit([1081, 840], 9, [0, 0, 1]).distance, 7.46)
    close(hit([1088, 840], 9, [0, 0, 1]).distance, 9.66)
    for (const a of [7.5, 22.5, 37.5]) {
      const x = Math.cos((a * Math.PI) / 180),
        z = Math.sin((a * Math.PI) / 180)
      const p = [1113.8 - 15 * x, 849.7 - 15 * z]
      const distance = (y) => hit(p, y, [x, 0, z]).distance
      close(distance(3.55), 1.5, 0.08)
      for (const y of [1.83, 5.81, 8.82, 11.83, 14.84, 17.85]) {
        close(distance(y) - distance(3.55), 0.107, 0.01)
      }
    }
  })

  await t.test('Plaza seam, protected approaches and walking cameras in both directions', () => {
    const [x, z] = plaza
    assert.deepEqual(edges, [
      {
        id: 'lakeview-plaza',
        kind: 'sidewalk',
        point: [x, 0, z],
        width: 4,
        heading: 315,
        owner: '019CN-LHN',
      },
    ])
    for (const offset of [-1.5, 0, 1.5]) {
      const d = offset * Math.SQRT1_2
      cross([x - 1.5 + d, z - 1.5 - d], [x + d, z - d], [x + 1.5 + d, z + 1.5 - d], portal(1.15, -10.5))
    }
    for (const off of [-0.76, 0, 0.76]) {
      cross(
        portal(1.15 + off, -11),
        portal(1.15 + off, -7.45),
        portal(0.45 + off, -2),
        portal(0.45 + off, 11),
      )
      for (const d of [-8, -3, 2.8, 7.9, 9.5]) close(heightAtFloor(portal(0.68 + off, d)), 0.074, 0.015)
    }
    function heightAtFloor(p) {
      return 1 - hit(p, 1, [0, -1, 0]).distance
    }
    cross(portal(0.5, 5.4), portal(0.3, 2.2), portal(-6.88, 2.2))
    cross(portal(1.15, -5.5), portal(0.4, 0.7), portal(6.55, 0.7))
    const [u, v] = portal(0.55, 0)
    for (const angle of [-0.75 * Math.PI, 0.25 * Math.PI]) {
      const p = { x: u, z: v, y: 0 }
      close(walk.cameraDistance(p, angle, 5.65, 2.55), 5.65)
      const high = walk.cameraDistance(p, angle, 8, 5.6)
      assert.ok(high > 2.15 && high < 3.6)
    }
    for (const p of [
      [1076.8, 867.4],
      [1099, 866.2],
      [1152, 832.4],
      [1155, 811.1],
      [1134, 866],
    ]) {
      close(heightAtFloor(p), 0.065, 0.012)
      assert.equal(walk.floor(...p), 0)
    }
    cross([1076.8, 867.5], [1073, 865], [1072.45, 863.4])
    cross([1099, 866.3], [1096, 865.35], [1091, 865.3], [1091, 863.35])
    cross([1150, 836], [1152, 832.5], [1157.75, 832.25], [1157.75, 829.6])
    cross([1155, 808], [1155, 811], [1157, 811.5], [1157, 813.6])
    cross([1136.2, 865.4], [1134, 866], [1131.4, 868])
    // The straight chord across this bend cuts the end stair.
    assert.equal(walk.floor(1127.8, 883.9), null)
    cross([1110, 886], [1115, 886.4], [1123, 886], [1128, 885.25], [1134, 883.25], [1139, 880.75])
    for (const [kind, x, z] of plants) if (kind === 0) assert.equal(walk.floor(x, z), 0)
  })

  await t.test('Named release, parking approach and two phone aspect ratios', () => {
    const [, name, ...pin] = namedPlaces.find(([c]) => c === 'LHS')
    const car = landingAt(...point(pin), name)
    assert.equal(coreViews.LHS, view)
    assert.equal(car.view, view)
    const walker = walk.landing(...point(pin), car, name)
    close(walker.x, view[0])
    close(walker.z, view[2])
    assert.ok(walk.exit(car))
    // Holding Walk from the named arrival should carry the player past
    // both rows of piers without a sideways slide into a post.
    for (let i = 0; i < 150; i++) walk.move(walker, car, 0.18)
    close(walker.x, view[0] + 27 * Math.sin(walker.angle))
    close(walker.z, view[2] + 27 * Math.cos(walker.angle))
    const dx = Math.sin(car.angle),
      dz = Math.cos(car.angle)
    for (let i = -carLength / 2; i <= 11; i += 0.2) {
      const x = car.x + i * dx,
        z = car.z + i * dz
      for (const offset of [-carWidth / 2, 0, carWidth / 2])
        assert.ok(onStreet(x + offset * dz, z - offset * dx))
      assert.equal(nearby(x, z, false, 2.25), null)
    }
    // The standalone base uses the southwest road. The integrated arrival
    // releases on the circle, within reach of the skew parking row.
    if (car.x > 1130) {
      const space = nearby(car.x, car.z, true, 8)
      assert.ok(space?.open)
      cross([space.x, space.z], [1144.9, 858.2], [1138, 855], [1132.7, 847.64], portal(0.45, 7.1))
    }
    for (const chase of [0, 1])
      for (const zoom of [1.08, 1.62 - chase * 0.39]) {
        const d = (13 - 3.4 * chase) * zoom,
          h = (11.55 - 8.02 * chase) * zoom
        for (const advance of [0, 3, 7, 10]) {
          const pos = [car.x + advance * dx, car.z + advance * dz]
          const obstruction = hit(pos, 1, [-dx * d, h - 1, -dz * d], Math.hypot(d, h - 1))
          assert.ok(!obstruction, JSON.stringify([car.x, chase, zoom, advance, obstruction?.point]))
        }
      }
  })
})
