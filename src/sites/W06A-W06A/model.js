import { box } from '../../art.js'
import { panels } from './finish.js'
import { back, bench, cabinet, ends, posts, screen } from './plan.js'

const navy = 0x304361
const pad = 0x384d6a

export function thirdDugout(root, plant) {
  function solid([[x, z], , [u, v]], color, low, high) {
    box(root, color, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)
  }
  for (const end of ends) solid(end, navy, 0.04, 2.82)
  solid(back, navy, 0.04, 2.82)
  solid(bench, 0x51433a, 0.44, 0.54)
  solid(cabinet, 0xb7bbbe, 0.04, 2.02)

  // The pale cap projects beyond a dark, deeper field-side beam.
  box(root, navy, 274.325, 2.92, 381.5, 3.15, 0.22, 23)
  box(root, 0x263449, 275.54, 2.65, 381.35, 0.2, 0.34, 17.54)
  solid(screen, navy, 0.04, 0.27)
  solid(screen, pad, 1.1, 1.3)
  for (const z of posts) box(root, pad, 276, 1.55, z, 0.17, 2.6, 0.17)
  panels(root)
}
