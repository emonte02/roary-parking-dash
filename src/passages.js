import { dmWalk } from './sites/CW1-CW1/plan.js'
import { libraryWalk } from './sites/CW2-CW2/plan.js'
import { grahamWalk } from './sites/CW4-CW4/plan.js'
import { goldWalk } from './sites/CW7-CW7/plan.js'
import { ryderWalk } from './sites/CW8-CW8/plan.js'
import { studioWalk } from './sites/CW3-CW3/plan.js'
import { labWalk } from './sites/CW5-CW5/plan.js'

// Ends of the visible spans in campus metres. Covered walks are open at grade.
// A raised connector has no ground supports in the span, even over a drive.
export const walks = [
  // CW1, the arcade between DM and Primera Casa
  dmWalk,
  // CW2 to the library, CW3 from the studios and CW4 to Graham Center
  libraryWalk,
  studioWalk,
  grahamWalk,
  // Owa Ehan, the Gold Garage approach and the path beside MANGO
  labWalk,
  goldWalk,
  ryderWalk,
]
// The last stretch is the open gallery of AHC3. The roof line on the
// base map continues over the landing inside the building.
export const healthBridge = [
  [1366, 263],
  [1392.6, 289.6],
]
export const galleryDeck = 4.53
export const galleryOverlap = 5.4
// Third-floor link from the southeast chamfer at AHC2 to the
// turned wing of AHC1. The open roof aligns with the floor above.
export const medicineBridge = [
  [1450.35, 399.9],
  [1450.35, 422],
]
export const medicineDeck = 9.1
// Only the south end is an upper-floor connection. The north entrance
// has a much longer canopy over a walk at grade.
export const greenBridge = [
  [921.05, 581.8],
  [923.6, 581.8],
]
export const greenDecks = [4.57, 8.84, 13.11, 17.38]
export const greenWidth = 1.85
// Third-floor double-height lounge, across the brick drive at Parkview.
export const parkviewBridge = [
  [778.8, 833.1],
  [801.9, 833.1],
]
export const loungeDeck = 7.7
export const bridges = [
  // West and east ends of the AHC complex, and the link to Chemistry
  medicineBridge,
  healthBridge,
  [
    [1315, 264],
    [1315, 302],
  ],
  greenBridge,
  parkviewBridge,
]

// Intersect only the portion of the sight line that is high enough to hit
// a bridge. Work in its local axes so a diagonal span leaves the corners clear.
export const bridgeDeck = 5.45
export function deckHeight(span) {
  if (span === parkviewBridge) return loungeDeck
  if (span === greenBridge) return greenDecks[0]
  return span === medicineBridge ? medicineDeck : bridgeDeck
}
export function obscuresPlayer(span, camera, player) {
  const [[x, z], [X, Z]] = span
  const lounge = span === parkviewBridge
  const low = lounge ? loungeDeck - 0.61 : (span === healthBridge ? galleryDeck : deckHeight(span)) - 0.25
  const high = lounge
    ? 14.36
    : span === greenBridge
      ? greenDecks.at(-1) + 1.1
      : deckHeight(span) + (span === medicineBridge ? 5.4 : 4)
  if (camera.y < low || player.y > high) return false
  const dx = X - x,
    dz = Z - z
  const len = Math.hypot(dx, dz)
  const u = dx / len,
    v = dz / len
  let lo = (low - 1) / (camera.y - 1)
  let hi = Math.min(1, (high - 1) / (camera.y - 1))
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
  const reach = lounge ? 4.64 : span === greenBridge ? greenWidth / 2 + 0.35 : 3.5
  return (
    overlaps(px * u + pz * v, cx * u + cz * v, -1, len + 1) &&
    overlaps(pz * u - px * v, cz * u - cx * v, -reach, reach)
  )
}
