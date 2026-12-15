import { LOD } from 'three'
import { west, bridgeZ } from './plan.js'
import { surfaces } from './surfaces.js'

export const ivory = 0xe9dfd3
export const roof = 23.16
const corner = (x) => 540.4 + (x - west) * 0.0875
// East wall tips out over the ground doors and returns at the parapet.
const east = (y) => (y < 9.4 ? 941.6 + (1.6 * y) / 9.4 : 943.2 - (0.8 * (y - 9.4)) / (roof - 9.4))
const panes = [0x25404c, 0x284959, 0x314c59, 0x263e50, 0x395865, 0x294953]

// Two banks around the opposing corners. At street distance each opening
// has a sill, head and two jambs cut back to the blue-green glazing. At
// distance keep the same glass pattern on the backing plane alone.
function bank(root, x, z) {
  const near = surfaces(),
    far = surfaces()
  const lod = new LOD()
  lod.position.set(x, 10, z)
  root.add(lod)
  function install() {
    for (const [s, distance] of [
      [near, 0],
      [far, 34],
    ]) {
      const mesh = s.build()
      mesh.position.set(-x, -10, -z)
      lod.addLevel(mesh, distance, 0.08)
    }
  }
  return { near, far, install }
}

// Horizontal u runs to the viewer's right. Taper only the end margins,
// leaving vertical lines through successive ranks of square openings.
function wall({ near, far }, point, width, count, first, omit = () => false) {
  const pitch = width / (count + 1)
  const back = 0.145
  function rect(u, v, a, b, d = 0) {
    return [point(u, a, d), point(v, a, d), point(v, b, d), point(u, b, d)]
  }
  for (let row = first; row < 10; row++) {
    const y = 3.12 + row * 1.925
    const bottom = row === first ? (first === 1 ? 4.4 : 0) : y - 0.9625
    const top = row === 9 ? roof : y + 0.9625
    far.quad(ivory, ...rect(0, width, bottom, top, back + 0.04))
    for (let i = 0; i < count; i++) {
      const u = (i + 1) * pitch
      const rim = rect(i ? u - pitch / 2 : 0, i + 1 === count ? width : u + pitch / 2, bottom, top)
      if (omit(u, y)) {
        near.quad(ivory, ...rim)
        continue
      }
      const size = 0.17 + row * 0.041
      const lip = rect(u - size, u + size, y - size, y + size)
      const glass = rect(u - size + 0.025, u + size - 0.025, y - size + 0.025, y + size - 0.025, back)
      const tint = panes[(i * 5 + row * 3 + i * row) % panes.length]
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4
        near.quad(ivory, rim[k], rim[j], lip[j], lip[k])
        near.quad(k === 0 ? 0xc7bdb0 : 0x908b83, lip[k], lip[j], glass[j], glass[k])
      }
      near.quad(tint, ...glass)
      far.quad(tint, ...glass)
    }
  }
}

export function elevations(root, { quad }) {
  const court = bank(root, west, 554),
    drive = bank(root, 943, 575)
  const width = 19.1
  wall(
    court,
    (u, y, d) => [west + d, y, 540.4 + u],
    46.35,
    28,
    1,
    (u, y) => Math.abs(540.4 + u - bridgeZ) < 1.35 && y < 20,
  )
  wall(
    court,
    (u, y, d) => {
      const x = u === 0 ? east(y) : west + width - u
      return [x, y, corner(x) + d]
    },
    width,
    11,
    0,
    (u, y) => u > 12 && y < 4.4,
  )
  wall(
    drive,
    (u, y, d) => [u === width ? east(y) : west + u, y, 586.75 - d],
    width,
    11,
    0,
    (u, y) => u < 5 && y < 4.4,
  )
  wall(
    drive,
    (u, y, d) => [east(y) - d, y, u === 44.65 ? corner(east(y)) : 586.75 - u],
    44.65,
    27,
    0,
    (u, y) => y < 11.58 && u > 12.3,
  )
  court.install()
  drive.install()
  quad(
    0xe1ded5,
    [west, roof, 540.4],
    [west, roof, 586.75],
    [942.4, roof, 586.75],
    [942.4, roof, corner(942.4)],
  )
}
