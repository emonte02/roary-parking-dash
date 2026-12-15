import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, lotSpaces, nearby } from '../src/route.js'
import { FSB, view } from '../src/sites/034-FSB/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const close = (v, expected, tolerance = 0.06) =>
  assert.ok(Math.abs(v - expected) < tolerance, `${v} expected near ${expected}`)

function sample(path, check) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const distance = Math.hypot(u - x, v - z),
      n = Math.ceil(distance / 0.12)
    for (let j = 0; j <= n; j++)
      check(x + ((u - x) * j) / n, z + ((v - z) * j) / n, (u - x) / distance, (v - z) / distance)
  }
}

test('034 FSB field gates, service wing and road approach', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prior = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {}, scale() {} }) }),
  }
  t.after(() => {
    if (prior === undefined) delete globalThis.document
    else globalThis.document = prior
  })
  const { fieldSupport } = await import('../src/sites/034-FSB/model.js')
  const site = new Group(),
    garden = new Group()
  fieldSupport(site, (kind, x, z, h) => {
    assert.ok(x >= 669 && x <= 691 && z >= 660 && z <= 705)
    if (kind < 2) cyl(garden, 0, x, h / 2, z, 0.19, h)
  })
  batch(site)
  site.updateMatrixWorld(true)
  garden.updateMatrixWorld(true)
  const walk = walkingMap(site, garden)
  function hit(a, b) {
    const from = new Vector3(...a),
      d = new Vector3(...b).sub(from),
      length = d.length()
    return new Raycaster(from, d.normalize(), 0, length).intersectObject(site, true)[0]?.point
  }
  const surface = (x, z, y = 12) => hit([x, y, z], [x, -0.1, z])?.y
  function both(...points) {
    for (const path of [points, points.slice().reverse()])
      sample(path, (x, z) => {
        assert.equal(walk.floor(x, z), 0, `blocked at ${x}, ${z}`)
      })
  }

  await t.test('three solids stop at the shelter edges and leave the roofs overhead', () => {
    assert.equal(groundPlans.FSB, FSB)
    assert.equal(FSB.length, 3)
    for (const [x, z, h] of [
      [679, 667.9, 5.49],
      [680, 671.8, 4.54],
      [682, 677, 4.25],
      [682, 683, 4.39],
      [683, 688, 4.09],
      [683, 697, 4.7],
      [670, 699, 4.03],
    ])
      close(surface(x, z), h)
    for (const z of [686.35, 691.55, 696.75, 701.95]) {
      assert.equal(walk.floor(669.55, z), null)
      assert.equal(walk.floor(673.85, z), null)
      close(hit([671.7, 2, z], [671.7, 5, z]).y, 3.44)
    }
    for (const [x, z] of [
      [677.5, 675],
      [684.2, 680],
      [678, 688],
      [684.62, 699],
      [685.6, 670.35],
      [690.38, 699.53],
      [683.22, 667.39],
      [673.7, 694.87],
    ])
      assert.equal(walk.floor(x, z), null)
    close(hit([690, 1.45, 676], [679, 1.45, 676]).x, 684.4)
    close(hit([690, 1.45, 698], [679, 1.45, 698]).x, 684.8)
  })

  await t.test('all three gates meet pavement, with room on both sides of the walking line', () => {
    for (const [a, b] of [
      [666.2, 670.6],
      [676, 677.7],
      [680.6, 685.3],
    ]) {
      for (const z of [a + 0.04, b - 0.04]) close(surface(669.03, z, 0.12), 0.037, 0.01)
    }
    for (const z of [672, 678.9]) assert.equal(surface(669.04, z, 0.12), undefined)
    for (const [x, z] of [
      [684.68, 660.02],
      [688.34, 660.02],
      [690.97, 666.25],
      [690.97, 688.7],
      [669.03, 704.97],
      [684.42, 704.97],
    ])
      close(surface(x, z, 0.12), 0.037, 0.01)
    for (const off of [-0.24, 0, 0.24]) {
      both([667.4, 668.85 + off], [692.2, 668.85 + off])
      both([667.4, 676.85 + off], [675.09, 676.85 + off], [675.09, 683.1 + off])
      both([667.4, 683.1 + off], [692.2, 683.1 + off])
      both([671.4 + off, 707], [671.4 + off, 683.1])
    }
    both(
      [685.74, 656],
      [686.52, 660],
      [688.45, 663.25],
      [689.7, 666],
      [689.7, 668.85],
      [682, 668.85],
      [682, 672.7],
    )
    both([692.05, 688.83], [690, 686.3], [690, 683.1], [668, 683.1])
    both([677.8, 707], [677.8, 703.8], [675.55, 703.8], [675.55, 683.1])
    sample(
      [
        [669.1, 668.85],
        [689, 668.85],
        [690.1, 676.8],
        [690.1, 683.1],
        [671.4, 683.1],
        [671.4, 704.95],
      ],
      (x, z) => {
        const y = surface(x, z, 0.12)
        assert.ok(y > 0.02 && y < 0.075, `missing paving at ${x}, ${z}`)
      },
    )
  })

  await t.test('door approaches end at closed leaves and the opposite counter', () => {
    for (const x of [678.22, 680.17, 683.43]) {
      both([x, 683.12], [x, 684.15])
      assert.equal(walk.floor(x, 684.58), null)
      close(hit([x, 1.65, 683.1], [x, 1.65, 685]).z, 684.79, 0.02)
    }
    both([681.08, 683.12], [681.08, 682.08])
    assert.equal(walk.floor(681.08, 681.91), null)
    both([671.4, 689.4], [676.55, 689.4])
    assert.equal(walk.floor(677.05, 689.4), null)
    for (const x of [678.45, 682.12]) {
      both([x, 706], [x, 702.89])
      assert.equal(walk.floor(x, 702.39), null)
    }
    assert.equal(hit([691, 1.65, 683.1], [668, 1.65, 683.1]), undefined)
  })

  await t.test('named release and both phone cameras clear the steel and see the north gate', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'FSB')
    const pin = point([x, z]),
      car = landingAt(...pin, name)
    assert.equal(car.view, coreViews.FSB)
    assert.equal(car.view, view)
    close(car.x, 703.73, 0.2)
    close(car.z, 674.9, 0.2)
    close(car.angle, 0.56)
    assert.ok(walk.exit(car))
    const start = walk.landing(...pin, car, name)
    close(start.x, 695.55)
    close(start.z, 669.1)
    assert.equal(hit([start.x, 1.7, start.z], [668.4, 1.7, 668.8]), undefined)
    for (const [d, h] of [
      [8, 5.6],
      [5.65, 2.55],
    ]) {
      assert.equal(walk.cameraDistance(start, start.angle, d, h), d)
      const under = { x: 680, z: 683.1, y: 0 }
      const clear = walk.cameraDistance(under, -Math.PI / 2, d, h)
      assert.ok(clear >= 2.15 && clear <= d)
      assert.equal(hit([680, 1.3, 683.1], [680 + clear, 1.3 + ((h - 1.3) * clear) / d, 683.1]), undefined)
    }
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52 + Math.max(0, (1.1 - aspect) * 65), aspect, 0.18, 420)
      for (const time of [2.8, 2, 1.2]) {
        camera.position.set(view[0] - 2 * time, view[1] + time, view[2])
        camera.lookAt(...view.slice(3))
        camera.updateMatrixWorld()
        for (const v of [
          [681, 1.5, 668.8],
          [681, 5.46, 667.15],
          [681, 4.51, 670.35],
        ]) {
          const ndc = new Vector3(...v).project(camera)
          assert.ok(Math.abs(ndc.x) < 0.94 && Math.abs(ndc.y) < 0.9 && Math.abs(ndc.z) < 1)
        }
        assert.equal(hit(camera.position.toArray(), view.slice(3)), undefined)
      }
      for (const chase of [0, 1]) {
        const zoom = aspect < 0.78 ? 1.62 - 0.39 * chase : 1.08
        const d = (13 - 3.4 * chase) * zoom
        const eye = new Vector3(
          car.x - d * Math.sin(car.angle),
          (11.55 - 8.02 * chase) * zoom,
          car.z - d * Math.cos(car.angle),
        )
        assert.equal(hit(eye.toArray(), [car.x, 0.8, car.z]), undefined)
        for (let k = 0; k <= 20; k++) {
          const t = k / 20,
            mix = t * t * (3 - 2 * t)
          const cam = eye.clone().lerp(new Vector3(view[0] - 2.36 * t, view[1] + 1.18 * t, view[2]), mix)
          cam.y += revealLift(view, mix)
          assert.equal(hit(cam.toArray(), [cam.x, cam.y + 5, cam.z]), undefined)
        }
      }
    }
  })
})

