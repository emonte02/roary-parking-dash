import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { destinationBeam, directionArrow, turnAngle } from '../src/shuttle-navigation.js'

test('the arrow follows the camera through left, right, forward and U-turns', () => {
  const point = { x: 520, z: 732 }
  for (const yaw of [0, 1.3, -Math.PI, 2 * Math.PI + 0.1]) {
    for (const offset of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
      const target = { x: point.x + 500 * Math.sin(yaw + offset), z: point.z + 500 * Math.cos(yaw + offset) }
      const tip = new T.Vector3(0, 0, -1).applyAxisAngle(
        new T.Vector3(0, 1, 0),
        turnAngle(point, target, yaw),
      )
      assert.ok(Math.abs(tip.x + Math.sin(offset)) < 1e-6)
      assert.ok(Math.abs(tip.z + Math.cos(offset)) < 1e-6)
    }
  }
})

test('the beam stays rooted in the ring and keeps its angular width across campus', () => {
  const goal = new T.Group()
  const update = destinationBeam(goal)
  const cam = new T.PerspectiveCamera(52, 1, 0.18, 420)
  goal.position.set(800, 0, 400)
  for (const distance of [500, 1600]) {
    cam.position.set(800 - distance, 6, 400)
    update(cam, 3)
    const shaft = goal.children[0]
    const rays = shaft.children[0]
    rays.geometry.computeBoundingBox()
    assert.equal(rays.geometry.boundingBox.min.y, 0)
    assert.ok(rays.geometry.boundingBox.max.y > distance)
    assert.ok(shaft.scale.x / distance >= 0.1)
    assert.ok(shaft.getWorldDirection(new T.Vector3()).x < -0.99)
    assert.equal(rays.frustumCulled, false)
    assert.equal(cam.far, 420)
  }
})

test('the navigation pass restores the full viewport and disappears between rides', () => {
  const draw = directionArrow()
  const viewport = new T.Vector4(0, 0, 844, 390)
  let draws = 0
  const renderer = {
    autoClear: true,
    getViewport: (out) => out.copy(viewport),
    setViewport: (x, y, w, h) => (x.isVector4 ? viewport.copy(x) : viewport.set(x, y, w, h)),
    clearDepth() {},
    render(scene, camera) {
      assert.ok(camera.isPerspectiveCamera)
      assert.equal(scene.children[0].children[0].geometry.type, 'ExtrudeGeometry')
      assert.equal(this.autoClear, false)
      assert.deepEqual(viewport.toArray(), [363, 261, 118, 59])
      draws++
    },
  }
  const slot = { getBoundingClientRect: () => ({ left: 363, bottom: 129, width: 118, height: 59 }) }
  const ride = { point: { x: 0, z: 0 }, yaw: 0, target: { x: 0, z: 1000 } }
  draw(renderer, slot, ride)
  ride.target = null
  draw(renderer, slot, ride)
  assert.equal(draws, 1)
  assert.ok(renderer.autoClear)
  assert.deepEqual(viewport.toArray(), [0, 0, 844, 390])
})
