import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import walks from '../data/walks.json' with { type: 'json' }
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { VH, view } from '../src/sites/004-VH/plan.js'
import edges from '../src/sites/004-VH/edges.json' with { type: 'json' }

function near(actual, expected, tolerance = 0.05) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} expected within ${tolerance} of ${expected}`)
}

// Intersect every exterior and hole with the actual north-south cut.
// An edge declaration alone can't tell whether there is pavement there.
function pavedSections(x, z) {
  const result = []
  for (const rings of walks) {
    const crossings = []
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (a > x !== u > x) crossings.push(b + ((v - b) * (x - a)) / (u - a))
        a = u
        b = v
      }
    }
    crossings.sort((a, b) => a - b)
    for (let i = 0; i < crossings.length; i += 2) {
      if (crossings[i] < z && z < crossings[i + 1]) result.push([crossings[i], crossings[i + 1]])
    }
  }
  return result
}

test('Viertes Haus public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prior = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (prior === undefined) delete globalThis.document
    else globalThis.document = prior
  })
  const { viertesHaus } = await import('../src/sites/004-VH/model.js')
  const site = new Group(),
    plants = []
  viertesHaus(site, (...p) => plants.push(p))
  batch(site)
  site.updateMatrixWorld(true)
  const walk = walkingMap(site)
  const hit = (from, dir) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 60).intersectObject(site, true)[0]
      ?.distance ?? Infinity
  const roof = (x, z) => 30 - hit([x, 30, z], [0, -1, 0])
  function cross(...path) {
    for (const points of [path, path.slice().reverse()]) {
      assert.equal(trace({ points, mode: 'walk' }, walk.floor), null, 'Blocked on ' + JSON.stringify(points))
    }
  }

  await t.test('Separate volumes, covered stairs, five vents and flared east arcade', () => {
    assert.equal(groundPlans.VH, VH)
    assert.ok(VH.flat().every(([x]) => x >= 1060))
    near(roof(1087, 364), 5.6)
    near(roof(1115, 364), 8.6)
    near(roof(1105, 418), 13.62)
    for (let i = 0; i < 5; i++) near(roof(1083.2, 362.5 + 18.3 * i), 7.155)
    for (const [x, z, s] of [
      [1102.3, 372.1, -1],
      [1100, 439.3, 1],
    ]) {
      near(roof(x, z + s), 11.95, 0.16)
      near(roof(x, z + s * 7.4), 9.75, 0.16)
      assert.ok(hit([x, 1.65, z + s], [0, 1, 0]) > 2.2)
      assert.equal(walk.floor(x + 1.94, z + s * 7.53), null)
    }
    for (let i = 0; i < 11; i++) {
      const z = 378.2 + 6.1 * i
      assert.equal(walk.floor(1109.6, z), null)
      if (i === 0) continue // The first column abuts the lecture wall.
      assert.equal(walk.floor(1111, z), 0)
      assert.ok(hit([1111, 1.7, z], [0, 1, 0]) > 1.9)
    }
    near(hit([1117, 6, 390], [-1, 0, 0]), 5.93, 0.15)
    near(hit([1117, 6, 410], [-1, 0, 0]), 4.23, 0.15)
    near(hit([1117, 2, 410], [-1, 0, 0]), 7.28, 0.12)
  })

  await t.test('The north fin has daylight, a solid sill and concrete on both sides', () => {
    const angle = Math.atan2(6.1, 6.2),
      u = Math.cos(angle),
      v = Math.sin(angle)
    const probe = (along, y) => hit([1098.8 + u * along - v * 2, y, 353.8 + v * along + u * 2], [v, 0, -u])
    assert.ok(probe(2.8, 1.88) > 3)
    for (const [along, y] of [
      [2.8, 0.55],
      [2.8, 3.2],
      [1.5, 1.88],
      [4.1, 1.88],
    ])
      near(probe(along, y), 1.69)
    assert.equal(walk.floor(1098.8 + u * 2.8, 353.8 + v * 2.8), null)
    // No floating panel seams across the open lecture entrance.
    for (const y of [0.63, 1.26, 1.89, 2.52, 3.15, 3.78]) assert.ok(hit([1113, y, 351], [0, 0, 1]) > 8)
    cross([1113, 353.9], [1113, 359])
    assert.equal(plants.filter(([kind, x, z]) => kind === 0 && x > 1102 && z < 354).length, 4)
    assert.ok(plants.every(([, x, z]) => x >= 1060 && x < 1126 && !onStreet(x, z)))
  })

  await t.test('Walk the undercroft and the approaches to each solid threshold in both directions', () => {
    cross([1094, 337], [1098, 352], [1097.4, 367], [1099.3, 370.5], [1099.3, 383.55], [1095.3, 383.55])
    cross([1099.3, 379], [1099.3, 399.6], [1101, 401.4])
    cross([1124, 390.5], [1111, 390.5], [1111, 399.4], [1101, 399.4], [1101, 401.4])
    for (const [y, points] of [
      [
        0,
        [
          [1111, 389],
          [1104.5, 389],
        ],
      ],
      [
        0.48,
        [
          [1104.5, 389],
          [1111, 389],
        ],
      ],
    ])
      assert.equal(trace({ mode: 'walk', points, y }, walk.floor), null)
    near(walk.floor(1106, 389, 0.48), 0.48)
    near(hit([1105.65, 1.5, 386.1], [0, -1, 0]), 0.505)
    cross([1111, 379], [1111, 440.1], [1116, 440.1])
    cross([1070.4, 346], [1070.4, 381.4], [1076.5, 381.4])
    cross([1060, 381.5], [1076.5, 381.5])
    cross([1083.4, 455], [1076.8, 454.7], [1076.8, 446.4], [1096.3, 446.4], [1096.3, 428.2])
    cross([1101, 462], [1101, 453.1], [1096.6, 449.2], [1096.5, 430], [1101, 429.4], [1101, 428.2])
    for (const [x, z, dx, dz] of [
      [1077.5, 381.5, -1, 0],
      [1068.4, 389, -1, 0],
      [1094.4, 383.55, 1, 0],
      [1101, 402.6, 0, -1],
      [1113, 359.9, 0, -1],
      [1095.7, 427.1, 0, 1],
      [1101, 427.1, 0, 1],
    ]) {
      assert.equal(walk.floor(x + dx, z + dz), 0)
      assert.equal(walk.floor(x, z), null)
      near(hit([x + 2 * dx, 1.6, z + 2 * dz], [-dx, 0, -dz]), 1.91, 0.06)
    }
    // The access apron, covered court and short curb infill have paving underfoot.
    for (const [x, z] of [
      [1083.4, 455],
      [1086, 446.4],
      [1088.3, 462.2],
      [1096.3, 438],
      [1111, 420],
      [1099, 380],
    ]) {
      near(hit([x, 0.5, z], [0, -1, 0]), 0.488, 0.015)
    }
  })

  await t.test('GL sidewalk is one existing paved section with full clear width', () => {
    assert.deepEqual(edges, [
      { id: 'vh-gl', kind: 'sidewalk', point: [1118, 0, 440.43], width: 3.85, heading: 90, owner: '004-VH' },
    ])
    const [
      {
        point: [x, y, z],
        width,
      },
    ] = edges
    const spans = pavedSections(x, z)
    assert.equal(spans.length, 1)
    const [[a, b]] = spans
    near(b - a, width)
    near((a + b) / 2, z)
    for (const dz of [-1.45, 0, 1.45]) {
      cross([1117.6, z + dz], [x, z + dz], [1119, z + dz])
      assert.equal(hit([x, y + 1, z + dz], [0, -1, 0]), Infinity, 'duplicate pavement or obstacle')
      assert.ok(plants.every(([, u, v]) => Math.hypot(x - u, z + dz - v) > 1))
    }
    for (const offset of [-0.35, 0, 0.35])
      cross(
        [1122, z],
        [x, z],
        [1114, 441.7],
        [1103.3 + offset, 442.1],
        [1103.3 + offset, 440.55],
        [1096.45 + offset, 440.55],
        [1096.45 + offset, 429.1],
      )
  })

  await t.test('Named stop, portrait and landscape cameras look into the north forecourt', () => {
    const [, name, u, v] = labels.find(([c]) => c === 'VH')
    const pin = point([u, v])
    const driver = landingAt(...pin, name)
    assert.deepEqual(driver.view, view)
    assert.ok(onStreet(driver.x, driver.z))
    const p = walk.landing(...pin, undefined, name)
    near(p.x, view[0])
    near(p.z, view[2])
    assert.equal(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    for (const aspect of [390 / 844, 844 / 390]) {
      const cam = new PerspectiveCamera(54, aspect, 0.18, 420)
      cam.position.set(...view.slice(0, 3))
      cam.lookAt(...view.slice(3))
      cam.updateMatrixWorld()
      for (const point of [
        [1094.4, 2, 353.8],
        [1098.8, 2, 353.8],
        [1097.5, 1.7, 361],
      ]) {
        const v = new Vector3(...point)
        const q = v.clone().project(cam)
        assert.ok(Math.max(Math.abs(q.x), Math.abs(q.y)) < 1)
        const dir = v.sub(cam.position)
        assert.ok(hit(view.slice(0, 3), dir.toArray()) >= dir.length() - 0.35)
      }
    }
  })

  await t.test('South turnaround fits a swept car and the parking approach remains usable', () => {
    for (let i = 0; i <= 40; i++) {
      const a = (i * Math.PI) / 80
      const x = 1110 + 5 * Math.sin(a),
        z = 461 + 5 * Math.cos(a)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const f of [-carLength / 2, 0, carLength / 2])
        for (const s of [-carWidth / 2, carWidth / 2]) {
          const u = x + f * Math.cos(a) + s * Math.sin(a),
            v = z - f * Math.sin(a) + s * Math.cos(a)
          assert.ok(onStreet(u, v), `Outside turnaround at ${u}, ${v}`)
          assert.equal(hit([u, 2, v], [0, -1, 0]), Infinity)
        }
    }
    const bay = nearby(1086.45, 459.4, true, 1)
    assert.ok(bay)
    assert.ok(walk.exit(bay))
    for (const points of [
      [
        [1086.45, 466],
        [1086.45, 459.4],
      ],
      [
        [1061, 378],
        [1061, 415],
        [1054, 426],
        [1054, 440],
      ],
    ]) {
      const drive = (x, z) => (onStreet(x, z) && !nearby(x, z, false, 2.25) ? 0 : null)
      for (const path of [points, points.slice().reverse()])
        assert.equal(trace({ mode: 'drive', points: path }, null, drive), null)
    }
  })
})
