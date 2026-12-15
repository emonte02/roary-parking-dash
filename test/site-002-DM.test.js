import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { maisonColumns, view } from '../src/sites/002-DM/plan.js'
import edges from '../src/sites/002-DM/edges.json' with { type: 'json' }

const near = (n, target, epsilon = 0.05) =>
  assert.ok(Math.abs(n - target) < epsilon, 'Measured ' + n + ' expected ' + target + ' ± ' + epsilon)

test('Deuxième Maison and its approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { deuxiemeMaison } = await import('../src/sites/002-DM/model.js')
  const { passages } = await import('../src/architecture.js')
  const scene = new Group(),
    dm = new Group(),
    arcade = new Group(),
    plants = []
  scene.add(dm, arcade)
  deuxiemeMaison(dm, (...plant) => plants.push(plant))
  passages(arcade, scene)
  batch(dm)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = (from, dir, root = dm) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 90).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  const up = (x, z) => hit([x, 0.1, z], [0, 1, 0]) + 0.1
  const height = (x, z) => 30 - hit([x, 30, z], [0, -1, 0])
  function cross(...path) {
    for (const points of [path, path.slice().reverse()]) {
      assert.equal(trace({ points, mode: 'walk' }, walk.floor), null, 'Blocked on ' + JSON.stringify(points))
    }
  }

  await t.test('Four levels step out on each axis, leaving two deep coffered soffits', () => {
    for (const s of [-1, 1]) {
      for (const [y, z, x] of [
        [2, 32.5, 19],
        [5, 32.8, 19],
        [9, 38.85, 21.4],
        [13, 41.45, 24],
      ]) {
        near(hit([1103, y, 598.9 + 45 * s], [0, 0, -s]), 45 - z)
        near(hit([1093.1 + 27 * s, y, 623], [-s, 0, 0]), 27 - x)
      }
      near(up(1103.6, 598.9 + 35 * s), 8, 0.35)
      near(up(1103.6, 598.9 + 40 * s), 12, 0.35)
      near(height(1093.1 + s * 24, 599), 8.15)
      // Rounded stair fronts, with daylight between successive landings.
      for (const y of [2.7, 6.75, 10.8]) {
        near(hit([1093.1, y, 598.9 + 46 * s], [0, 0, -s]), 1.83, 0.08)
        assert.ok(hit([1093.1, y + 1.5, 598.9 + 46 * s], [0, 0, -s]) > 3.6)
      }
    }
    near(height(1054, 599), 5.5)
    near(height(1093, 599), 17.1, 0.2)
    assert.equal(maisonColumns.length, 24)
    for (const [x, z] of maisonColumns) assert.equal(walk.floor(x, z), null)
  })
  await t.test('The two pairs of recessed portals in each wing lead to solid thresholds', () => {
    for (const t of [-1, 1])
      for (const s of [-1, 1]) {
        const x = 1093.1 + 3.1 * s,
          z = 598.9 + t * 20.5
        cross([x, 598.9 + 35 * t], [x, 598.9 + 31.35 * t])
        assert.equal(walk.floor(x, 598.9 + 30.6 * t), null)
        assert.equal(walk.floor(x + 1.64 * s, 598.9 + 32 * t), null)
        near(hit([x, 1.75, 598.9 + 35 * t], [0, 0, -t]), 4.43, 0.1)
        cross([1093.1 + 23 * s, z], [1093.1 + 18.6 * s, z])
        assert.equal(walk.floor(1093.1 + 18 * s, z), null)
        assert.equal(walk.floor(1093.1 + 18.7 * s, z + 1.8), null)
        near(hit([1093.1 + 23 * s, 1.75, z], [-s, 0, 0]), 5.15, 0.1)
      }
  })
  await t.test('Mall portico, both diagonals, gallery crossings and planter clearances', () => {
    cross([1128, 599], [1123, 599])
    assert.equal(walk.floor(1122.4, 599), null)
    near(up(1125, 599), 3.7, 0.23)
    cross(
      [1128, 599],
      [1127.5, 599],
      [1127.5, 610],
      [1114.6, 610],
      [1110, 607.9],
      [1104, 606.9],
      [1100, 606.9],
      [1099, 599],
    )
    cross([1065, 614], [1071, 609.6], [1076, 607.6], [1082, 606.9], [1087, 606.9], [1087, 599])
    cross([1083.9, 599], [1102.1, 599])
    cross([1093.1, 593], [1093.1, 604.8])
    for (const dir of [-1, 1]) {
      near(hit([1093.1, 1.7, 598.9], [dir, 0, 0]), 10.25, 0.1)
      near(hit([1093.1, 1.7, 598.9], [0, 0, dir]), 6.9, 0.1)
      assert.equal(walk.floor(1093.1, 598.9 + 45.12 * dir), null)
    }
    for (const y of [1.75, 2.6]) assert.ok(hit([1083.9, y, 599], [1, 0, 0]) > 18.2)
    assert.ok(plants.some(([kind, x, z]) => kind === 3 && Math.abs(x - 1093.1) < 1 && z > 643))
    assert.ok(plants.every(([, x]) => x < 1128))
    cross([1082, 684], [1095, 671], [1096.3, 668.4], [1099, 666.7], [1099, 656], [1100, 648], [1100, 635])
  })
  await t.test('CW1 is the sole paved span at the PC boundary with clearance between piers', () => {
    assert.deepEqual(edges, [
      { id: 'cw1-dm-pc', kind: 'arcade', point: [1124, 0, 657], width: 4.12, owner: '002-DM', heading: 90 },
    ])
    const [
      {
        point: [x, y, z],
        width,
      },
    ] = edges
    // Measure each edge from outside and check the actual opening separately.
    for (const s of [-1, 1]) {
      near(hit([x, y + 0.03, z + s * 4], [0, 0, -s], arcade), 4 - width / 2)
      assert.ok(hit([x, 0.4, z], [0, 0, s], arcade) > 1.38)
      cross([1121, z + s * 0.9], [x, z + s * 0.9], [1128, z + s * 0.9])
    }
    // The measured CW1 soffit is 2.94 m above the common walking grade.
    near(hit([x, 1.7, z], [0, 1, 0], arcade), 2.94 - 1.7)
    assert.equal(hit([x, 1, z], [0, -1, 0]), Infinity)
    cross([1128.5, z], [x, z], [1112.4, z], [1109, 653.6], [1109, 634], [1096.2, 634], [1096.2, 631.7])
    cross([1112, 551.8], [1106, 558], [1104.65, 559.55], [1104.65, 564], [1096.2, 564], [1096.2, 566])
  })
  await t.test('Named arrival and portrait camera see the projecting southeast corner', () => {
    const [, name, u, v] = labels.find(([k]) => k === 'DM')
    const pin = point([u, v])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const p = walk.landing(...pin, undefined, name)
    assert.equal(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    const camera = new PerspectiveCamera(52, 390 / 844, 0.18, 420)
    camera.position.set(...view.slice(0, 3))
    camera.lookAt(...view.slice(3))
    camera.updateMatrixWorld()
    const corner = new Vector3(1116.9, 12.85, 640.35)
    const projected = corner.clone().project(camera)
    assert.ok(Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1)
    const ray = corner.sub(camera.position)
    near(hit(view.slice(0, 3), ray.toArray(), scene), ray.length(), 0.15)
  })
})
