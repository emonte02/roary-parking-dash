import {
  BufferGeometry,
  DataTexture,
  Color,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { mesh } from '../../art.js'

// One original mipmapped sheet for the fine metalwork. Keep the slat pitch
// and bay divisions visible up close without aliasing at driving distances.
const tile = 128
function finish() {
  const pixels = new Uint8Array(4 * tile * tile * 4)
  function paint(cell, x, y, r, g, b) {
    const i = 4 * ((y + (cell >> 1) * tile) * tile * 2 + x + (cell % 2) * tile)
    pixels[i] = r
    pixels[i + 1] = g
    pixels[i + 2] = b
    pixels[i + 3] = 255
  }
  for (let y = 0; y < tile; y++) {
    for (let x = 0; x < tile; x++) {
      // Three courses, four mullion lights and a shadow at each side jamb.
      const jamb = Math.min(x, 127 - x)
      const seam = Math.min(y % 42, 42 - (y % 42))
      const strip = [89, 141, 195, 217][y % 4]
      const light = jamb < 6 ? 113 + jamb * 7 : seam < 2 ? 126 : x % 32 < 2 ? 156 : strip
      paint(0, x, y, light - 6, light + 4, light + 9)
      // Darker punched ventilation openings in the white belt.
      const vent = [23, 29, 40, 56, 65, 74, 58, 40][y % 8]
      // An untextured sample for the solid trim, outside the vent crop.
      if (x < 8 && y < 8) paint(1, x, y, 255, 255, 255)
      else paint(1, x, y, vent - 9, vent + 4, vent + 14)

      // Five swept blades, centre boss, wire guard and rolled rim.
      const dx = x - 63.5,
        dy = y - 63.5,
        r = Math.hypot(dx, dy)
      const phase = Math.atan2(dy, dx) * 5 + r * 0.015
      let tone = 45
      if (r > 61) tone = 177
      else if (r > 56) tone = r > 59 ? 134 : 222
      else if (r < 8) tone = r < 6 ? 177 : 102
      else if (r < 54 && Math.cos(phase) > Math.cos(24 / r)) tone = 202
      else if (r % 6 < 0.9 || Math.abs(Math.sin(phase)) < 0.035) tone = 93
      paint(2, x, y, tone, tone + 4, tone + 2)
      // Two tiers of cross bracing on each side of a cooling cell.
      const t = y % 64
      const rail = jamb < 4 || t < 4 || t > 60
      const brace = Math.min(Math.abs(x - 2 * t), Math.abs(127 - x - 2 * t)) < 3
      const steel = rail ? 162 : brace ? 135 : 42 + (x % 5) * 4
      paint(3, x, y, steel - 4, steel + 4, steel + 9)
    }
  }
  const map = new DataTexture(pixels, 2 * tile, 2 * tile)
  map.colorSpace = SRGBColorSpace
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return new MeshLambertMaterial({ map, vertexColors: true })
}

const material = finish()
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]
export function metalwork(root) {
  const positions = [],
    colors = [],
    tint = new Color(),
    uv = [],
    indices = []
  // Lay out a whole bay in the local wall frame. Reversing its width
  // faces the roof instead of the street, so the normal culler can
  // discard whichever side is behind the camera.
  function quad(frame, cell, x, y, z, w, h, flat = false, turns = 0, color = 0xffffff) {
    if (frame !== root) frame.updateMatrix()
    tint.setHex(color)
    const n = positions.length / 3
    for (const [i, [u, v]] of corners.entries()) {
      const p = new Vector3(x + (u * w) / 2, flat ? y : y + (v * h) / 2, flat ? z - (v * h) / 2 : z)
      if (frame !== root) p.applyMatrix4(frame.matrix)
      positions.push(p.x, p.y, p.z)
      colors.push(tint.r, tint.g, tint.b)
      const [a, b] = corners[(i + turns) % 4]
      const crop = cell === 1 ? 0.43 : 0.49
      if (cell === null) uv.push(0.515625, 0.015625)
      else uv.push(((cell % 2) + 0.5 + a * crop) / 2, ((cell >> 1) + 0.5 + b * crop) / 2)
    }
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const panel = (frame, color, x, y, z, w, h) => quad(frame, null, x, y, z, w, h, false, 0, color)
  const slab = (frame, color, x, y, z, w, d) => quad(frame, null, x, y, z, w, d, true, 0, color)
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const faces = mesh(root, geo, material, 0, 0, 0)
    faces.userData.staticPanels = true
    faces.receiveShadow = true
    return faces
  }
  return { quad, panel, slab, install }
}
