import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { paths } from '../src/court-site.js'
import { floorAt, garageBays } from '../src/garages.js'
import { garages, nearby, route } from '../src/route.js'
import edges from '../src/sites/025-MARC/edges.json' with { type: 'json' }
import { MARC, campusPoint, marcFloor, stair, view, walkView } from '../src/sites/025-MARC/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const near = (n, value, tol = 0.055) => assert.ok(Math.abs(n - value) < tol, `${n} vs ${value}`)
function cross(floor, points) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ points: path, mode: 'walk' }, floor)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('MARC office, lake terrace and Dotson Pavilion', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { research, researchCourt } = await import('../src/sites/025-MARC/model.js')
  const root = new Group(),
    plants = []
  research(root, (...p) => plants.push(p))
  researchCourt(() => assert.fail('duplicated landmark'))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function hit(start, dir) {
    return (
      new Raycaster(new Vector3(...start), new Vector3(...dir).normalize(), 0, 110).intersectObject(
        root,
        true,
      )[0]?.distance ?? Infinity
    )
  }
  const height = (x, z) => 32 - hit([x, 32, z], [0, -1, 0])
  function clear(a, b) {
    const d = b.clone().sub(a)
    assert.ok(hit(a.toArray(), d.toArray()) > d.length(), `obstructed ${a.toArray()} to ${b.toArray()}`)
  }

  await t.test('Independent roof datums and the tapered, raised east rim', () => {
    assert.equal(groundPlans.MARC, MARC)
    for (const [x, z, h] of [
      [1202, 767, 21.03],
      [1261, 773, 21.03],
      [1246, 768, 25.37],
      [1249, 783, 8.98],
      [1235.8, 795.7, 8.98],
      [1247, 796, 10.58],
    ])
      near(height(x, z), h)
    near(height(...campusPoint([56.4, 10.79])), 26.46)
    near(height(...campusPoint([60.1, 10.79])), 27.44)
    const east = hit([1265, 6, 796.5], [-1, 0, 0])
    near(east, 5.78, 0.12)
    assert.ok(hit([1265, 6, 802], [-1, 0, 0]) > east + 2.3)
    assert.ok(hit([1265, 11.6, 796.5], [-1, 0, 0]) < 6)
    assert.ok(hit([1230, 11.6, 796.5], [1, 0, 0]) > 25)
  })

  await t.test('The five upper lights are recessed. Four vents rise behind the east sign', () => {
    const depth = (v, y, u = 68) => {
      const [x, z] = campusPoint([u, v])
      return hit([x, y, z], [-1, 0, -0.011])
    }
    for (const v of [5.29, 8.92, 12.55, 16.17, 19.8]) {
      near(depth(v, 17.8) - depth(v + 1.3, 17.8), 0.135, 0.02)
      near(depth(v, 17.8) - depth(v, 16.5), 0.135, 0.02)
    }
    for (const v of [6.84, 9.48, 12.1, 14.73]) {
      near(depth(v, 25.76, 62), 1.65, 0.025)
      near(depth(v, 26.6, 62), 1.75, 0.025)
    }
  })

  await t.test('Recesses, glass and piers block shoulders, leaving the colonnade walkable', () => {
    for (const x of [1256.1, 1259, 1263.2]) {
      cross(walk.floor, [
        [x, 755],
        [x, 785],
      ])
      near(hit([x, 1, 770], [0, 1, 0]), 3.04)
    }
    for (const [x, z] of [
      [1264.3, 758.85],
      [1264.3, 768.4],
      [1264.2, 778.04],
      [1246.3, 762.4],
      [1254.5, 796.5],
      [1254.5, 786],
      [1241, 783.5],
      [1210, 777.8],
      [1245, 797],
      [1209, 757.9],
    ]) {
      assert.equal(walk.floor(x, z, 0), null, `solid at ${x} ${z}`)
    }
    for (const side of [-1, 0, 1]) {
      cross(walk.floor, [
        [1246.25 + side, 742],
        [1246.25 + side, 760.95],
      ])
      cross(walk.floor, [
        [1272.25, 800 + side],
        [1261.5, 796.5 + side],
        [1255.6, 796.5 + side],
      ])
    }
    cross(walk.floor, [
      [1194, 764],
      [1196, 777],
      [1201, 783.5],
      [1240, 783.5],
    ])
    cross(walk.floor, [
      [1194, 751],
      [1201, 755.9],
      [1209, 755.9],
      [1209, 756.85],
    ])
    for (const [x, z] of [
      [1255.6, 796.5],
      [1246.25, 761],
      [1209, 756.8],
      [1240, 783.5],
      [1259, 772],
      [1197, 770],
      [1269, 800],
    ]) {
      const d = hit([x, 0.5, z], [0, -1, 0])
      assert.ok(d > 0.39 && d < 0.5, `missing apron at ${x},${z}`)
    }
    assert.equal(plants.filter(([kind, , z]) => kind === 0 && z >= 790).length, 4)
    for (const [, x, z] of plants) assert.ok(x >= 1186 && x <= 1277 && z >= 742 && z <= 809)
  })

  await t.test('Stair surface matches each tread, disallows side entry and stops at the balcony door', () => {
    const { toe, end, run, count, z, height: h, half } = stair
    const path = [campusPoint([toe + 0.5, z]), campusPoint([end + 0.7, z])]
    const step = (x, v, y) => {
      const level = marcFloor(x, v, y, 0.4)
      return level === undefined ? walk.floor(x, v, y) : level
    }
    assert.equal(trace({ mode: 'walk', points: path }, step), null)
    assert.equal(trace({ mode: 'walk', points: path.toReversed(), y: h }, step), null)
    for (let i = 0; i < count; i++) {
      const u = toe - (run * (i + 0.5)) / count
      const [x, v] = campusPoint([u, z])
      const lift = (h * (i + 1)) / count
      near(lift + 0.1 - hit([x, lift + 0.1, v], [0, -1, 0]), lift)
      assert.ok(hit([x, lift + 0.08, v], [0, 1, 0]) > 2.1)
      near(marcFloor(x, v, lift, 0.4), lift, 0.09)
      for (const sign of [-1, 1])
        assert.equal(marcFloor(...campusPoint([u, z + sign * half]), lift, 0.4), null)
    }
    assert.equal(marcFloor(...campusPoint([end + 0.15, z]), h, 0.4), null)
    assert.equal(marcFloor(...campusPoint([end + 0.7, z]), 0, 0.4), null)
    near(marcFloor(...campusPoint([end + 0.7, z]), h, 0.4), h)
    assert.equal(marcFloor(1258, 796, 0, 0.4), undefined)
  })

  await t.test(
    'Frost owns the continuation. Both shoulders can cross and the apron meets the shared walk',
    () => {
      assert.deepEqual(edges, [
        {
          id: 'marc-frost',
          kind: 'sidewalk',
          owner: '029-PPFAM',
          point: [1272.25, 0, 809],
          width: 3.6,
          heading: 180,
        },
      ])
      const [
        {
          point: [x, , z],
          width,
        },
      ] = edges
      for (const dx of [0, -width / 2 + 0.4, width / 2 - 0.4])
        cross(walk.floor, [
          [x + dx, 749.4],
          [x + dx, z],
          [x + dx, 815],
        ])
      for (const v of [759, 800]) {
        near(height(x - width / 2 - 0.06, v), 0.032)
        assert.equal(height(x, v), -Infinity)
      }
      // The campus path is independent of the walkable grass.
      const inside = (ring, u, v) => {
        let yes = false
        let [a, b] = ring.at(-1)
        for (const [c, d] of ring) {
          if (b > v !== d > v && u < a + ((v - b) * (c - a)) / (d - b)) yes = !yes
          a = c
          b = d
        }
        return yes
      }
      for (const v of [z - 1, z, z + 1])
        assert.ok(paths.some((rings) => rings.filter((r) => inside(r, x, v)).length % 2))
    },
  )

  await t.test('Named stop, both chase cameras, phone arrival and flight back to the aisle', () => {
    const [, name, u, v] = labels.find(([k]) => k === 'MARC')
    const car = landingAt(...point([u, v]), name)
    assert.equal(car.view, view)
    assert.equal(coreViews.MARC, view)
    assert.equal(floorAt(car.x, car.z), 0)
    const a = walk.landing(0, 0, car, name)
    near(a.x, 1272.25, 0.1)
    // Before assembly the default landing is at the gallery. After
    // assembly the walking override uses the next hub on this same path.
    assert.ok(Math.abs(a.z - 779.17) < 0.1 || Math.abs(a.z - walkView[2]) < 0.1)
    const arrival = walk.landing(0, 0, car, undefined, walkView)
    near(arrival.x, 1272.25)
    near(arrival.z, 800)
    near(walk.cameraDistance(arrival, arrival.angle, 8, 5.6), 8)
    const step = (d) => [arrival.x + Math.sin(arrival.angle) * d, arrival.z + Math.cos(arrival.angle) * d]
    cross(walk.floor, [step(0), step(16.94)])
    assert.equal(walk.floor(...step(17.65)), null)
    for (let d = 2; d <= 16.9; d += 0.25) {
      const [x, z] = step(d)
      assert.ok(hit([x, 0.5, z], [0, -1, 0]) < 0.5, 'paved door approach')
    }
    near(walk.cameraDistance(a, a.angle, 4, 2.6), 4)
    assert.ok(walk.cameraDistance({ x: 1256, z: 796.5, y: 0 }, Math.PI / 2, 4, 2.6) < 2)
    for (const [distance, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
      [14.04, 12.47],
      [10.37, 3.81],
    ]) {
      const eye = new Vector3(
        car.x - Math.sin(car.angle) * distance,
        h,
        car.z - Math.cos(car.angle) * distance,
      )
      clear(eye, new Vector3(car.x, 1, car.z))
      let prev = eye
      for (let i = 1; i <= 64; i++) {
        const q = i / 64,
          m = q * q * (3 - 2 * q)
        const camera = eye.clone().lerp(new Vector3(view[0] - 2 * 1.18 * q, view[1] + 1.18 * q, view[2]), m)
        camera.y += 32 * Math.sin(Math.PI * m)
        clear(prev, camera)
        prev = camera
      }
    }
    for (const [aspect, fov] of [
      [390 / 844, 93.5],
      [16 / 9, 52],
    ]) {
      const cam = new PerspectiveCamera(fov, aspect, 0.18, 420)
      cam.position.set(view[0] - 5.6, view[1] + 2.8, view[2])
      cam.lookAt(...view.slice(3))
      cam.updateMatrixWorld()
      for (const z of [794.55, 798.45])
        for (const y of [0.2, 2.3]) {
          const corner = new Vector3(1254.82, y, z)
          const ndc = corner.clone().project(cam)
          assert.ok(Math.abs(ndc.x) < 0.98 && Math.abs(ndc.y) < 0.98 && ndc.z < 1)
          clear(cam.position, corner)
          clear(new Vector3(1272.25, 1.7, 800), corner)
        }
    }
  })
})