test('034 swept bend and turn into the open recreation center bay', () => {
  function clear(x, z, dx, dz) {
    assert.ok(!nearby(x, z, false, 2.25))
    for (const a of [-carLength / 2, 0, carLength / 2])
      for (const b of [-carWidth / 2, carWidth / 2]) {
        const u = x + dx * a - dz * b,
          v = z + dz * a + dx * b
        assert.ok(drivable(u, v), `corner off road at ${u}, ${v}`)
      }
  }
  const bend = [
    [694.1, 651.3],
    [697.8, 660],
    [702.85, 670],
    [709.2, 680],
    [717, 690],
    [722, 695],
    [728.3, 700],
    [742.5, 710],
  ]
  for (const points of [bend, bend.slice().reverse()]) sample(points, clear)
  sample(
    [
      [703.73, 674.9],
      [709.6, 684.15],
      [714.3, 689.9],
    ],
    clear,
  )
  const bay = lotSpaces.find((b) => b.x === 837.12 && b.z === 636.56)
  assert.ok(bay.open)
  assert.equal(nearby(833, 642, true, 8), bay)
  const r = 3.68
  for (let i = 0; i <= 50; i++) {
    const a = (i * Math.PI) / 100
    clear(bay.x - r + r * Math.sin(a), 642 - r + r * Math.cos(a), Math.cos(a), -Math.sin(a))
  }
  sample(
    [
      [bay.x, 642 - r],
      [bay.x, bay.z],
    ],
    clear,
  )
})
