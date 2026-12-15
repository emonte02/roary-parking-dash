import {
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipMapLinearFilter,
  MeshBasicMaterial,
  MixOperation,
  SRGBColorSpace,
  Color,
} from 'three'
import { mesh } from '../../art.js'
import { sky } from '../../materials.js'
import { coping, depth, length, soffit } from './plan.js'

// Frit printed on the glazing, distinct from the projecting horizontal
// profiles. Seven original masks, with more open glass above the entrance.
// A single mipmapped scanline keeps the stripes stable on distant phones.
const patterns = [
  [6, 1, 15, 2, 33, 1],
  [4, 2, 11, 1, 18, 3, 36, 1, 40, 2],
  [3, 1, 9, 4, 23, 2, 30, 3, 42, 2],
  [6, 3, 12, 1, 18, 5, 27, 2, 34, 1, 39, 3],
  [3, 2, 10, 5, 17, 2, 22, 1, 28, 3, 37, 5, 45, 1],
  [4, 5, 11, 1, 14, 4, 21, 2, 26, 7, 36, 2, 41, 4],
  [3, 7, 12, 2, 17, 5, 24, 4, 30, 2, 34, 6, 42, 4],
]
const bays = 66,
  endBays = 14,
  pitch = 48
const storefront = bays * pitch,
  basePitch = 16,
  total = storefront + 42 * basePitch
function glassFinish() {
  const pixels = new Uint8Array(total * 4)
  const paint = (i, x, w, r, g, b) => {
    for (let j = 0; j < w; j++) pixels.set([r, g, b, 255], (i + x + j) * 4)
  }
  for (let i = 0; i < bays; i++) {
    const offset = i * pitch
    const d = Math.abs(i - 42)
    const type = d < 6 ? i % 3 : d < 13 ? 1 + ((i * 3) % 4) : 3 + ((i * 5 + Math.floor(i / 4)) % 4)
    const n = (i * 17 + i * i * 7) % 29
    paint(offset, 0, pitch, 43 + n, 87 + n, 118 + n)
    const stripes = patterns[type]
    for (let j = 0; j < stripes.length; j += 2) {
      const width = stripes[j + 1]
      const light = width > 2 ? 30 : 0
      paint(offset, stripes[j], width, 117 + light, 144 + light, 156 + light)
    }
    paint(offset, 0, 2, 13, 25, 36)
  }
  for (let i = 0; i < 42; i++) {
    const offset = storefront + i * basePitch
    const n = (i * 23) % 27
    paint(offset, 0, basePitch, 47 + n, 74 + n, 80 + n)
    paint(offset, 0, 1, 8, 19, 27)
  }
  const map = new DataTexture(pixels, total, 1)
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = LinearMipMapLinearFilter
  map.magFilter = LinearFilter
  map.needsUpdate = true
  return new MeshBasicMaterial({
    map,
    vertexColors: true,
    envMap: sky,
    combine: MixOperation,
    reflectivity: 0.105,
  })
}
const finish = glassFinish()

// One draw for all four elevations and the base. Panel UVs run in bays,
// so the short ends keep their own count instead of stretching the long side.
export function glazingPanels(p) {
  const vertices = [],
    uv = [],
    colors = [],
    index = []
  function wall(u, v, x, z, start, span, stops) {
    const first = vertices.length / 3
    for (const [y, color] of stops) {
      const j = vertices.length / 3
      vertices.push(u, y, v, x, y, z)
      uv.push(start / total, 0.5, (start + span) / total, 0.5)
      const tint = new Color(color)
      colors.push(...tint, ...tint)
      if (j > first) index.push(j - 2, j - 1, j, j, j - 1, j + 1)
    }
  }
  const upper = [
    [soffit + 0.12, 0x9bafc4],
    [11.4, 0xe7f0fa],
    [19, 0xffffff],
    [coping, 0xd9ecff],
  ]
  wall(0, depth, length, depth, 0, bays * pitch, upper)
  wall(length, 0, 0, 0, bays * pitch, -bays * pitch, upper)
  wall(0, 0, 0, depth, 0, endBays * pitch, upper)
  wall(length, depth, length, 0, 0, endBays * pitch, upper)
  return {
    pane(u, v, x, z, low, high, count) {
      wall(u, v, x, z, storefront, count * basePitch, [
        [low, 0x9daeb3],
        [(low + high) / 2, 0xeaf5fd],
        [high, 0xb0bac4],
      ])
    },
    door(u, v, x, z) {
      // Avoid drawing the overlying curtain mullions across the leaves.
      wall(u, v, x, z, storefront + 2, 12, [
        [0.12, 0xb5c2ca],
        [2.44, 0xeaf5ff],
      ])
    },
    install() {
      const g = new BufferGeometry()
      g.setAttribute('position', new Float32BufferAttribute(vertices, 3))
      g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
      g.setAttribute('color', new Float32BufferAttribute(colors, 3))
      g.setIndex(index)
      g.computeVertexNormals()
      const panels = mesh(p, g, finish, 0, 0, 0)
      panels.userData.staticPanels = true
    },
  }
}