test('Swept SW 14th turn, service aisle and both garages', () => {
  for (const path of [
    [
      [1185.5, 759.4],
      [1190, 755.4],
      [1194.3, 750.3],
      [1197.7, 743.9],
      [1199, 739.5],
    ],
    [
      [1194, 750],
      [1199, 748.5],
      [1204, 749],
      [1212.98, 752.75],
    ],
    [
      [1320, 740],
      [1320, 850],
    ],
  ]) {
    const lane = route(path)
    for (let i = 0; i <= lane.length; i += 0.18) {
      const { x, z, angle } = lane.sample(i)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2]) {
          const u = x + dx * Math.cos(angle) + dz * Math.sin(angle),
            v = z - dx * Math.sin(angle) + dz * Math.cos(angle)
          assert.equal(floorAt(u, v, 0), 0, `off pavement at ${u},${v}`)
        }
    }
  }
  const walk = walkingMap()
  for (const g of garages.filter((g) => [1, 2].includes(g.number))) {
    const bay = garageBays(g).find((b) => b.target)
    assert.equal(bay.open, true)
    const exit = walk.exit(bay)
    assert.ok(exit)
    const side = bay.z + 1.56
    cross(
      (x, z, y) => walk.floor(x, z, y, bay),
      [
        [exit.x, exit.z],
        [exit.x, side],
        [1320, side],
        [1320, 800.6],
        [1272.25, 800],
        [1261.5, 796.5],
        [1255.6, 796.5],
      ],
    )
  }
})
