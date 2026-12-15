import { Frustum, Matrix4, Vector3 } from 'three'

// The sun follows the player, keeping the same direction during flyovers.
export const daylight = new Vector3(-45, 57, -36)

// An entire street frontage or row of cars fits in a flat box. Its bounding
// sphere can stick out several lanes beyond it. Reject batches at the planes
// of the live camera, allowing for shadows cast onto the ground and walls.
// Only immutable campus instances exist at setup. Foliage turns with the
// camera, and the player, traffic and collectibles are added afterwards.
export function fixedBatches(scene) {
  const candidates = []
  scene.traverse((obj) => {
    if (!obj.isInstancedMesh || obj.material.map || obj.userData.trunk) return
    if (!obj.boundingBox) obj.computeBoundingBox()
    const box = obj.boundingBox.clone().applyMatrix4(obj.matrixWorld)
    const shadow = box.clone()
    const floor = Math.min(shadow.min.y, -0.25)
    shadow.expandByPoint(shadow.max.clone().addScaledVector(daylight, (floor - shadow.max.y) / daylight.y))
    shadow.expandByScalar(0.28)
    candidates.push({ obj, box, shadow })
  })
  const hidden = []
  const matrix = new Matrix4(),
    frustum = new Frustum()
  scene.onBeforeRender = (_, __, camera) => {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const { obj, box, shadow } of candidates) {
      if (obj.visible && !frustum.intersectsBox(obj.castShadow ? shadow : box)) {
        hidden.push(obj)
        obj.visible = false
      }
    }
  }
  // Leave cutaways, LOD, ray tests and collision independent of the last frame.
  scene.onAfterRender = () => {
    for (const obj of hidden) obj.visible = true
    hidden.length = 0
  }
}
