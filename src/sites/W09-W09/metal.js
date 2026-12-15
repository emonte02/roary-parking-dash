import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  Vector3,
} from 'three'
import { mesh } from '../../art.js'

// A folded seam and three finer ribs per sheet. The same filtered strip
// turns ninety degrees on the louvers. At a distance it averages to gray.
const rib = [173, 215, 255, 249, 247, 246, 245, 244, 244, 244, 244, 244, 241, 235, 226, 204]
const sheet = [108, 120, 247, 255, ...rib.slice(4), ...rib, ...rib, ...rib]
const map = new DataTexture(new Uint8Array(sheet.flatMap((v) => [v, v, v, 255])), sheet.length, 1)
map.wrapS = RepeatWrapping
map.magFilter = LinearFilter
map.minFilter = LinearMipmapLinearFilter
map.generateMipmaps = true
map.needsUpdate = true
const finish = new MeshLambertMaterial({ vertexColors: true, map })

// Unshared corners keep the normals sharp at the pitch breaks. Batch
// into one indexed surface so the campus can cull individual faces.
export function metalwork(root) {
  const positions = [],
    colors = [],
    uv = [],
    indices = []
  const point = new Vector3(),
    tint = new Color()
  function face(frame, color, corners, axis = 0, repeat = 1.12) {
    if (frame !== root) frame.updateMatrix()
    const start = positions.length / 3
    tint.setHex(color)
    for (const vertex of corners) {
      const [x, y, z, light = 1] = vertex
      point.set(x, y, z)
      if (frame !== root) point.applyMatrix4(frame.matrix)
      positions.push(point.x, point.y, point.z)
      colors.push(tint.r * light, tint.g * light, tint.b * light)
      uv.push(vertex[axis] / repeat, 0.5)
    }
    indices.push(start, start + 1, start + 2)
    if (corners.length === 4) indices.push(start, start + 2, start + 3)
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    const skin = mesh(root, geo, finish, 0, 0, 0)
    skin.userData.staticPanels = true
    skin.castShadow = skin.receiveShadow = true
  }
  return { face, install }
}
