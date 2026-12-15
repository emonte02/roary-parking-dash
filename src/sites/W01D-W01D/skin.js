import * as T from 'three'
import { mesh } from '../../art.js'

// One small repeating strip per finish. Keep the hoop shadows and fine
// fluting in the mip chain so they fade naturally on the parking approach.
function finishes() {
  const pixels = new Uint8Array(128 * 256 * 4)
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const edge = Math.min(x, 127 - x)
      let light
      if (y < 64) {
        // Tensioned cover, slightly darker against the high side of each hoop.
        light = 0.93 + 0.055 * Math.sin((x * Math.PI) / 64) - 0.2 * Math.exp(-x / 8)
        if (edge < 2) light = 1
      } else if (y < 128) {
        // Outside of a rolled screen between two vertical supports.
        light = 0.85 + 0.036 * Math.sin(y * 3.1) + 0.026 * Math.cos(x * 3.1)
        light -= 0.22 * Math.exp((y - 127) / 6) + 0.12 * Math.exp((64 - y) / 4)
        if (y === 67 || y === 112) light = 0.43
        if (y === 68 || y === 113) light = 0.99
        if (edge < 4) light = edge < 2 ? 1 : 0.46
      } else if (y < 192) {
        light = 0.91 + 0.08 * Math.sin((x * Math.PI) / 2)
        if (edge < 3) light = x < 3 ? 0.58 : 1
      } else {
        light = 0.23 + 0.68 * ((y % 8) / 7)
      }
      const k = (128 * y + x) * 4
      pixels.fill(Math.round(255 * light), k, k + 3)
      pixels[k + 3] = 255
    }
  }
  const map = new T.DataTexture(pixels, 128, 256)
  map.wrapS = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshLambertMaterial({ vertexColors: true, map, shadowSide: T.FrontSide })
}

const material = finishes()

// Adjacent courses share normals round the bow, but break at the gutters.
// Use the softened colours seen through the coverings as an opaque surface.
// This avoids sorted layers across three overlapping spans on a phone.
export function skin(root) {
  const points = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new T.Color()
  function vertex(x, y, z, u, v, color) {
    points.push(x, y, z)
    colors.push(...tint.setHex(color).toArray())
    uv.push(u, v / 256)
    return points.length / 3 - 1
  }
  function quad(a, b, c, d) {
    indices.push(a, b, c, a, c, d)
  }
  function install(castShadow = false) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const part = mesh(root, geo, material, 0, 0, 0)
    part.userData.staticPanels = !castShadow
    part.castShadow = castShadow
    part.receiveShadow = true
  }
  return { vertex, quad, install }
}
