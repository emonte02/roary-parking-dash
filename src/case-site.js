// Building 08, sheet 02. All dimensions in metres relative to its center.
export const caseX = 1172.65,
  caseZ = 280
export const bridge = {
  back: 28.47,
  front: 31.31,
  halfWidth: 10.74,
  height: 4.4,
  landing: 35.05,
  outside: 3.02,
  inside: 1.16,
  radius: 3.32,
  center: 34.4,
}

// On sheet 02 the piers straddle the two deck edges. The gap between
// them is a covered continuation of the walk to each wing door.
export const wingPortal = {
  inner: 7.65,
  outer: 9.19,
  pierDepth: 0.6,
  soffit: 7.48,
  doorFace: bridge.halfWidth - 0.18,
}

// The drive-by view looks south from the road. On foot the lake path
// gives the player a clear look at the artwork and the steps up to it.
export const lakeView = [caseX + 7, 2, caseZ + 53, caseX, 4.4, caseZ + 30]

// The deck and ground overlap. Stay on the level Roary came from and
// use continuous slopes over the treads, with a turn on the half-landing.
// Undefined hands ordinary ground collision back to the campus index.
export function caseFloor(x, z, previous, pad) {
  const u = Math.abs(x - caseX),
    v = z - caseZ,
    b = bridge
  if (u > b.halfWidth || v < b.back || v > b.center + b.radius + pad) return
  const upper = previous > b.height - 0.3
  if (v < b.front && upper) {
    const atPier = u > wingPortal.inner - pad && u < wingPortal.outer + pad
    const margin = pad + (atPier ? wingPortal.pierDepth / 2 : 0)
    if (u > wingPortal.doorFace - pad || v < b.back + margin || (u > b.inside - pad && v > b.front - margin))
      return null
    return b.height
  }
  if (u > b.outside + pad || v < b.front - pad) return
  if (v < b.front && (u < b.inside + pad || u > b.outside - pad)) return
  if (u > b.outside - pad) return null
  let y
  if (v >= b.landing + pad) {
    if (Math.hypot(u, v - b.center) > b.radius - pad) return null
    y = b.height / 2
  } else {
    if (Math.abs(u - b.inside) < pad) return null
    const f = Math.max(0, Math.min(1, (v - b.front) / (b.landing - b.front)))
    y = b.height * (u < b.inside ? 1 - f / 2 : f / 2)
  }
  return Math.abs(previous - y) <= 0.28 ? y : null
}
