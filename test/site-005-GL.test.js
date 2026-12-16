import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { paths } from '../src/court-site.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { nearby, route } from '../src/route.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { mallColumns, view } from '../src/sites/005-GL/plan.js'
import edges from '../src/sites/005-GL/edges.json' with { type: 'json' }
import { trace } from '../scripts/sites/checks.mjs'

const near = (value, target, epsilon = 0.05) =>
  assert.ok(Math.abs(value - target) < epsilon, value + ' expected ' + target + ' ± ' + epsilon)

// Measure the connected strip in the pavement used by the game and the map.
// These are cuts at constant X, including the small skew on the VH side.
function sidewalk(x, z) {
  const result = []
  for (const rings of paths) {
    const cuts = []
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (a > x !== u > x) cuts.push(b + ((x - a) * (v - b)) / (u - a))
        a = u
        b = v
      }
    }
    cuts.sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i += 2)
      if (cuts[i - 1] < z && z < cuts[i]) result.push([cuts[i - 1], cuts[i]])
  }
  assert.equal(result.length, 1, 'One shared walk at ' + [x, z])
  return result[0]
}

test('Green Library and its public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { greenLibrary } = await import('../src/sites/005-GL/model.js')
  const { passages } = await import('../src/architecture.js')
  const scene = new Group(),
    gl = new Group(),
    covered = new Group(),
    plants = []
  scene.add(gl, covered)
  greenLibrary(gl, (...p) => plants.push(p))
  passages(covered, scene)
  batch(gl)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = (from, dir, root = gl) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 135).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const roof = (x, z) => 55 - hit([x, 55, z], [0, -1, 0])
  const soffit = (x, z) => 1 + hit([x, 1, z], [0, 1, 0])
  function cross(...points) {
    for (const route of [points, points.slice().reverse()]) {
      const block = trace({ mode: 'walk', points: route }, walk.floor)
      assert.equal(block, null, 'Blocked at ' + block + ' on ' + JSON.stringify(route))
    }
  }
  await t.test('The T-shaped lake storey steps up to three projecting bays on each broad face', () => {
    near(roof(1209, 460), 12.62, 0.12)
    near(roof(1172, 471), 18.24, 0.12)
    near(roof(1172, 449), 18.74, 0.12)
    near(roof(1172, 544), 12.55, 0.1)
    near(roof(1172, 501), 41.59, 0.1)
    for (const s of [-1, 1]) {
      for (const x of [1157.45, 1171.9, 1186.35]) {
        const z = 509.6 + 19 * s
        near(roof(x, z), 39.5)
        // Projecting arched head masks the top corners of the central glass.
        const depth = (dx) => hit([x + dx, 35.94, 509.6 + 26 * s], [0, 0, -s])
        assert.ok(depth(0.65) > depth(1.94) + 0.2)
      }
      near(roof(1171.9 + s * 31.1, 503), 29.12)
      near(roof(1171.9 + s * 28, 522), 38.42)
    }
  })
  await t.test('Both mall portals have piers, curved soffits, recessed glass and four lights', () => {
    for (const s of [-1, 1]) {
      const x = 1171.9 + s * 33.3
      near(soffit(x, 509.6), 13.78)
      for (const dz of [-4, 4]) {
        const spring = soffit(x, 509.6 + dz)
        assert.ok(spring > 11.74 && spring < 12.6)
        assert.equal(walk.floor(x, 509.6 + dz * 1.2), null)
        near(hit([x, 2, 509.6], [0, 0, dz]), 4.5, 0.07)
      }
      const from = 1171.9 + s * 40
      near(hit([from, 9.4, 510], [-s, 0, 0]), 10.6, 0.3)
      const depth = (z) => hit([from, 20.5, 509.6 + z], [-s, 0, 0])
      for (let j = -2; j <= 2; j++) near(depth(2.3 * j), 4.99, 0.06)
      for (let j = -2; j < 2; j++) near(depth(2.3 * j + 1.15), 5.23, 0.05)
    }
    assert.equal(mallColumns.length, 28)
    for (const [x, z] of mallColumns) assert.equal(walk.floor(x, z), null)
    for (const dz of [-3.4, 0, 3.4]) {
      cross([1124, 509.6 + dz], [1228, 509.6 + dz])
      for (const y of [1.75, 2.6]) assert.ok(hit([1124, y, 509.6 + dz], [1, 0, 0]) > 104)
    }
  })
  await t.test('Library, hall, lake lobby and red doors terminate walkable approaches', () => {
    for (const [z, dir, wall] of [
      [509.6, -1, 500.2],
      [509.6, 1, 518.7],
      [434, 1, 454],
      [560, -1, 551],
    ]) {
      for (const x of [1170.6, 1172, 1173.4]) {
        cross([x, z], [x, wall - 1.2 * dir])
        assert.equal(walk.floor(x, wall + dir * 0.2), null)
        near(hit([x, 1.6, z], [0, 0, dir]), Math.abs(wall - z) - 0.4, 0.4)
      }
    }
    near(soffit(1172, 449), 15.54, 0.05)
    for (const x of [1166.96, 1176.84]) assert.equal(walk.floor(x, 449), null)
    near(soffit(1171.9, 554), 5.98)
    for (const s of [-1, 1]) assert.equal(walk.floor(1171.9 + s * 2.51, 554), null)
  })
  await t.test('Shaded arcades turn onto both walks around the auditorium', () => {
    cross([1125.7, 509.6], [1125.7, 440.43], [1146, 440.43])
    cross([1198, 440.43], [1225, 440.43], [1225, 509.6])
    cross([1132, 530.8], [1136, 527], [1144, 527], [1151, 527], [1151, 550])
    cross([1203, 543.5], [1193, 533], [1193.5, 526.6], [1193.5, 509.6])
    cross([1192, 550], [1190.8, 536.8], [1190.8, 532.4], [1193.5, 530.7], [1193.5, 526.6])
    for (let i = 0; i < 10; i++) {
      const mid = 467.32 + (i - 4.5) * 5.835
      near(soffit(1227.15, mid), 5.98)
      assert.equal(walk.floor(1227.15, mid + 5.835 / 2), null)
      cross([1225, mid], [1228, mid])
    }
    for (const [x, z] of [
      [1225, 469],
      [1151, 541],
      [1192, 541],
    ]) {
      assert.ok(soffit(x, z) > 6 && soffit(x, z) < 7)
      near(hit([x, 1, z], [0, -1, 0]), 0.97)
    }
  })
  await t.test('The shared sections stay open in both directions with no duplicate paving', () => {
    assert.deepEqual(edges, [
      { id: 'vh-gl', kind: 'sidewalk', point: [1118, 0, 440.43], width: 3.85, heading: 270, owner: '004-VH' },
      { id: 'gl-oe', kind: 'sidewalk', point: [1229, 0, 431.12], width: 5.34, heading: 90, owner: '005-GL' },
    ])
    for (const {
      point: [x, , z],
      width,
    } of edges) {
      const [a, b] = sidewalk(x, z)
      near((a + b) / 2, z)
      near(b - a, width)
      for (const dz of [-1, 0, 1]) {
        const y = z + dz
        for (const u of [x - 1, x, x + 1]) sidewalk(u, y)
        cross([x - 1, y], [x, y], [x + 1, y])
        assert.equal(hit([x, 1, y], [0, -1, 0]), Infinity)
      }
    }
    cross([1116, 440.43], [1125, 440.43], [1146, 440.43])
    cross([1232, 431.12], [1229, 431.12], [1225, 432], [1225, 440])
    assert.ok(plants.every(([, x, z]) => x >= 1124 && x <= 1228 && z >= 435 && z <= 558))
    for (const side of [-1, 1])
      assert.equal(
        plants.filter(
          ([kind, x, z]) => !kind && x > 1207 && (z - 509.6) * side > 7 && Math.abs(z - 509.6) < 9,
        ).length,
        3,
      )
  })
  await t.test('West aisle, turn into an open stall and walk to the mall', () => {
    for (const z of [457.63, 467.32, 486.7]) near(hit([1124.5, 1.6, z], [1, 0, 0]), 2.17)
    const drive = (x, z) => (onStreet(x, z) && !nearby(x, z, false, 2.25) ? 0 : null)
    const turn = [
      [1099, 467],
      [1108, 467],
      [1110, 467.5],
      [1112.5, 470],
      [1113, 473],
      [1113.35, 475.4],
      [1114.4, 477.5],
      [1116.5, 479],
      [1118.55, 479.28],
      [1120, 479.28],
      [1121.53, 479.28],
    ]
    for (const points of [turn, turn.slice().reverse()]) {
      assert.equal(trace({ mode: 'drive', points }, walk.floor, drive), null)
      const curve = route(points)
      for (let d = 0; d <= curve.length; d += 0.1) {
        const { x, z, angle } = curve.sample(d)
        const c = Math.cos(angle),
          s = Math.sin(angle)
        for (const across of [-carWidth / 2, 0, carWidth / 2]) {
          for (const along of [-carLength / 2, 0, carLength / 2]) {
            const u = x + c * across + s * along,
              v = z - s * across + c * along
            assert.ok(onStreet(u, v), 'Car leaves pavement at ' + [u, v])
            const other = nearby(u, v, false, 2.5)
            if (!other) continue
            const dx = u - other.x,
              dz = v - other.z
            const a = Math.cos(other.angle),
              b = Math.sin(other.angle)
            assert.ok(
              Math.abs(dx * a - dz * b) >= carWidth / 2 || Math.abs(dx * b + dz * a) >= carLength / 2,
              'Parked car at ' + [u, v],
            )
          }
        }
      }
    }
    const car = nearby(1121.53, 479.28, true, 0.1)
    assert.ok(car)
    const exit = walk.exit(car)
    assert.ok(exit)
    cross([exit.x, exit.z], [1125.7, exit.z], [1125.7, 509.6], [1172, 509.6])
    for (const z of [453, 462, 472, 482]) {
      assert.ok(!onStreet(1126, z))
      near(hit([1124.5, 1.6, z], [1, 0, 0]), 4.3, 0.36)
    }
  })
  await t.test('Portrait arrival sees the projecting western crown above the unobstructed walk', () => {
    const [, name, a, b] = labels.find(([id]) => id === 'GL')
    const pin = point([a, b])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const player = walk.landing(...pin, undefined, name)
    assert.equal(walk.cameraDistance(player, player.angle, 4, 2.6), 4)
    const cam = new PerspectiveCamera(52, 390 / 844, 0.18, 420)
    cam.position.set(...view.slice(0, 3))
    cam.lookAt(...view.slice(3))
    cam.updateMatrixWorld()
    for (const y of [2.6, 13.8, 37.8]) {
      const target = new Vector3(1137.3, y, 509.6)
      const v = target.clone().project(cam)
      assert.ok(Math.abs(v.x) < 1 && Math.abs(v.y) < 1)
      const d = target.sub(cam.position)
      assert.ok(hit(view.slice(0, 3), d.toArray(), scene) > d.length() - 0.3)
    }
  })
})
