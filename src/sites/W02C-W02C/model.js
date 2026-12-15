import { box, group } from '../../art.js'
import { depth, length, units, yaw } from './plan.js'

// The older west top is a warmer, more weathered grey in both aerials.
// Keep the variation in the finish, with no openings or equipment.
const enamel = [
  { wall: 0xd4d5ca, top: 0xbabdb5, rim: 0xe4e3d7, edge: 0xa5a598, paint: 0xc9a358 },
  { wall: 0xe5e7e3, top: 0xc7cac7, rim: 0xeeeeea, edge: 0xbec0b8, paint: 0xe0b24c },
]

export function westTwoC(root) {
  for (const [i, { x, z, height }] of units.entries()) {
    const unit = group(root, x, 0, z)
    unit.rotation.y = yaw
    const { wall, top, rim, edge, paint } = enamel[i]
    const band = (color, bottom, upper, w, d) =>
      box(unit, color, 0, (bottom + upper) / 2, 0, w, upper - bottom, d)

    // Low concrete margin, recessed foot and a darker splash line.
    band(0xaaa99e, -0.055, 0.075, 11, 2.92)
    band(0x595d5b, 0.075, 0.18, length - 0.1, depth - 0.1)
    band(0x939891, 0.18, 0.31, length, depth)

    // The pale end folds stand very slightly proud of the long faces.
    // Interpret the small ochre marks along the drive as worn paint.
    const fold = 0.18
    const shoulder = height - 0.14
    band(wall, 0.31, shoulder, length - 2 * fold, depth)
    for (const sign of [-1, 1]) {
      const end = (sign * (length - fold)) / 2
      box(unit, rim, end, (0.31 + shoulder) / 2, 0, fold, shoulder - 0.31, depth + 0.04)
      box(unit, paint, end, 0.74, -depth / 2 - 0.026, 0.16, 0.86, 0.012)
    }

    // A narrow reveal separates the lip from the sides. The dull band on
    // the older cap is wider at the back, leaving the outer rim in light.
    band(0x737b79, shoulder, height - 0.08, length - 0.04, depth - 0.04)
    band(rim, height - 0.08, height - 0.02, length, depth + 0.04)
    band(top, height - 0.02, height, length - 0.16, depth - 0.16)
    box(unit, edge, 0, height, i ? 0.98 : 0.89, length - 0.24, 0.016, i ? 0.2 : 0.38)
  }
}
