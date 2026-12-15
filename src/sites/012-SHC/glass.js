import {
  DataTexture,
  LinearFilter,
  LinearMipMapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { labelPanel, mesh } from '../../art.js'

// One moulded glass brick. The mortar, bevel and ripple reduce to a soft
// green-grey at distance instead of drawing hundreds of horizontal rails.
function blockFinish() {
  const size = 32
  const pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const edge = Math.min(i, j, size - 1 - i, size - 1 - j)
      const ripple = 10 * Math.cos((i + j) * 0.63 + Math.sin(j * 0.6)) + 7 * Math.sin(i * 1.2 - j)
      const shine = edge < 4 ? (i < 4 || j > 27 ? 48 : -38) : 0
      const a = Math.round(107 + ripple + shine + j)
      const rgb = edge === 0 ? [203, 210, 201] : [a, a + 32, a + 37]
      pixels.set([...rgb, 255], 4 * (j * size + i))
    }
  }
  const map = new DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = RepeatWrapping
  map.repeat.set(23, 32)
  map.magFilter = LinearFilter
  map.minFilter = LinearMipMapLinearFilter
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = true
  map.needsUpdate = true
  return new MeshLambertMaterial({ map })
}
const blocks = blockFinish()
export function glassBlockWall(g) {
  mesh(g, labelPanel, blocks, 21.78, 3.34, -26.6, 4.7, 6.54).rotation.y = Math.PI
}
