import * as T from 'three'
import { mesh } from '../../art.js'

// One mipmapped sheet for both generators. Each 20 cm square has a
// slightly different glaze. The short returns scatter red into the amber
// field, while the folded ends stay almost monochrome.
function porcelain() {
  const width = 1152,
    height = 320
  const data = new Uint8Array(width * height * 4)
  let seed = 24
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let col = 0; col < width / 4; col++) {
    const t = Math.min(1, Math.max(0, (col - 118) / 89))
    for (let row = 0; row < height / 4; row++) {
      const warm = random() < t
      const glaze = 0.9 + random() * 0.12
      const color = warm ? [255, 149 + t * 37, 40] : [190 + t * 33, 33 + t * 22, 55]
      for (let i = 0; i < 16; i++) {
        const offset = ((row * 4 + (i >> 2)) * width + col * 4 + (i % 4)) * 4
        const grout = i < 4 || i % 4 === 0 ? 0.17 : 0
        for (let k = 0; k < 3; k++)
          data[offset + k] = Math.min(255, glaze * color[k] * (1 - grout) + grout * 222)
        data[offset + 3] = 255
      }
    }
  }
  const map = new T.DataTexture(data, width, height)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshPhongMaterial({ map, side: T.DoubleSide, specular: 0x66504a, shininess: 32 })
}

let finish
// A face has two lower corners in the ground plane and two optional
// displaced upper ones. The texture follows the slope at each fold.
export function cladding() {
  const positions = [],
    uv = [],
    indices = []
  function panel(a, b, low, high, color = 'red', c = a, d = b) {
    const base = positions.length / 3
    positions.push(a[0], low, a[1], b[0], low, b[1], c[0], high, c[1], d[0], high, d[1])
    indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
    const u = ([x, z]) => {
      if (color === 'blend') return (118 + (x - 1029) * 5) / 288
      if (color === 'gold') return (209 + (a[1] === b[1] ? x - 1044 : z - 285) * 5) / 288
      return (4 + (Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? x - 985 : z - 284) * 5) / 288
    }
    const v = (low * 5 + 1) / 80,
      h = (high * 5 + 1) / 80
    uv.push(u(a), v, u(b), v, u(c), h, u(d), h)
  }
  function install(root) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const tiles = mesh(root, geo, (finish ??= porcelain()), 0, 0, 0)
    tiles.castShadow = tiles.receiveShadow = true
  }
  return { panel, install }
}
