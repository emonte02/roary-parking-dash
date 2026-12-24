import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { lotSpaces, nearby, route } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { northArcadeReserve, view } from '../src/sites/003-GC/plan.js'
import joins from '../src/sites/003-GC/edges.json' with { type: 'json' }
import walks from '../data/walks.json' with { type: 'json' }

function close(value, expected, tolerance = 0.05) {
  assert.ok(Math.abs(value - expected) < tolerance, `${value} vs ${expected}`)
}

// Walking clearance includes a 40 cm shoulder outside each parked car.
// Compare actual body rectangles on the four separating axes instead.
function separated(a, b) {
  const axes = (angle) => [
    [Math.sin(angle), Math.cos(angle)],
    [Math.cos(angle), -Math.sin(angle)],
  ]
  const distance = ([u, v], x, z) => Math.abs(x * u + z * v)
  function extent(car, axis) {
    const [forward, side] = axes(car.angle)
    return (carLength * distance(axis, ...forward) + carWidth * distance(axis, ...side)) / 2
  }
  return [...axes(a.angle), ...axes(b.angle)].some(
    (axis) => distance(axis, a.x - b.x, a.z - b.z) > extent(a, axis) + extent(b, axis),
  )
}

test('The west seam matches the two real edges of the PC walk', () => {
  assert.deepEqual(joins, [
    {
      id: 'pc-gc-walk',
      kind: 'sidewalk',
      point: [1230, 0, 631.64],
      width: 9.48,
      owner: '001-PC',
      heading: 270,
    },
  ])
  const [
    {
      point: [x, , z],
      width,
    },
  ] = joins
  const bounds = []
  for (const rings of walks)
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (a > x !== u > x) {
          const cut = b + ((v - b) * (x - a)) / (u - a)
          if (Math.abs(cut - z) < width / 2 + 1) bounds.push(cut)
        }
        a = u
        b = v
      }
    }
  assert.equal(bounds.length, 2)
  close((bounds[0] + bounds[1]) / 2, z)
  close(Math.abs(bounds[1] - bounds[0]), width)
})

