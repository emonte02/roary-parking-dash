import * as T from 'three'

// The front and reveals share one continuous cut of porous limestone.
// Sample in metres so neither the arch nor the jambs stretch the grain.
export function shellStone(geometry) {
  const size = 512
  const data = new Uint8Array(size * size * 4)
  let seed = 312
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const clouds = new Float32Array(32 * 32).map(() => noise() - 0.5)
  const at = (x, y) => clouds[(x & 31) + (y & 31) * 32]
  function grain(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y)
    const row = (k) => T.MathUtils.lerp(at(i, k), at(i + 1, k), x - i)
    return T.MathUtils.lerp(row(j), row(j + 1), y - j)
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const cloud = grain(x / 16, y / 16) + grain(x / 4, y / 4)
      const pore = noise() < 0.055 + 0.07 * cloud
      const seam = x % 128 === 0 || y % 64 === 0
      const light = 215 + 36 * cloud + 28 * (noise() - 0.5) - (pore ? 68 : 0) - (seam ? 45 : 0)
      const i = (y * size + x) * 4
      data[i] = Math.min(255, light + 6)
      data[i + 1] = Math.min(255, light)
      data[i + 2] = Math.min(255, light - 11)
      data[i + 3] = 255
    }
  const map = new T.DataTexture(data, size, size)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  const { position, normal, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const front = Math.abs(normal.getZ(i)) > 0.5
    uv.setXY(i, (front ? position.getX(i) : position.getZ(i)) / 4.14, position.getY(i) / 4.48)
  }
  return new T.MeshLambertMaterial({ map })
}
