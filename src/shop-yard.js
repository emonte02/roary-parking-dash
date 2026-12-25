import { cscPoint } from './csc-site.js'
import { carLength, carWidth } from './vehicle.js'

// From the back wall of CSCS around Lot 27, past the fleet canopy and
// back to the east loading bays. The building closes the south side.
const height = 2.44
const perimeter = [
  cscPoint(-32, -48.9),
  [269.6, 709],
  [263, 702],
  [247, 702],
  [247, 699],
  [247, 686.5],
  [247.5, 675],
  [253, 675],
  [286, 675.9],
  [286, 689.7],
  [323.15, 689.7],
  [323.05, 674.7],
  [329.8, 674.7],
  [330.2, 695.9],
  [341, 695.9],
  [350.4, 695.9],
  [350.4, 692.3],
  [377.9, 692.3],
  [377.9, 701.5],
  [379.5, 736],
  cscPoint(75.6, -45.55),
]
export const yardPanels = perimeter.slice(1).map((end, i) => [...perimeter[i], ...end, height])
export const yardGates = [yardPanels[4], yardPanels[13], yardPanels[17]]

export function inShopYard(x, z) {
  if (x < 247 || x > 380 || z < 674 || z > 745) return false
  let inside = false
  let [a, b] = perimeter.at(-1)
  for (const [c, d] of perimeter) {
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) inside = !inside
    a = c
    b = d
  }
  return inside
}

// Parking mode drives on the pavement mask. Test the segment against
// the car's two axes and the panel normal, including the bumper on turns.
export function hitsShopFence(x, z, angle) {
  if (x < 244 || x > 383 || z < 671 || z > 748) return false
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const w = carWidth / 2,
    l = carLength / 2
  return yardPanels.some(([a, b, u, v]) => {
    const X = (a + u) / 2 - x,
      Z = (b + v) / 2 - z
    const dx = (u - a) / 2,
      dz = (v - b) / 2
    const side = dx * c - dz * s,
      along = dx * s + dz * c
    return (
      Math.abs(X * c - Z * s) <= w + Math.abs(side) &&
      Math.abs(X * s + Z * c) <= l + Math.abs(along) &&
      Math.abs(X * dz - Z * dx) <= w * Math.abs(along) + l * Math.abs(side)
    )
  })
}
