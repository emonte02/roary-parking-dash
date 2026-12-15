import { Box3, Plane, Vector3 } from 'three'

// A wall inside an opaque building hides the volume behind its four
// edges. Require the whole submitted box (including its shadow if any)
// to be behind the wall. Anything crossing an edge stays in the draw.
export function wallVisibility(rectangles) {
  const eye = new Vector3()
  const walls = rectangles.map(([x, z, u, v, bottom, top, range = 140]) => {
    const corners = [
      new Vector3(x, bottom, z),
      new Vector3(x, top, z),
      new Vector3(u, top, v),
      new Vector3(u, bottom, v),
    ]
    const box = new Box3().setFromPoints(corners)
    const center = box.getCenter(new Vector3())
    const face = new Plane().setFromCoplanarPoints(...corners)
    const planes = Array.from({ length: 5 }, () => new Plane())
    return { corners, box, center, face, planes, range }
  })
  const active = []
  function update(camera, frustum) {
    active.length = 0
    if (camera.isOrthographicCamera) return
    eye.setFromMatrixPosition(camera.matrixWorld)
    if (eye.y > 45) return
    for (const { corners, box, center, face, planes, range } of walls) {
      if (
        !frustum.intersectsBox(box) ||
        box.distanceToPoint(eye) > range ||
        Math.abs(face.distanceToPoint(eye)) < camera.near + 1
      )
        continue
      planes[0].copy(face)
      if (planes[0].distanceToPoint(eye) > 0) planes[0].negate()
      for (let i = 0; i < 4; i++) {
        const edge = planes[i + 1].setFromCoplanarPoints(eye, corners[i], corners[(i + 1) % 4])
        if (edge.distanceToPoint(center) < 0) edge.negate()
      }
      active.push(planes)
    }
  }
  function hidden({ min, max }) {
    test: for (let j = 0; j < active.length; j++) {
      const planes = active[j]
      for (let k = 0; k < 5; k++) {
        const {
          normal: { x, y, z },
          constant,
        } = planes[k]
        if (
          x * (x > 0 ? min.x : max.x) + y * (y > 0 ? min.y : max.y) + z * (z > 0 ? min.z : max.z) + constant <
          0.03
        )
          continue test
      }
      return true
    }
    return false
  }
  return { update, hidden }
}
