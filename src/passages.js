import { studioWalk } from './sites/CW3-CW3/plan.js'
import { labWalk } from './sites/CW5-CW5/plan.js'

// Ends of the visible spans in campus metres. Covered walks are open at grade.
// A raised connector has no ground supports in the span, even over a drive.
export const walks = [
  // CW1, the arcade between DM and Primera Casa
  [
    [1109, 639],
    [1109, 657],
    [1139, 657],
    [1139, 670],
    [1143, 670],
  ],
  // CW2 to the library, CW3 from the studios and CW4 to Graham Center
  [
    [1106, 558],
    [1136, 527],
    [1144, 527],
  ],
  studioWalk,
  [
    [1193, 533],
    [1213, 554],
  ],
  // Owa Ehan, the Gold Garage approach and the path beside MANGO
  labWalk,
  [
    [1208, 700],
    [1210, 703],
    [1307, 703],
  ],
  [
    [895, 464],
    [902, 464],
    [905, 459],
    [912, 459],
  ],
]
export const bridges = [
  // West and east ends of the AHC complex, and the link to Chemistry
  [
    [1444, 405],
    [1444, 422],
  ],
  [
    [1376, 263],
    [1399, 289],
  ],
  [
    [1315, 264],
    [1315, 302],
  ],
  [
    [914, 582],
    [924, 582],
  ], // SIPA II
  [
    [778, 830],
    [803, 830],
  ], // Parkview, over the drive
]

// Intersect only the portion of the sight line that is high enough to hit
// a bridge. Work in its local axes so a diagonal span leaves the corners clear.
export const bridgeDeck = 5.45
export function obscuresPlayer([[x, z], [X, Z]], camera, player) {
  if (camera.y < bridgeDeck - 0.25) return false
  const dx = X - x,
    dz = Z - z
  const len = Math.hypot(dx, dz)
  const u = dx / len,
    v = dz / len
  let lo = (bridgeDeck - 0.25 - 1) / (camera.y - 1)
  let hi = Math.min(1, (bridgeDeck + 4 - 1) / (camera.y - 1))
  const px = player.x - x,
    pz = player.z - z
  const cx = camera.x - player.x,
    cz = camera.z - player.z
  function overlaps(pos, delta, min, max) {
    if (Math.abs(delta) < 1e-6) return pos >= min && pos <= max
    const a = (min - pos) / delta,
      b = (max - pos) / delta
    lo = Math.max(lo, Math.min(a, b))
    hi = Math.min(hi, Math.max(a, b))
    return lo <= hi
  }
  return (
    overlaps(px * u + pz * v, cx * u + cz * v, -1, len + 1) &&
    overlaps(pz * u - px * v, cz * u - cx * v, -3.5, 3.5)
  )
}
