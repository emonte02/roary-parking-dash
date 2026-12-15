import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby, route } from '../src/route.js'
import edges from '../src/sites/036-SIPA1/edges.json' with { type: 'json' }
import { bridgeZ, courtX, decks, SIPA, sipaDriveZoom, view, westDoors } from '../src/sites/036-SIPA1/plan.js'
import { namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const path = [
  [981, 603],
  [980, 594],
  [975, 585],
  [971, 579],
  [965, 576],
  [958, 575.5],
  [952.33, 577],
  [951, 580],
  [952.33, 585.46],
  [957, 589.35],
  [964, 589.75],
  [969, 590],
  [976, 590.65],
  [979.5, 595],
  [981, 603],
]

function close(actual, expected, tolerance = 0.025) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`)
}
function cross(floor, points, y = 0) {
  for (const [path, start] of [
    [points, 0],
    [points.toReversed(), y],
  ]) {
    const blocked = trace({ mode: 'walk', points: path, y: start }, floor)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('SIPA I exterior and paths', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { greenSchool } = await import('../src/sites/036-SIPA1/model.js')
  const root = new Group(),
    plants = []
  greenSchool(root, (...p) => plants.push(p), [], new Set())
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function distance(start, dir) {
    return (
      new Raycaster(new Vector3(...start), new Vector3(...dir).normalize(), 0, 110).intersectObject(
        root,
        true,
      )[0]?.distance ?? Infinity
    )
  }
  const height = (x, z) => 32 - distance([x, 32, z], [0, -1, 0])
  function clear(start, end) {
    const d = end.clone().sub(start)
    assert.ok(
      distance(start.toArray(), d.toArray()) > d.length(),
      'obstruction from ' + start.toArray() + ' to ' + end.toArray(),
    )
  }

  await t.test('Tower, photovoltaic strips, green roof and rising soffit', () => {
    assert.equal(groundPlans.SIPA, SIPA)
    close(height(924, 562), 23.16)
    assert.ok(height(926, 566) > 23.2)
    close(height(969, 558), 11.49)
    close(height(980.65, 558), 11.58)
    for (const z of [549, 558, 566]) {
      close(distance([980.7, 1, z], [0, 1, 0]), 4.14)
      close(distance([974.7, 1, z], [0, 1, 0]), 1.59)
    }
    assert.equal(walk.floor(971, 558), null)
    assert.equal(walk.floor(942, 556), null)
    cross(walk.floor, [
      [980, 543],
      [980, 573],
    ])
    assert.ok(plants.some(([, x, z]) => x < 941 && z < 542))
    assert.ok(plants.some(([, x, z]) => x > 955 && z < 542))
  })

  await t.test('The 11 southern bays grow up the wall. The long face tilts both ways', () => {
    const cut = (x, y) => distance([x, y, 590], [0, 0, -1])
    for (let i = 1; i <= 11; i++) {
      const x = 923.3 + (19.1 * i) / 12
      close(cut(x, 20.445) - cut(x + 0.63, 20.445), 0.145)
      close(cut(x + 0.39, 20.445) - cut(x + 0.39, 6.97), 0.145)
    }
    const depth = (y) => distance([945, y, 577.9], [-1, 0, 0])
    assert.ok(depth(1.8) > depth(9.4) + 1)
    assert.ok(depth(21.7) > depth(9.4) + 0.45)
  })

  await t.test('Every doorway has a clear threshold and a solid back. Both paths reach the landing', () => {
    close(height(947, 544), 4.47)
    close(height(949, 572), 3.99)
    for (const [x, z, y] of [
      [946, 541.43, 0.36],
      [946, 541.83, 0.48],
      [946, 542.6, 0.48],
      [955.5, 545, 0.29],
    ])
      close(walk.floor(x, z, y), y)
    cross(
      walk.floor,
      [
        [946, 534],
        [946, 540],
        [946.5, 545.25],
      ],
      0.48,
    )
    cross(
      walk.floor,
      [
        [961, 545],
        [959, 545],
        [953, 545],
        [949, 545],
        [946.5, 545.25],
      ],
      0.48,
    )
    cross(walk.floor, [
      [941, 589],
      [945, 582],
      [945, 576],
      [947.3, 571.65],
    ])
    for (const p of [
      [946.5, 546.35, 0.48],
      [946.6, 570.94],
      [938, 586.65],
      [948.35, 541.1, 0.24],
    ])
      assert.equal(walk.floor(...p), null)
    for (const z of [548, 571.4]) {
      cross(walk.floor, [
        [921.65, z],
        [922.65, z],
      ])
      assert.equal(walk.floor(923.25, z), null)
    }
  })

  await t.test('Paired court edge, open bypass, four bridge contacts and the ATC walk', () => {
    assert.deepEqual(edges, [
      {
        id: 'sipa-court',
        kind: 'sidewalk',
        point: [courtX, 0, westDoors[0]],
        width: 4,
        heading: 270,
        owner: '036A-SIPA2',
      },
    ])
    const [
      {
        point: [x, , z],
        width,
      },
    ] = edges
    for (const offset of [-width / 2 + 0.4, 0, width / 2 - 0.4]) {
      close(height(x + 0.04, z + offset), 0.082)
      cross(walk.floor, [
        [x - 1, z + offset],
        [x + 1.25, z + offset],
      ])
    }
    cross(walk.floor, [
      [921.8, 548],
      [921.8, 560],
      [921.8, 571.4],
      [922, 581.8],
      [922, 589],
      [937.5, 589],
      [937.5, 587.55],
    ])
    assert.deepEqual(decks, [4.57, 8.84, 13.11, 17.38])
    for (const level of decks) {
      for (const dz of [-0.9, 0, 0.9]) close(distance([921, level + 1, bridgeZ + dz], [1, 0, 0]), 2.21)
    }
  })

  await t.test('Damped turn at 9 m/s keeps the car framed and the canopy clear', () => {
    const camera = new PerspectiveCamera(52, 390 / 844, 0.18, 420)
    for (const points of [path, path.toReversed()]) {
      const curve = route(points)
      let yaw = curve.sample(0).angle
      for (let tick = 0; tick * 0.15 <= curve.length; tick++) {
        const { x, z, angle } = curve.sample(tick * 0.15)
        const delta = Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw))
        yaw += delta * (1 - Math.exp(-9 / 60))
        if (tick % 4) continue
        for (const v of [0, 0.5, 0.9, 1]) {
          const zoom = sipaDriveZoom(x, z, 1.62 - v * 0.39, v)
          const back = (13 - v * 3.4) * zoom,
            h = (11.55 - v * 8.02) * zoom,
            ahead = (6.5 + v * 1.5) * zoom
          camera.position.set(x - back * Math.sin(yaw), h, z - back * Math.cos(yaw))
          camera.lookAt(x + ahead * Math.sin(yaw), 0.35 + v * 0.39, z + ahead * Math.cos(yaw))
          camera.updateMatrixWorld()
          clear(new Vector3(x, 1, z), camera.position)
          for (const dx of [-carWidth / 2, carWidth / 2])
            for (const dz of [-carLength / 2, carLength / 2])
              for (const y of [0, 1.65]) {
                const p = new Vector3(
                  x + dx * Math.cos(angle) + dz * Math.sin(angle),
                  y,
                  z - dx * Math.sin(angle) + dz * Math.cos(angle),
                ).project(camera)
                assert.ok(
                  Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.97 && p.z < 1,
                  'clipped fender near ' + [x, z],
                )
              }
        }
      }
    }
    for (const v of [0, 1]) {
      for (const zoom of [1.08, 1.62 - v * 0.39]) {
        const at = (z) => sipaDriveZoom(959, z, zoom, v)
        close(at(591) * (13 - 3.4 * v), 9.35)
        close(at(605), zoom)
        close(at(591.01), at(591), 0.00001)
        close(at(604.99), at(605), 0.00001)
        assert.equal(sipaDriveZoom(990, 580, zoom, v), zoom)
      }
    }
  })

  await t.test('Named arrival, both driving cameras, phone framing and walk landing', () => {
    const [, name, u, v] = namedPlaces.find(([code]) => code === 'SIPA')
    const car = landingAt(...point([u, v]), name)
    assert.equal(car.view, coreViews.SIPA)
    assert.equal(car.view, view)
    assert.equal(floorAt(car.x, car.z, 0), 0)
    const exit = walk.exit(car)
    assert.ok(exit)
    cross(
      (x, z, y) => walk.floor(x, z, y, car),
      [
        [exit.x, exit.z],
        [947, 581],
        [946, 576],
        [947.3, 571.65],
      ],
    )
    const foot = walk.landing(...point([u, v]), car, name)
    close(walk.cameraDistance(foot, foot.angle, 4, 2.6), 4)
    cross(walk.floor, [
      [foot.x, foot.z],
      [956, 575],
      [949, 573],
      [947.3, 571.65],
    ])
    for (const [back, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
      [14.04, 12.47],
      [10.37, 3.81],
      ...[0, 0.5, 1].map((v) => {
        const zoom = sipaDriveZoom(car.x, car.z, 1.62 - v * 0.39, v)
        return [(13 - 3.4 * v) * zoom, (11.55 - 8.02 * v) * zoom]
      }),
    ]) {
      const eye = new Vector3(car.x - Math.sin(car.angle) * back, h, car.z - Math.cos(car.angle) * back)
      clear(eye, new Vector3(car.x, 1, car.z))
      let prev = eye
      for (let j = 1; j <= 48; j++) {
        const q = j / 48,
          m = q * q * (3 - 2 * q)
        const next = eye.clone().lerp(new Vector3(view[0] - 2.36 * q, view[1] + 1.18 * q, view[2]), m)
        next.y += revealLift(view, m)
        clear(prev, next)
        prev = next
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
      for (const [x, z] of [
        [945, 572.65],
        [949, 569.7],
      ]) {
        const panel = new Vector3(x, 1.65, z)
        const ndc = panel.clone().project(cam)
        assert.ok(Math.abs(ndc.x) < 0.97 && Math.abs(ndc.y) < 0.97 && ndc.z < 1)
        clear(cam.position, panel)
        clear(new Vector3(foot.x, 1.7, foot.z), panel)
      }
    }
  })
})

test('SIPA drop-off clears both bumpers, with a return from the parking aisle', () => {
  for (const ps of [path, path.toReversed()]) {
    const curve = route(ps)
    for (let i = 0; i < curve.length; i += 0.15) {
      const { x, z, angle: a } = curve.sample(i)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2]) {
          const u = x + dx * Math.cos(a) + dz * Math.sin(a),
            v = z - dx * Math.sin(a) + dz * Math.cos(a)
          assert.equal(floorAt(u, v, 0), 0, 'off pavement at ' + [u, v])
        }
    }
  }
  const bay = lotSpaces.find((b) => b.open && Math.hypot(b.x - 989, b.z - 619) < 2)
  assert.ok(bay)
  assert.equal(nearby(bay.x, bay.z, true, 1), bay)
  const walk = walkingMap()
  const exit = walk.exit(bay)
  assert.ok(exit)
  cross(
    (x, z, y) => walk.floor(x, z, y, bay),
    [
      [exit.x, exit.z],
      [983, 617],
      [981, 605],
      [981, 598],
      [979, 590],
      [968, 577],
      [954, 574],
      [947.4, 571.6],
    ],
  )
})
