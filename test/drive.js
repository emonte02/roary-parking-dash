import { nearby } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'

// Sweep both mirrors, all four corners and the bumper centers in addition
// to the usual contact point. A center trace alone misses clipped curbs.
export function drive(x, z, y, angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  if (nearby(x, z, false, 2.25)) return null
  for (const a of [-carLength / 2, 0, carLength / 2])
    for (const b of [-carWidth / 2, 0, carWidth / 2])
      if (!onStreet(x + s * a + c * b, z + c * a - s * b)) return null
  return 0
}
