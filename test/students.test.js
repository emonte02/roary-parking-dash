import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { student, studentCount } from '../src/students.js'

test('student poses fit the pickup marker and the shuttle bench', () => {
  for (let i = 0; i < studentCount; i++) {
    const person = student(i, false)
    const arm = person.getObjectByName('wave')
    for (const angle of [-0.46, 0.2]) {
      arm.rotation.z = angle
      const bounds = new Box3().setFromObject(person)
      assert.ok(Math.abs(bounds.min.y) < 0.001)
      assert.ok(bounds.max.y > 1.7 && bounds.max.y < 2.3)
    }
    const guest = student(i, true)
    assert.equal(guest.getObjectByName('wave'), undefined)
    assert.ok(guest.scale.equals(person.scale))
    guest.position.y = 1.075 - 0.82 * guest.scale.y
    const seated = new Box3().setFromObject(guest)
    assert.ok(Math.abs(seated.min.y - 0.64) < 0.001)
    assert.ok(seated.max.y > 1.75 && seated.max.y < 2.58)
    assert.ok(seated.min.z > -0.34 && seated.max.z < 0.85)
  }
})
