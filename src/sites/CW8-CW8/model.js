import { cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { arcEdge, band, deck, postOffset, postWidth } from './plan.js'

export function curvingWalk(root) {
  const white = 0xe9e8e2,
    trim = 0x9daeb2
  mass(root, deck, -0.032, 0.066, 0xddd6c6)
  mass(root, band(-2.18, 2.18), 3.82, 4.034, 0xc7cecd)
  for (const s of [-1, 1]) {
    const post = arcEdge(s * postOffset)
    mass(root, band(2.11 * s, 2.18 * s), 3.71, 4.16, white)
    mass(root, band(1.43 * s, 1.63 * s), 3.71, 3.84, trim)
    for (const j of [1, 7]) {
      const [x, z] = post[j]
      cyl(root, white, x, 1.92, z, postWidth / 2, 3.8)
    }
  }
  for (const side of [-1.29, -0.66, 0, 0.66, 1.29])
    mass(root, band(side - 0.047, side + 0.047), 4.017, 4.145, white)
}
