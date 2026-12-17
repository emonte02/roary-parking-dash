// SW 10th Street. The two terminals meet the existing PG6 door line
// and the free-standing lift west of the CASE forecourt.
export const span = {
  x: 1157,
  door: 192,
  half: 1.84,
  street: 216.9,
  soffit: 5.18,
  northPier: 209.04,
  southPier: 225.75,
  landing: 232.9,
  end: 236.45,
  height: 6.12,
}
export const stair = {
  west: 1159.02,
  middle: 1160.98,
  east: 1162.94,
  first: 235.4,
  turn: 239.88,
  end: 241.84,
  count: 17,
}
export const bridgePiers = [span.northPier, span.southPier].flatMap((z) =>
  [-1, 1].map((s) => [span.x + 1.34 * s, z]),
)

// The deck has a very shallow crown. The large wave in the street
// elevation belongs to the outside of the girder and the silver trim.
export const deckProfile = [
  [span.door, 6.06],
  [205, 6.06],
  [span.northPier, 6.07],
  [span.street, 6.15],
  [span.southPier, 6.24],
  [span.landing, span.height],
]
export function deckY(z) {
  for (let i = 1; i < deckProfile.length; i++) {
    const [end, top] = deckProfile[i]
    if (z > end) continue
    const [start, base] = deckProfile[i - 1]
    return base + ((top - base) * (z - start)) / (end - start)
  }
  return span.height
}

const halfRise = span.height / 2
export const tread = (stair.turn - stair.first) / (stair.count - 1)
export function bridgeFloor(x, z, previous = 0, pad = 0.4) {
  const u = Math.abs(x - span.x)
  if (x < span.x - span.half - pad || x > stair.east + pad || z < span.door || z > stair.end + pad) return
  const reach = (level) => (Math.abs(previous - level) < 0.28 ? level : null)
  // Interpolate through tread centres so the first-person view climbs smoothly.
  const onStairs = x >= stair.west - pad && z >= stair.first - tread / 2
  if (onStairs) {
    if (x < stair.west + pad || x > stair.east - pad || z > stair.end - pad) return null
    if (z >= stair.turn + pad) return reach(halfRise)
    if (Math.abs(x - stair.middle) < pad) return null
    const t = Math.min(1, (z - stair.first + tread / 2) / (stair.turn - stair.first + tread))
    return reach(x < stair.middle ? halfRise * t : span.height - halfRise * t)
  }
  // The public pavement continues under the entire deck and top landing.
  if (previous < 0.4) return
  if (z < span.door + pad || z > span.end - pad) return null
  if (u <= span.half - pad) return reach(deckY(z))
  if (x < span.x || x > stair.east - pad || (z > stair.first - pad && x < stair.middle + pad)) return null
  const radius = stair.east - stair.middle - pad
  if (z < span.landing + pad && Math.hypot(x - stair.middle, z - span.landing) > radius) return null
  return reach(span.height)
}

export function bridgeEye(x, z, y) {
  if (x < span.x - 3 || x > stair.east + 0.5 || z < span.door || z > stair.end + 0.6) return false
  return y > 0.28 || z > span.landing - 2
}

export function bridgeAim({ x, z }, south) {
  if (x < stair.west || x > stair.east || z < stair.first - 1.8 || z > stair.end) return 0
  const slope = Math.min(1, (z - stair.first + 1.8) / 1.8, (stair.end - z) / (stair.end - stair.turn))
  const direction = x < stair.middle ? south : -south
  return direction * slope * (direction > 0 ? 1.48 : 2.25)
}

// Bring both driving views under the steelwork. Hold until the trailing
// camera has crossed the span too, including on tall phone screens.
export function techDriveHeight(x, z, yaw, distance, height) {
  if (height <= 3.17 || Math.abs(x - span.x) > 60 || Math.abs(z - span.street) > 40) return height
  const a = x - span.x,
    b = a - distance * Math.sin(yaw)
  const gap = Math.max(Math.min(a, b), -Math.max(a, b))
  const t = Math.min(1, Math.max(0, (gap - 4) / 24, (Math.abs(z - span.street) - 9) / 8))
  const low = 3.17 + Math.min(1, (height - 3.17) / 4) * 0.88
  return low + (height - low) * t * t * (3 - 2 * t)
}
