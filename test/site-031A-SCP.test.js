import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { SCP, site } from '../src/sites/031A-SCP/plan.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

function close(value, target, eps = 0.035) {
  assert.ok(Math.abs(value - target) < eps, value + ' vs ' + target)
}

test('031A Satellite Chiller Plant exterior', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { satelliteChiller } = await import('../src/sites/031A-SCP/model.js')
  const root = new Group()
  satelliteChiller(root, () => assert.fail('Shared planting belongs to the perimeter'))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function ray(a, b) {
    const delta = b.clone().sub(a)
    const distance = delta.length()
    return new Raycaster(a, delta.normalize(), 0, distance).intersectObject(root, true)[0]
  }
  const top = (x, z, from = 25) => ray(new Vector3(x, from, z), new Vector3(x, -0.1, z))?.point.y
  const point = (u, y, v) => {
    const [x, z] = site(u, v)
    return new Vector3(x, y, z)
  }

  await t.test('The low deck, opposing white returns and two rows of four fan caps are distinct', () => {
    assert.equal(groundPlans.SCP, SCP)
    assert.equal(coreViews.SCP, undefined)
    for (const ring of SCP) for (const [x, z] of ring) assert.ok(x > 1610 && x < 1659 && z > 224 && z < 261)
    for (const [x, z, h] of [
      [1640, 243, 7.94],
      [1611.65, 246, 16.8],
      [1625, 226.25, 16.83],
      [1646, 259.86, 16.85],
      [1614, 225, 16.8],
      [1649, 240, 16.8],
      [1654, 228.2, 3.7],
      [1654, 234.5, 3.7],
    ])
      close(top(x, z), h, 0.12)
    for (const [z, h] of [
      [232.3, 16],
      [253.4, 16.5],
    ]) {
      for (const x of [1620, 1624.4, 1628.7, 1633.1]) close(top(x, z), h, 0.03)
    }
    assert.equal(top(1626, 225), undefined)
    assert.equal(top(1609, 242), undefined)
    assert.equal(top(1630, 263), undefined)
  })

  await t.test('The upper screen sits behind the sill and the vent runs stop at different bays', () => {
    for (const [at, bays, pattern] of [
      [(f, y, d) => point(38.25 - f * 32.8, y, -d), 6, '001111'],
      [(f, y, d) => point(-d, y, 5.45 + 28.6 * f), 5, '11111'],
      [(f, y, d) => point(38.25 + d, y, 28.6 * (1 - f)), 5, '11100'],
      [(f, y, d) => point(32.8 * f, y, 34.05 + d), 6, '111110'],
    ]) {
      let vents = ''
      for (let i = 0; i < bays; i++) {
        const hit = (y) => ray(at((i + 0.5) / bays, y, 1), at((i + 0.5) / bays, y, -1))
        vents += hit(6.32).object.material.map ? '1' : '0'
        close(hit(13.1).distance, 1.12)
        close(hit(9.5).distance, 0.96)
        assert.ok(hit(4.65).distance < 0.7)
      }
      assert.equal(vents, pattern)
    }
  })

  await t.test('Every service approach reaches a paved, closed threshold and can be retraced', () => {
    const both = (pts) => {
      for (const points of [pts, pts.toReversed()])
        assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
    }
    for (const [start, stop, wall] of [
      [
        [1612.5, 221.7],
        [1612.5, 224],
        [1612.5, 224.8],
      ],
      [
        [1635.6, 221.7],
        [1635.6, 225.2],
        [1635.6, 226],
      ],
      [
        [1630.25, 265],
        [1630.25, 259.62],
        [1630.25, 259],
      ],
      [
        [1637.2, 262.35],
        [1637.2, 260.7],
        [1637.2, 260],
      ],
      [
        [1652.8, 239.9],
        [1650.2, 239.9],
        [1649.4, 239.9],
      ],
      [
        [1652.8, 246],
        [1650.2, 246],
        [1649.4, 246],
      ],
    ]) {
      both([start, stop])
      close(top(...stop, 1), 0.1, 0.03)
      assert.equal(walk.floor(...wall), null)
      assert.ok(ray(new Vector3(start[0], 1.6, start[1]), new Vector3(wall[0], 1.6, wall[1])))
    }
    for (const u of [17.4, 19.15, 20.9]) {
      both([site(u, 36.4), site(u, 33.6)])
      close(ray(point(u, 1.5, 36), point(u, 1.5, 32)).distance, 2.88)
      assert.equal(walk.floor(...site(u, 33.2)), null)
    }
    for (const u of [16.5, 21.8]) assert.equal(walk.floor(...site(u, 33.6)), null)
    both([
      [1631, 261.5],
      [1651, 261.5],
      [1651, 238.2],
      [1650.3, 237],
      [1650.3, 225],
    ])
    both([
      [1650.4, 231.4],
      [1658.5, 231.4],
    ])
    for (const z of [228.2, 234.45]) assert.equal(walk.floor(1654, z), null)
    for (const x of [1626.65, 1633.85]) close(top(x, 262.2), 0.096)
    for (const [back, eye] of [
      [8, 5.6],
      [5.65, 2.55],
    ]) {
      const pos = { x: 1630.25, y: 0, z: 259.65 }
      assert.ok(walk.cameraDistance(pos, 0, back, eye) < 1)
      assert.equal(walk.cameraDistance(pos, Math.PI, back, eye), back)
    }
  })

  await t.test('Only one distant submission survives campus batching and it retains the closed rim', () => {
    const lod = root.getObjectByProperty('isLOD', true)
    const cam = new PerspectiveCamera()
    const visible = (x, y, z) => {
      cam.position.set(x, y, z)
      cam.updateMatrixWorld()
      lod.update(cam)
      const items = []
      root.traverseVisible((o) => {
        if (o.isMesh) items.push(o)
      })
      return items
    }
    for (const [x, y, z] of [
      [1652.6, 1.82, 401.6],
      [1556.87, 2.2, 65.7],
      [1631, 240, 242],
    ]) {
      const meshes = visible(x, y, z)
      assert.equal(meshes.length, 1)
      const [skin] = meshes
      assert.ok(skin.geometry.index.count / 3 <= 220)
      assert.equal(skin.userData.staticPanels, true)
      const attr = skin.geometry.attributes.position
      // Above the deck neither side coping can project a full extra bay.
      for (let i = 0; i < attr.count; i++)
        if (attr.getY(i) > 16.7) {
          assert.ok(attr.getX(i) > -0.1 && attr.getX(i) < 38.35)
          assert.ok(attr.getZ(i) > -1.2 && attr.getZ(i) < 34.2)
        }
      // Probe the actual distant surface in local metres. Runtime raycasts
      // deliberately use the detailed level even after the switch.
      const far = new Mesh(skin.geometry, skin.material)
      for (const [u, v] of [
        [0.2, -0.94],
        [0.2, 2.2],
        [5.3, 0.4],
        [38.1, 0.22],
        [0.2, 33.8],
        [38.1, 33.8],
        [38.1, 31],
      ]) {
        const ray = new Raycaster(new Vector3(u, 25, v), new Vector3(0, -1, 0))
        close(ray.intersectObject(far)[0]?.point.y, 16.84)
      }
      close(top(1640, 243), 7.935)
      assert.equal(walk.floor(1630, 259), null)
    }
    assert.equal(visible(1602, 2.2, 241).length, 3)
  })

  await t.test('Both sides of the curve and the parking aisle clear the mirrors and bumpers', () => {
    const bay = nearby(1541.31, 179.07, true, 0.35)
    assert.ok(bay)
    assert.ok(walk.exit({ ...bay, y: 0 }))
    const arrival = landingAt(1634, 240)
    assert.equal(drive(arrival.x, arrival.z, 0, arrival.angle), 0)
    for (const path of [
      [
        [1572, 224.5],
        [1585, 223.5],
        [1597, 220.2],
        [1612, 215.6],
        [1623, 213.8],
        [1632, 213.4],
        [1644, 214.4],
        [1655, 216.5],
        [1670, 220.5],
        [1685, 222.3],
      ],
      [
        [1685, 216.9],
        [1672, 216.2],
        [1653, 210.8],
        [1640, 208.4],
        [1628, 207.4],
        [1615, 208.7],
        [1600, 212.4],
        [1580, 217.4],
        [1571, 216.2],
      ],
      [
        [1531, 179.07],
        [1536, 179.07],
        [bay.x, bay.z],
      ],
    ]) {
      const curve = route(path)
      for (let m = 0; m < curve.length; m += 0.18) {
        const { x, z, angle } = curve.sample(m)
        assert.equal(drive(x, z, 0, angle), 0)
        for (const [zoom, back, height] of [
          [1.08, 13, 11.55],
          [1.08, 9.6, 3.53],
          [1.62, 13, 11.55],
          [1.23, 9.6, 3.53],
        ]) {
          const from = new Vector3(
            x - back * zoom * Math.sin(angle),
            height * zoom,
            z - back * zoom * Math.cos(angle),
          )
          assert.equal(ray(from, new Vector3(x, 0.85, z)), undefined)
        }
      }
    }
  })
})