test('Graham Center exterior and public thresholds', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        putImageData() {},
        createImageData: () => ({ data: new Uint8Array(256 * 256 * 4) }),
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { grahamCenter } = await import('../src/sites/003-GC/model.js')
  const { passages } = await import('../src/architecture.js')
  const { glazing } = await import('../src/materials.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    shell = new Group(),
    plants = garden()
  scene.add(shell)
  grahamCenter(shell, plants.plant)
  passages(shell, scene)
  const foliage = plants.install(scene)
  batch(shell)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(shell, foliage)
  function hit(from, to) {
    const start = new Vector3(...from),
      delta = new Vector3(...to).sub(start)
    const limit = delta.length()
    return new Raycaster(start, delta.normalize(), 0, limit).intersectObject(shell, true)[0]
  }
  function crossing(points, height = 0) {
    for (const reverse of [false, true]) {
      const path = reverse ? points.toReversed() : points
      let y = reverse ? height : 0
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [u, v] = path[i]
        const n = Math.ceil(Math.hypot(u - x, v - z) / 0.1)
        for (let j = 0; j <= n; j++) {
          const a = x + ((u - x) * j) / n,
            b = z + ((v - z) * j) / n
          y = walk.floor(a, b, y)
          assert.notEqual(y, null, 'blocked at ' + [a, b])
        }
      }
      close(y, reverse ? 0 : height)
    }
  }

  await t.test(
    'The central shoulders, two high returns and long glass end break the old flat silhouette',
    () => {
      for (const [x, z, h] of [
        [1259, 522, 11.84],
        [1251, 530, 11.84],
        [1240, 576, 15.24],
        [1298, 576, 15.24],
        [1252, 589, 12.81],
        [1253, 601, 8.69],
        [1344, 516, 6.27],
        [1344, 533, 8.4],
        [1326, 561, 4.98],
        [1298, 656, 9.2],
      ]) {
        close(hit([x, 30, z], [x, 0, z]).point.y, h, 0.25)
      }
      assert.equal(walk.floor(1259, 522), null)
      assert.equal(walk.floor(1345.85, 667.37), null)
      close(hit([1215, 2, 631.64], [1256, 2, 631.64]).point.x, 1247.46, 0.1)
    },
  )

  await t.test('PC approach passes the fenced yard and reaches the recessed stone doorway', () => {
    const front = (z, y = 1.15) => hit([1238, y, z], [1243, y, z]).point.x
    close(front(647.9), 1242.37)
    for (const side of [-1, 1]) {
      close(front(647.9 + side * 1.48), 1241.19)
      close(front(647.9 + side * 1.28), 1242.51)
      close(front(647.9 + side * 3.28, 2), 1241.34)
      assert.equal(walk.floor(1240, 647.9 + side * 3.28), null)
    }
    close(front(647.9, 2.88), 1241.19)
    close(hit([1245, 15, 648], [1245, 0, 648]).point.y, 5.4)
    crossing([
      [1237.4, 680],
      [1237.4, 632],
    ])
    crossing([
      [1237.4, 647.9],
      [1241.82, 647.9],
    ])
    assert.equal(walk.floor(1239.41, 636), null)
  })

  await t.test('The fountain stairs lead east to both recessed door pairs below the window band', () => {
    for (const z of [581.7, 584.9]) {
      crossing(
        [
          [1225, 583.5],
          [1249, 583.5],
          [1249, z],
          [1250.64, z],
        ],
        0.64,
      )
      for (const dz of [-0.425, 0.425]) {
        const leaf = hit([1246, 2.05, z + dz], [1252, 2.05, z + dz])
        assert.equal(leaf.object.material, glazing)
        close(leaf.point.x, 1251.21)
      }
      assert.equal(walk.floor(1251.5, z, 0.64), null)
    }
    for (let i = 0; i < 4; i++) close(walk.floor(1231.89 + 0.39 * (i + 0.5), 583.5, 0.16 * i), 0.16 * (i + 1))
    close(hit([1227, 15, 578], [1227, 0, 578]).point.y, 4.5)
    close(hit([1246, 4, 583.3], [1252, 4, 583.3]).point.x, 1247.59)
    assert.equal(hit([1246, 5.5, 583.3], [1252, 5.5, 583.3]).object.material, glazing)
    crossing([
      [1218, 593],
      [1218, 602.8],
      [1236, 602.8],
      [1236, 593],
    ])
    assert.equal(walk.floor(1226, 594.84), null)
    for (const x of [1223.42, 1225.14, 1229.87, 1231.55])
      assert.equal(hit([x, 2.12, 582], [x, 2.12, 580]).object.material, glazing)
  })

  await t.test('Both diagonal flights meet the raised service landing', () => {
    const span = Math.hypot(10.5, 6.5)
    function point(u, v) {
      return [1217.25 + (10.5 * u - 6.5 * v) / span, 577.35 + (6.5 * u + 10.5 * v) / span]
    }
    for (const s of [-1, 1]) {
      const u = s < 0 ? -2 : 1.72
      crossing([point(s * (span / 2 + 2.7), 2.64), point(u, 2.64), point(u, 0.91)], 0.96)
    }
  })

  await t.test('Walk across the seam, along the open palm walk and under the CW4 cantilever', () => {
    const [
      {
        point: [x, , z],
        width,
      },
    ] = joins
    for (const offset of [0, width / 2 - 0.45, 0.45 - width / 2])
      crossing([
        [x - 2, z + offset],
        [x + 2, z + offset],
      ])
    crossing([
      [1227, 593],
      [1238, 593],
      [1245, 596],
    ])
    crossing([
      [1215, 631.64],
      [1230, 631.64],
      [1242, 631.64],
      [1242, 615],
      [1266.4, 615],
    ])
    crossing([
      [1198, 538.2],
      [1203, 543.5],
      [1213, 554],
      [1214.5, 555.5],
    ])
    for (const x of [1242, 1257, 1265]) {
      for (const z of [613.25, 615, 616.75]) assert.equal(hit([x, 0.3, z], [x, 8, z]), undefined)
      assert.equal(hit([x, 2.6, 614], [x, 2.6, 616]), undefined)
    }
    for (const z of [612.62, 613.5]) {
      crossing([
        [1261, 615],
        [1264, 615],
        [1266.3, z],
        [1266.94, z],
      ])
      const leaf = hit([1265, 1.7, z], [1268, 1.7, z])
      assert.equal(leaf.object.material, glazing)
      close(leaf.point.x, 1267.46)
    }
    assert.equal(walk.floor(1268, 615), null)
    crossing([
      [1285, 508],
      [1285, 517.7],
    ])
    crossing([
      [1280.4, 508],
      [1280.4, 517.65],
    ])
    crossing([
      [1269, 509],
      [1271, 519],
      [1271, 533.6],
    ])
    // The ballroom has one central pair at the apex of a solid bow.
    crossing([
      [1344.45, 502],
      [1344.45, 512.2],
    ])
    for (const x of [1344, 1344.9]) {
      const door = hit([x, 1.7, 510], [x, 1.7, 514])
      assert.equal(door.object.material, glazing)
      close(door.point.z, 512.73)
    }
    for (const x of [1335.92, 1352.28]) {
      crossing([
        [x, 511],
        [x, 513.1],
      ])
      assert.equal(walk.floor(x, 515), null)
    }
    assert.equal(walk.floor(1285, 526.8), null)
    assert.equal(walk.floor(1271, 535), null)
  })

  await t.test('North arcade wraps the low café wing and leads to the ballroom doors', () => {
    const [left, top, width, depth] = northArcadeReserve
    for (const [x, z] of [
      [1316.69, 517.86],
      [1281.46, 518.41],
      [1303.84, 516.52],
    ]) {
      assert.ok(x > left && x < left + width && z > top && z < top + depth)
    }
    crossing([
      [1321, 516.9],
      [1274, 516.9],
      [1274, 529],
    ])
    for (const x of [1279.35, 1304.3, 1318.4]) {
      crossing([
        [x, 516.9],
        [x, 517.7],
      ])
      for (const dx of [-0.44, 0.44]) {
        const pane = hit([x + dx, 1.67, 517], [x + dx, 1.67, 520])
        assert.equal(pane.object.material, glazing)
        close(pane.point.z, 518.54, 0.06)
      }
    }
    for (const x of [1274, 1285, 1304, 1318]) {
      close(hit([x, 2.15, 516.9], [x, 5, 516.9]).point.y, 3.395, 0.16)
    }
    close(hit([1285, 10, 523], [1285, 0, 523]).point.y, 4.67)
    assert.equal(walk.floor(1285, 519.3), null)
    assert.equal(walk.floor(1309, 513.66), null)
    assert.equal(walk.floor(1274, 524), 0)
  })

  await t.test('Stairs and the low west ramp reach both shaded entrances without crossing a pier', () => {
    for (const x of [1272.6, 1279]) {
      crossing([[1272.6, 691], [1272.6, 683], ...(x === 1279 ? [[x, 683]] : []), [x, 662]], 0.8)
      for (const y of [1.75, 2.6]) assert.equal(hit([x, y, 677], [x, y, 661.2]), undefined)
      assert.equal(walk.floor(x, 660.3, 0.8), null)
      assert.ok(hit([x, 2.6, 663], [x, 2.6, 660]))
    }
    crossing(
      [
        [1252, 678],
        [1252, 672.2],
        [1272, 672.2],
        [1272, 662],
      ],
      0.8,
    )
    for (const x of [1268.34, 1275.36]) {
      assert.equal(walk.floor(x, 669.4, 0.8), null)
      assert.ok(hit([x, 2, 672], [x, 2, 669]))
    }
    close(hit([1271.85, 2, 669.4], [1271.85, 7, 669.4]).point.y, 4.23)
    for (const x of [1270.83, 1271.71, 1280.33, 1281.21]) {
      const leaf = hit([x, 2.5, 664], [x, 2.5, 660])
      assert.equal(leaf.object.material, glazing)
      close(leaf.point.z, x < 1275 ? 660.89 : 660.8)
    }
    const landing = walk.landing(1272, 668, undefined, undefined, view)
    assert.ok(landing.z > 688 && Math.cos(landing.angle) < -0.97)
    assert.equal(walk.cameraDistance(landing, landing.angle, 4, 2.6), 4)
  })

  await t.test('Bookstore stairs, six banners and lake edge keep their approaches', () => {
    crossing(
      [
        [1358, 681],
        [1349, 671.6],
      ],
      0.8,
    )
    crossing([
      [1318, 677.5],
      [1342, 677.5],
    ])
    crossing([
      [1344.5, 616],
      [1342, 606],
      [1341, 602],
      [1339, 596],
      [1339.5, 591],
      [1341, 587],
      [1344, 584],
    ])
    for (let j = 0; j < 6; j++) {
      const x = 1331.17 + (j - 2.5) * 3.98
      close(hit([x, 5.51, 675], [x, 5.51, 668]).point.z, 671.6, 0.15)
      assert.ok(hit([x, 7, 673], [x, 11, 673]))
    }
    for (const [x, z] of [
      [1346, 667],
      [1337, 594],
      [1291, 622],
      [1333, 564],
    ])
      assert.equal(walk.floor(x, z), null)
  })

  await t.test('Clock, portal and doorway stay in the portrait arrival frame', () => {
    const cam = new PerspectiveCamera(52, 390 / 844, 0.18, 420)
    cam.position.set(...view.slice(0, 3))
    cam.lookAt(...view.slice(3))
    cam.updateMatrixWorld()
    for (const p of [
      [1271.85, 7.95, 669.6],
      [1267.74, 5, 670],
      [1275.94, 5, 670],
      [1272.6, 1.75, 660.6],
    ]) {
      const q = new Vector3(...p).project(cam)
      assert.ok(Math.abs(q.x) < 0.96 && Math.abs(q.y) < 0.96 && q.z < 1)
      const first = hit(cam.position.toArray(), p)
      if (first) assert.ok(first.point.distanceTo(new Vector3(...p)) < 0.54)
    }
    assert.ok(hit([1240, 1.7, 615], [1267.4, 3.1, 613.06]).object.material.map)
  })

  await t.test('Ballroom return and dock pedestrian doors remain clear of the shutters', () => {
    crossing([
      [1369, 544.5],
      [1365.4, 544.5],
    ])
    crossing([
      [1351.8, 557],
      [1351.8, 553.2],
    ])
    for (const dx of [-0.44, 0.44]) {
      const east = hit([1371, 1.5, 544.5 + dx], [1364, 1.5, 544.5 + dx])
      const dock = hit([1351.8 + dx, 1.5, 558], [1351.8 + dx, 1.5, 552])
      assert.equal(east.object.material, glazing)
      assert.equal(dock.object.material, glazing)
      close(east.point.x, 1364.69)
      close(dock.point.z, 552.595)
    }
  })

  await t.test('Both service approaches fit a swept car, including a turn into the unoccupied bay', () => {
    const stall = nearby(1365.64, 571.72, true, 0.15)
    assert.ok(stall)
    const cars = lotSpaces.filter(
      (t) => !t.open && Math.abs(t.x - stall.x) < 32 && Math.abs(t.z - stall.z) < 11,
    )
    const turn = Array.from({ length: 9 }, (_, i) => {
      const a = (i * Math.PI) / 16
      return [stall.x + 4.5 * (1 - Math.sin(a)), 565 + 4.5 * (1 - Math.cos(a))]
    })
    const lanes = [
      [
        [1372, 629],
        [1358, 632],
        [1340, 632],
        [1333, 630],
        [1325, 627],
        [1318, 626],
        [1311, 625],
        [1300, 624],
      ],
      [
        [1389, 565],
        [1342, 565],
      ],
      [[1389, 565], [1374, 565], ...turn, [stall.x, stall.z]],
    ]
    for (const points of lanes)
      for (const direction of [points, points.toReversed()]) {
        const path = route(direction)
        for (let j = 0; j <= Math.ceil(path.length / 0.16); j++) {
          const { x, z, angle } = path.sample(Math.min(path.length, j * 0.16)),
            s = Math.sin(angle),
            c = Math.cos(angle)
          assert.equal(nearby(x, z, false, 2.25), null)
          assert.equal(walk.floor(x, z), 0)
          for (const car of cars)
            assert.ok(separated({ x, z, angle }, car), 'parked car at ' + [car.x, car.z])
          for (const a of [-carLength / 2, 0, carLength / 2])
            for (const b of [-carWidth / 2, carWidth / 2]) {
              const u = x + a * s + b * c,
                v = z + a * c - b * s
              assert.ok(onStreet(u, v), 'bumper off road at ' + [u, v])
              if (j % 10 === 0)
                assert.equal(hit([u, 2.5, v], [u, 0.15, v]), undefined, 'GC intrudes on lane at ' + [u, v])
            }
        }
      }
    assert.ok(walk.exit({ ...stall, y: 0 }))
  })
})
