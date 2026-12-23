import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { point, labels, onStreet } from '../src/streets.js'
import { clearForProp, route, nearby } from '../src/route.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { landingAt } from '../src/teleport.js'
import { batch } from '../src/art.js'
import { view, walkView } from '../src/sites/001-PC/plan.js'
import edges from '../src/sites/001-PC/edges.json' with { type: 'json' }
import walks from '../data/walks.json' with { type: 'json' }

function close(got, want, tolerance = 0.035) {
  assert.ok(Number.isFinite(got) && Math.abs(got - want) < tolerance, `${got} expected near ${want}`)
}

// Measure the sidewalk across x rather than trusting the edge manifest.
function section(x, z) {
  for (const rings of walks) {
    const hits = []
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (a > x !== u > x) hits.push(b + ((x - a) * (v - b)) / (u - a))
        a = u
        b = v
      }
    }
    hits.sort((a, b) => a - b)
    for (let i = 1; i < hits.length; i += 2) if (hits[i - 1] < z && hits[i] > z) return [hits[i - 1], hits[i]]
  }
  assert.fail('No pavement at ' + [x, z])
}

test('PC exterior, upper arrival and two open walks', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        fillRect() {},
        fillText() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: () => ({ data: new Uint8ClampedArray(256 * 256 * 4) }),
        putImageData() {},
      }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { primeraCasa } = await import('../src/sites/001-PC/model.js')
  const { passages } = await import('../src/architecture.js')
  const { garden } = await import('../src/landscape.js')
  const pc = new Group(),
    links = new Group(),
    scene = new Group(),
    architecture = new Group()
  const trees = garden()
  const trunks = []
  primeraCasa(
    pc,
    (i, x, z, h) => {
      if (i < 2) trunks.push([x, z])
      trees.plant(i, x, z, h)
    },
    trees.surveyed,
  )
  const foliage = trees.install(scene)
  passages(links, scene)
  scene.add(architecture)
  architecture.add(pc, links)
  scene.updateMatrixWorld(true)
  function ray(from, dir, limit = 100, root = pc) {
    return new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, limit).intersectObject(
      root,
      true,
    )[0]
  }

  await t.test('stepped roof, three-bay frieze, glazing and camera sight lines', () => {
    const height = (x, z) => ray([x, 35, z], [0, -1, 0]).point.y
    close(height(1165, 667), 22.25)
    // No second, coplanar surface can compete with the slab in distant views.
    for (const x of [1165, 1180, 1207]) {
      const hits = new Raycaster(new Vector3(x, 23, 667), new Vector3(0, -1, 0), 0, 0.85).intersectObject(
        pc,
        true,
      )
      assert.equal(new Set(hits.map((hit) => hit.object)).size, 1)
    }
    close(height(1142.5, 657), 25.3)
    close(height(1174, 638.8), 25.3)
    for (const x of [1164, 1203]) assert.ok(height(x, 635) > 25)
    assert.ok(height(1206, 700) > 25)
    for (const z of [646, 655, 664, 675]) {
      const east = ray([1230, 12, z], [-1, 0, 0])
      assert.equal(east.object.geometry.type, 'BufferGeometry')
      close(east.point.x, 1224, 0.18)
    }
    const art = pc.getObjectByName('PC bronze relief')
    const bounds = new Box3().setFromObject(art)
    close(bounds.max.x - bounds.min.x, 103 * 0.3048, 0.3)
    assert.ok(bounds.max.y - bounds.min.y > 7)
    const camera = new PerspectiveCamera(50, 390 / 844, 0.18, 420)
    camera.position.set(...walkView.slice(0, 3))
    camera.lookAt(...walkView.slice(3))
    camera.updateMatrixWorld()
    for (const y of [11.5, 13, 15.5]) {
      const target = new Vector3(1183.4, y, 643.3)
      const pt = target.clone().project(camera)
      assert.ok(Math.abs(pt.x) < 0.5 && Math.abs(pt.y) < 0.5)
      const hit = ray(camera.position.toArray(), target.sub(camera.position).toArray())
      assert.equal(hit.object.name, art.name)
    }
    close(ray([1183, 20.5, 630], [0, 0, 1]).point.z, 638.6, 0.4)
    close(ray([1175, 6.8, 641.8], [0, 0, 1]).point.z, 647, 0.2)
    close(ray([1184, 1.8, 643], [0, 0, 1]).point.z, 648.2, 0.25)
  })

  await t.test('recessed side glazing, sheltered thresholds, service canopy and roof plant', () => {
    close(ray([1235, 12, 682.5], [-1, 0, 0]).point.x, 1215.25, 0.3)
    close(ray([1130, 12, 682.5], [1, 0, 0]).point.x, 1154.4, 0.3)
    for (const x of [1220, 1147]) close(ray([x, 1, 682], [0, 1, 0]).point.y, 2.97)
    close(ray([1183, 1, 693], [0, 1, 0]).point.y, 3.905)
    close(ray([1179, 35, 676.4], [0, -1, 0]).point.y, 23.65)
    const banner = new Box3().setFromObject(pc.getObjectByName('PC east FIU banner'))
    close(banner.max.y - banner.min.y, 13.6)
  })

  await t.test('Gold arcade terminates at PC doors and the glazed elevator corner', () => {
    close(ray([1215, 1.5, 702], [-1, 0, 0]).point.x, 1212.8, 0.1)
    close(ray([1215, 1.5, 705], [-1, 0, 0]).point.x, 1212.6, 0.25)
    close(ray([1214.8, 1.8, 704], [0, 0, -1]).point.z, 699.8, 0.05)
    for (const [x, z] of [
      [1205.43, 707.85],
      [1205.29, 710.15],
    ]) {
      for (const dx of [-carLength / 2, 0, carLength / 2])
        assert.ok(!ray([x + dx, 1, z], [0, 0, -1], carWidth / 2 + 0.1), 'clear parked car')
    }
  })

  // Build the collision index from the same instances the player encounters.
  batch(pc)
  batch(links)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(architecture, foliage)
  const { floor } = walk
  const [, title, a, b] = labels.find(([id]) => id === 'PC')
  const arrival = walk.landing(...point([a, b]), undefined, title)
  close(arrival.x, 1186)
  close(arrival.z, 620)
  close(arrival.angle, 0)
  function traverse(points, y = 0) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.095)
      for (let j = 0; j <= steps; j++) {
        const a = x + ((u - x) * j) / steps,
          b = z + ((v - z) * j) / steps
        const next = floor(a, b, y)
        assert.notEqual(next, null, 'Blocked at ' + [a, b, y])
        y = next
      }
    }
    return y
  }
  function both(points, y = 0) {
    close(traverse(points), y)
    close(traverse(points.slice().reverse(), y), 0)
  }
  await t.test('Perry memorial faces the GC approach and leaves the Gold walk open', () => {
    const rock = pc.getObjectByName('Charles E. Perry memorial')
    const bounds = new Box3().setFromObject(rock)
    close(bounds.max.y, 1.48, 0.12)
    assert.equal(floor(1234, 699.2), null)
    assert.equal(floor(1232.45, 695.5), null)
    assert.equal(onStreet(1234, 699.2), false)
    // Aim from the path, checking that the lettering is in front of the rock.
    const eye = [1235.03, 1.85, 690.98]
    const hit = ray(eye, [1234.2 - eye[0], 1.1 - eye[1], 698.76 - eye[2]])
    assert.ok(hit.object.material.map?.isCanvasTexture)
    assert.ok(hit.object.parent.rotation.x < -0.5)
    both([
      [1226, 690],
      [1235, 691],
      [1235, 696.5],
    ])
    both([
      [1245, 693],
      [1245, 700],
      [1253.35, 705],
      [1253.35, 710],
      [1220, 710],
    ])
  })
  await t.test('both stair approaches, gallery doors, rails and passage below', () => {
    for (const x of [1173, 1175.8]) {
      both(
        [
          [x, 623],
          [x, 645],
          [1192.5, 645],
          [1192.5, 646.4],
        ],
        5.18,
      )
      both(
        [
          [1186, 632],
          [x, 632],
          [x, 646.4],
        ],
        5.18,
      )
      close(floor(x, 646), 0)
      close(floor(x, 646, 5.18), 5.18)
      assert.equal(floor(x, 647, 5.18), null)
      for (const z of [627.55, 631, 636.5, 638.8, 640.8, 645]) {
        const h = traverse([
          [x, 625],
          [x, z],
        ])
        close(ray([x, 7.4, z], [0, -1, 0]).point.y, h, 0.19)
      }
    }
    for (const [x, z, path] of [
      [
        1172.1,
        628,
        [
          [1173, 625],
          [1173, 628],
        ],
      ],
      [
        1174.4,
        638,
        [
          [1173, 625],
          [1173, 638],
        ],
      ],
      [
        1183,
        630.05,
        [
          [1186, 632],
          [1183, 632],
        ],
      ],
      [
        1178.85,
        642,
        [
          [1173, 625],
          [1173, 642],
        ],
      ],
    ]) {
      const y = traverse(path)
      assert.equal(floor(x, z, y), null, 'railing or pier')
    }
    assert.equal(floor(1186, 641.2, 5.18), null)
    assert.equal(floor(1186, 648.25, 0), null)
    for (const x of [1174.3, 1183.4, 1192.5]) {
      both([
        [1186, 605],
        [1186, 646],
        [x, 646],
        [x, 647.45],
      ])
      assert.equal(floor(x, 648.5), null)
    }
    for (const [x, z] of [
      [1164, 636],
      [1202, 636],
      [1151, 689],
      [1215, 689],
      [1205, 700],
      [1183, 659],
    ])
      assert.equal(floor(x, z), null)
  })
  await t.test('stone, pier clearance and both shared cross-sections', () => {
    const [dm, gc] = edges
    assert.deepEqual(
      [dm.id, dm.kind, dm.owner, dm.heading, dm.point],
      ['cw1-dm-pc', 'arcade', '002-DM', 270, [1124, 0, 657]],
    )
    assert.deepEqual(
      [gc.id, gc.kind, gc.owner, gc.heading, gc.point],
      ['pc-gc-walk', 'sidewalk', '001-PC', 90, [1230, 0, 631.64]],
    )
    const [a, b] = section(gc.point[0], gc.point[2])
    close(b - a, gc.width)
    close((a + b) / 2, gc.point[2])
    for (const s of [-1, 1]) {
      const z = dm.point[2] + (s * dm.width) / 2
      assert.ok(ray([dm.point[0], 0.25, z - s * 0.02], [0, -1, 0], 0.3, links))
      assert.equal(ray([dm.point[0], 0.25, z + s * 0.02], [0, -1, 0], 0.3, links), undefined)
      both([
        [1119, 657 + 0.92 * s],
        [1134, 657 + 0.92 * s],
      ])
      assert.equal(floor(1124, 657 + s * 1.16), null)
      both([
        [1236, 631.64 + s * 3.8],
        [1210, 631.64 + s * 3.8],
        [1210, 646],
      ])
      for (const z of [646 + s * 0.55, 681 + s * 0.38]) {
        both([
          [1142, z],
          [1225, z],
        ])
        assert.equal(ray([1142, 2.6, z], [1, 0, 0], 83), undefined)
        assert.ok(ray([1186, 0.8, z], [0, 1, 0], 4))
      }
    }
    // The second east doorway opens into the same east-west passage.
    for (const z of [683.15, 683.5, 683.85]) {
      both([
        [1224, z],
        [1214, z],
        [1210, 681],
        [1207, 681],
      ])
      assert.equal(ray([1224, 1.2, z], [-1, 0, 0], 10), undefined)
    }
    // Keep the outer route around the arcade bends open alongside
    // the centerline and shortcut tests in court.test.js.
    both([
      [1119, 657],
      [1135.5, 657],
      [1136.5, 657.85],
      [1138.15, 657.85],
      [1138.15, 659.5],
      [1139, 660.5],
      [1139, 667],
      [1139.85, 667.5],
      [1139.85, 669.15],
      [1141.6, 669.15],
      [1141.6, 667.15],
      [1143.1, 667.15],
    ])
    both([
      [1236, 631.64],
      [1210, 631.64],
      [1208, 627.1],
      [1186, 627.1],
      [1186, 646],
    ])
    for (const x of [1143.1, 1223.7]) {
      both([
        [x, 665],
        [x, 667.15],
      ])
      assert.equal(floor(x < 1180 ? 1144.35 : 1222.45, 667.15), null)
    }
    both([
      [1182.5, 700],
      [1182.5, 692.65],
    ])
    for (let i = 0; i < 6; i++) assert.equal(floor(1178.7 + 1.55 * i, 693.95), null)
    both([
      [1226, 703],
      [1214.8, 703],
      [1214.8, 702],
      [1213.5, 702],
    ])
    assert.equal(floor(1208, 700), null, 'old landing is inside the elevator')
    assert.equal(floor(1212.45, 705), null, 'solid glass return')
    for (const x of [1214.8, 1220.8])
      both([
        [1213.5, 702],
        [x, 702],
        [x, 710],
        ...(x === 1214.8 ? [] : [[1214.8, 710]]),
        [1214.8, 712],
        [1212.4, 715],
      ])
    both([
      [1213.5, 702],
      [1220.8, 702],
      [1220.8, 683],
      [1216, 681],
    ])
    for (const [x, z] of trunks) {
      assert.ok(clearForProp(x, z, 2.6))
      assert.equal(walk.floor(x, z), null, 'trunk indexed')
    }
    assert.ok(trunks.length >= 8)
    assert.equal(walk.cameraDistance({ x: 1186, z: 620, y: 0 }, 0, 8, 5.6), 8)
  })
  await t.test('service loop fits the convertible and the drive reveal stays outside', () => {
    const turn = route([
      [1200, 728],
      [1200, 718],
      [1199, 714],
      [1196, 710],
      [1192, 708],
      [1186, 706],
      [1183, 707],
      [1181.3, 711],
      [1180, 717],
      [1180, 740],
    ])
    for (let d = 0; d <= turn.length; d += 0.1) {
      const { x, z, angle } = turn.sample(d),
        s = Math.sin(angle),
        c = Math.cos(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, 0, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2]) {
          const u = x + dx * c + dz * s,
            v = z - dx * s + dz * c
          assert.ok(onStreet(u, v), 'corner leaves pavement at ' + [u, v])
          assert.equal(walk.floor(u, v), 0)
        }
    }
    const [, name, u, v] = labels.find(([code]) => code === 'PC')
    const p = landingAt(...point([u, v]), name)
    assert.deepEqual(p.view, view)
    for (const [distance, height] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const eye = new Vector3(p.x - distance * Math.sin(p.angle), height, p.z - distance * Math.cos(p.angle))
      const end = new Vector3(view[0] - 1.9, view[1] + 0.95, view[2])
      for (let i = 0; i <= 40; i++) {
        const camera = eye.clone().lerp(end, i / 40)
        camera.y += 32 * Math.sin((Math.PI * i) / 40)
        assert.equal(ray(camera.toArray(), [0, 1, 0], 5), undefined)
      }
    }
  })
})
