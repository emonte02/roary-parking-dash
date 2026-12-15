import { box, group } from '../../art.js'
import { cscPoint, site } from '../../csc-site.js'

const sheet = 0xc8dde5
const trim = 0xe1eaeb
const steel = 0x88999b
const web = 0x56696e

// Both ridges run north–south. The short parallel roof shares the west
// eave of the long run, with a steeper pitch and a slightly offset peak.
function cover(p, left, ridge, right, north, south, stations, branch = false) {
  const z = (north + south) / 2
  const length = south - north
  box(p, 0xc6c2b6, (left + right) / 2, 0, z, right - left, 0.14, length)
  box(p, trim, ridge, 3.61, z, 0.16, 0.065, length)
  for (const edge of [left, right]) {
    const run = edge - ridge
    const x = ridge + run / 2
    const width = Math.hypot(run, 0.72)
    const pitch = -Math.atan(0.72 / run)
    const inward = -Math.sign(run)
    const shared = branch && edge === right
    const post = edge + 0.21 * inward
    box(p, sheet, x, 3.22, z, width, 0.08, length).rotation.z = pitch
    box(p, web, x, 3.125, z, 0.065, 0.12, length)
    if (!shared) {
      box(p, trim, edge, 2.82, z, 0.095, 0.16, length)
      box(p, web, post, 2.735, z, 0.15, 0.17, length)
    }
    for (const v of stations) {
      box(p, steel, x, 3.095, v, width, 0.17, 0.105).rotation.z = pitch
      if (shared) {
        // Seat the narrower roof on the same two west posts.
        box(p, web, edge + 0.09, 2.745, v, 0.32, 0.145, 0.115)
        continue
      }
      box(p, steel, post, 1.4, v, 0.13, 2.8, 0.13)
      box(p, 0xa19e93, post, 0.16, v, 0.27, 0.32, 0.27)
      // Short knees leave the center and the space between frames open.
      box(p, steel, post + inward * 0.29, 2.62, v, 0.9, 0.075, 0.082).rotation.z = inward * 0.86
    }
  }
}

export function supportCanopy(root, plant, rings, mainFaces) {
  // Unlike the Shops, this builder receives the campus root.
  const [x, z] = cscPoint(0, 0)
  const p = group(root, x, 0, z)
  p.rotation.y = site.angle
  const stations = Array.from({ length: 10 }, (_, i) => -115.6 + (53.9 * i) / 9)
  cover(p, 22.45, 25.4, 28.35, -116, -61.5, stations)
  cover(p, 18.75, 20.72, 22.45, -103.8, -97.3, stations.slice(2, 4), true)
}
