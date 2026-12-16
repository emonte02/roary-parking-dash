import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group, ImageLoader, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { nearby, lotSpaces } from '../src/route.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { trace } from '../scripts/sites/checks.mjs'
import { gates, PBST, stadiumPoint, view } from '../src/sites/032-PBST/plan.js'

function near(value, expected, tolerance) {
  assert.ok(Math.abs(value - expected) < tolerance, value + ' expected near ' + expected)
}

test('032 Pitbull Stadium and the Landon west frontage', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const images = t.mock.method(ImageLoader.prototype, 'load', () => {})
  const markings = []
  const prints = []
  const labels = new Set()
  const old = globalThis.document
  globalThis.document = {
    createElement: () => {
      const canvas = {}
      canvas.getContext = () => ({
        canvas,
        translate() {},
        rotate() {},
        scale() {},
        save() {},
        restore() {},
        fillRect() {},
        fillText(label) {
          labels.add(label)
        },
        beginPath() {},
        lineTo() {},
        arc() {},
        moveTo() {},
        bezierCurveTo() {},
        fill() {
          if (canvas.width === 2048) markings.push(this.fillStyle)
        },
        drawImage(...args) {
          prints.push(args)
        },
        stroke() {},
      })
      return canvas
    },
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { pitbullStadium } = await import('../src/sites/032-PBST/model.js')
  const scene = new Group()
  pitbullStadium(scene, () => {})
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const [, title, u, v] = namedPlaces.find(([code]) => code === 'PBST')
  const pin = point([u, v])
  const car = landingAt(...pin, title)

  function both(points, vehicle) {
    for (const path of [points, points.toReversed()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, vehicle))
      assert.equal(blocked, null, JSON.stringify({ path, blocked }))
    }
  }
  const hit = (x, z, h = 40, dy = -1) =>
    new Raycaster(new Vector3(x, h, z), new Vector3(0, dy, 0)).intersectObject(scene, true)[0]?.point.y
  await t.test('paired roof breaks, opposing displays and goal line alignment', () => {
    assert.equal(groundPlans.PBST, PBST)
    assert.equal(coreViews.PBST, view)
    for (const [x, z, h] of [
      [670, 981, 10.85],
      [673, 1024, 7.65],
      [756, 1075, 15.7],
      [793, 939, 10.35],
      [860, 1019, 10.9],
      [862.5, 1005, 29.4],
      [687, 1008, 19.06],
    ])
      near(hit(x, z), h, 0.32)
    for (const s of [-1, 1]) {
      near(hit(...stadiumPoint(54.86 * s, 0)), 3.145, 0.04)
      for (const end of [-1, 1]) near(hit(...stadiumPoint(63.5 * s, 68 * end)), 36.61, 0.08)
    }
    for (const word of [
      'PITBULL STADIUM',
      'R. KIRK LANDON FIELDHOUSE',
      '¡DALE',
      '!',
      'CALLE OCHO CORNER',
      '25',
      'FOOTBALL',
      'PANTHERS',
    ])
      assert.ok(labels.has(word))
    assert.equal(walk.floor(669, 981), null)
    assert.equal(walk.floor(670, 1025), null)
    assert.equal(walk.floor(771, 925), null)
    assert.equal(walk.floor(771, 1007), 0)
  })

  await t.test('two outlined FIU marks and the supplied Panther centered on the 50-yard line', () => {
    assert.deepEqual(markings, ['#C8A15A', '#ffffff', '#C8A15A', '#ffffff'])
    assert.equal(images.mock.callCount(), 1)
    const [url, loaded] = images.mock.calls[0].arguments
    assert.equal(url, './sites/032-PBST/panther.png')
    const png = readFileSync(new URL('../public/' + url, import.meta.url))
    const image = { naturalWidth: png.readUInt32BE(16), naturalHeight: png.readUInt32BE(20) }
    assert.deepEqual(image, { naturalWidth: 960, naturalHeight: 1077 })
    let turf
    scene.traverse((part) => {
      if (part.material?.map?.image?.width === 2048) turf = part.material.map
    })
    const version = turf.version
    loaded(image)
    assert.ok(turf.version > version)
    assert.equal(prints.length, 1)
    const [source, x, z, w, h] = prints[0]
    assert.equal(source, image)
    near(x + w / 2, 0, 0.001)
    near(z + h / 2, 0, 0.001)
    near(w, 14.34, 0.01)
    near(w / h, image.naturalWidth / image.naturalHeight, 0.0001)
  })

  await t.test('instanced stadium stays below the original triangle count and shares print artwork', () => {
    const maps = new Set()
    let triangles = 0
    scene.traverse((part) => {
      if (!part.isMesh) return
      const { index, attributes } = part.geometry
      triangles += ((index ?? attributes.position).count / 3) * (part.isInstancedMesh ? part.count : 1)
      if (part.material.map) maps.add(part.material.map)
    })
    // Count every instance, including the far stands outside the active camera.
    assert.ok(triangles <= 19026, String(triangles))
    assert.equal(maps.size, 3) // field paint, shared print sheet, Navigate board
  })

  await t.test('five clear metres between jambs at every numbered and auxiliary entrance', () => {
    assert.deepEqual(
      gates.map(([n]) => n),
      ['1', '2', '3', '4', '5', 'AUX', '6', '6A', '7', '8', '9', '10', '11'],
    )
    for (const [id, x, z, a] of gates) {
      const at = (w, d) =>
        stadiumPoint(x + w * Math.cos(a) + d * Math.sin(a), z - w * Math.sin(a) + d * Math.cos(a))
      for (let w = -2.5; w <= 2.5; w += 0.25) both([at(w, 3), at(w, -3)])
      for (const sign of [-1, 1]) assert.equal(walk.floor(...at(3.57 * sign, 0)), null, id)
      near(hit(...at(0, 0), 1, 1), 3.08, 0.05)
      assert.ok(labels.has(id))
    }
    both([
      [650, 979],
      [663, 979],
    ])
    both([
      [650, 951],
      [663, 960],
      [665, 964.5],
    ])
    both([
      [666, 961],
      [674.6, 964.8],
      [680, 967],
    ])
    both([
      [871, 940],
      [863, 946],
      [854.5, 955.3],
      [850, 960],
    ])
    both([
      [863, 946],
      [853, 943],
      [847.4, 948.4],
      [843, 953],
    ])
    both([
      [759, 911.4],
      [759, 918],
      [754, 923],
      [754, 932],
    ])
    both([
      [878, 1040],
      [861, 1040],
    ])
    both([
      [770, 1118],
      [770, 1105],
      [787, 1104],
      [787, 1098],
      [789, 1094],
      [789, 1085],
    ])
  })

  await t.test('complete walk around the bowl and through the two opposite field tunnels', () => {
    both(
      [
        [-50, -72.5],
        [48, -72.5],
        [58, -64],
        [69, -54],
        [80, -42],
        [85, -31],
        [85, -14],
        [92, -10],
        [92, 25],
        [83, 42],
        [68, 58],
        [57, 71],
        [55, 76],
        [47, 79.4],
        [-48, 79.4],
        [-55, 76],
        [-58, 70],
        [-70, 57],
        [-73, 42],
        [-73, -42],
        [-71, -52],
        [-60, -64],
        [-57, -70],
        [-50, -72.5],
      ].map(([x, z]) => stadiumPoint(x, z)),
    )
    both(
      [
        [-76, 55],
        [-59.35, 33.65],
        [-53, 27],
        [0, 0],
        [52, -26],
        [59.35, -33.65],
        [81, -51],
      ].map(([x, z]) => stadiumPoint(x, z)),
    )
    for (const sign of [-1, 1]) assert.equal(walk.floor(...stadiumPoint(60 * sign, 34 * sign)), null)
  })

  await t.test('named drop, walking release, local parking and both drive cameras', () => {
    assert.equal(car.view, view)
    near(car.x, 769.7, 2)
    near(car.z, 911.55, 2)
    near(car.angle, Math.PI / 2, 0.09)
    const arrival = walk.landing(...pin, car, title)
    assert.equal(walk.cameraDistance(arrival, arrival.angle, 4, 2.6), 4)
    both(
      [
        [arrival.x, arrival.z],
        [786, 922.45],
        [786, 934],
      ],
      car,
    )
    const exit = walk.exit(car)
    assert.ok(exit)
    both(
      [
        [exit.x, exit.z],
        [759, exit.z],
        [759, 917],
        [786, 918],
        [786, 934],
      ],
      car,
    )
    const free = lotSpaces.find(
      (b) => b.open && !b.use && b.x > 773 && b.x < 811 && b.z > 1112 && b.z < 1139 && walk.exit(b),
    )
    assert.ok(free)
    assert.equal(nearby(free.x, free.z, true, 0.1), free)
    const dx = Math.sin(car.angle),
      dz = Math.cos(car.angle)
    for (let d = -2; d <= 20; d += 0.2) {
      const x = car.x + d * dx,
        z = car.z + d * dz
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const side of [-carWidth / 2, carWidth / 2])
        for (const t of [-carLength / 2, carLength / 2])
          assert.ok(onStreet(x + dx * t + dz * side, z + dz * t - dx * side))
    }
    for (const aspect of [390 / 844, 844 / 390])
      for (const chase of [0, 1]) {
        const zoom = aspect < 0.78 ? 1.62 - chase * 0.39 : 1.08
        const dist = (13 - chase * 3.4) * zoom
        const road = new Vector3(car.x - dist * dx, (11.55 - chase * 8.02) * zoom, car.z - dist * dz)
        for (let i = 0; i <= 56; i++) {
          const time = i / 20,
            t = Math.min(1, time / 1.18),
            mix = t * t * (3 - 2 * t)
          const eye = road.clone().lerp(new Vector3(view[0] - 2 * time, view[1] + time, view[2]), mix)
          eye.y += revealLift(view, mix)
          assert.ok((hit(eye.x, eye.z) ?? 0) < eye.y - 0.18)
          if (i === 56) {
            const camera = new PerspectiveCamera(52 + Math.max(0, (1.1 - aspect) * 65), aspect, 0.18, 420)
            camera.position.copy(eye)
            camera.lookAt(...view.slice(3))
            camera.updateMatrixWorld()
            for (const x of [-55, 55])
              for (const z of [-25, 25]) {
                const [u, v] = stadiumPoint(x, z)
                const p = new Vector3(u, 0, v).project(camera)
                assert.ok(Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.98 && Math.abs(p.z) < 1)
              }
          }
        }
      }
  })
})
