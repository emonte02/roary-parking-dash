import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'

// Round wirework, tyre profiles and the long stripe share one small map.
// The grille stays open between wires, even with the sky behind it.
function artwork() {
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const u = (x % 128) - 63.5,
        v = y - 63.5
      const radius = Math.hypot(u, v)
      let rgb = 0xffffff
      if (y < 128 && x < 128) {
        const wire = x % 7 === 0 || y % 7 === 0
        const brace = Math.abs(u) < 1.4 || Math.abs(v) < 1.4 || Math.abs(Math.abs(u) - Math.abs(v)) < 1.7
        const vane = Math.abs(v + 0.43 * u) < 4.5 && radius < 53
        if (radius > 61 || (radius < 57 && !wire && !brace && !vane && radius > 8)) continue
        rgb = radius < 8 ? 0x9ca9a8 : radius > 59 || vane ? 0x222934 : 0x46525b
      } else if (y < 128) {
        if (radius > 60) continue
        rgb = radius > 36 ? 0x24272a : radius > 31 ? 0x555b61 : radius > 13 ? 0xb9bbaf : 0x51565a
      } else if (y < 192) {
        const h = y - 128
        rgb = h > 59 ? 0xfafaf6 : h > 54 ? 0x3e4e58 : h > 21 ? 0xffffff : h > 15 ? 0x43637a : 0xb6b6b1
      }
      // Ease the ground contact out to the tarmac colour. A hard cutout
      // at the tyre line flickers in motion on small phone displays.
      if (x < 100 && y >= 192) {
        const u = (x - 49.5) / 50,
          v = (y - 223.5) / 32
        const fade = Math.min(1, u ** 4 + v ** 4)
        const luminance = Math.round(43 + 45 * fade)
        rgb = luminance * 0x010101 + 0x010208
      }
      // Chain link repeats once per fence panel. Keep clear of the plain
      // white swatch at (128,224) and the trailer's soft contact patch.
      if (x >= 135 && y >= 193) {
        if (y < 196 || y > 252 || x < 138) rgb = 0x36494a
        else if ((x + y) % 4 === 0 || (x - y + 256) % 4 === 0) rgb = 0x415253
        else continue
      }
      const i = 4 * (y * 256 + x)
      pixels[i] = rgb >> 16
      pixels[i + 1] = rgb >> 8
      pixels[i + 2] = rgb
      pixels[i + 3] = 255
    }
  const map = new DataTexture(pixels, 256, 256)
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.needsUpdate = true
  return map
}

let shared
export function finish() {
  return (shared ??= new MeshLambertMaterial({
    map: artwork(),
    side: DoubleSide,
    vertexColors: true,
    alphaTest: 0.38,
  }))
}
