import { rect } from '../../plan-ring.js'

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

// Below the arches the walk continues past the line of the upper doors.
// Each ground-floor pair sits in a short pocket in the return wall.
export const portico = { wall: 16.85, recess: 17.58, back: 28.5, front: 31.2 }

// Only the longer east lab has this projection into the PG6 forecourt.
export const labBay = { face: 12.1, wall: 13.65, north: -26.9, south: -21.8, cheek: 0.6 }
export const bayOutline = [
  [labBay.wall, labBay.north],
  [labBay.face, labBay.north],
  [labBay.face, labBay.south],
  [labBay.wall, labBay.south],
]

// The drive-by view looks south from the road. On foot the lake path
// gives the player a clear look at the artwork and the steps up to it.
export const lakeView = [caseX + 7, 2, caseZ + 53, caseX, 4.4, caseZ + 30]

// North entrance, looking south. Two low flights reach the palm court.
// Turn around on the court to face the fan steps and the long flight.
export const northStair = {
  start: 7.26,
  court: 8.94,
  end: 25.46,
  exit: 27.14,
  inner: 3.4,
  outer: 7.5,
  middle: 5.45,
  bed: 5.42,
  bedStart: 12.45,
  rear: 5.04,
  rearRail: 1.5,
  center: 6.5,
  radius: 4.55,
  fanRail: 1.22,
  foot: 7.39,
  top: 3.75,
  half: 1.64,
  back: 0.53,
  tread: 0.28,
  rise: bridge.height / 24,
}
export const courtPalms = [
  [2.67, 16.3],
  [2.84, 22.4],
]
const clamp = (t) => Math.max(0, Math.min(1, t))

// Interpolate across the nosings, including half a tread before the
// first and after the last. A level check keeps the underpass separate.
function northFloor(u, v, previous, pad) {
  const n = northStair
  const { rise, tread } = n
  const courtHeight = 7 * rise
  if (v < n.back - pad || v > n.exit + pad || u > bridge.halfWidth) return
  const reachable = (y) => (Math.abs(y - previous) <= 0.28 ? y : null)
  if (previous > courtHeight && v <= n.foot + tread / 2) {
    if (v <= n.top - pad) {
      if (v < n.back + pad || u > 10.42 - pad) return null
      return reachable(bridge.height)
    }
    if (u > n.half - pad) return null
    return reachable(rise * (10 + 14 * clamp((n.foot + tread / 2 - v) / (14 * tread))))
  }
  if (v < n.start - pad) return
  // Side handrails extend beyond the bottom step and return into the court.
  if (v < n.court + 0.72 && u > n.inner - pad) {
    if (u > n.outer + pad) return
    if (u < n.inner + 0.08 + pad || u > n.outer - 0.1 - pad || Math.abs(u - n.middle) < pad) return null
    return reachable(7 * rise * clamp((v - n.start + tread / 2) / (7 * tread)))
  }
  if (v < n.foot + pad && previous <= courtHeight) return
  if (v < n.end) {
    if (u > n.outer + pad) return
    if (u > n.outer - pad || (v > n.bedStart - pad && u > n.bed - pad)) return null
    if (v < 9.25 + pad && u > 2.84 - pad) return null
    if (v < n.foot + pad && u > n.half - pad) return null
    if (Math.abs(u - n.fanRail) < pad && v > 9.76 - pad && v < 11.32 + pad) return null
    if (v < 11.3) {
      const radial = Math.hypot(u, v - n.center)
      return reachable(rise * (7 + 3 * clamp((n.radius + tread / 2 - radial) / (3 * tread))))
    }
    for (const [x, z] of courtPalms) if (Math.hypot(u - x, v - z) < pad + 0.2) return null
    if (v < n.end - 0.72) return reachable(courtHeight)
  }
  if (u > n.rear + pad) return previous > 0.28 ? null : undefined
  if (u > n.rear - 0.08 - pad || Math.abs(u - n.rearRail) < pad) return null
  return reachable(7 * rise * clamp((n.exit + tread / 2 - v) / (7 * tread)))
}

export function caseStairEye(x, z, y) {
  const u = Math.abs(x - caseX),
    v = z - caseZ
  return (y > 1.55 && u < bridge.halfWidth && v < 12 && v > 0) || (u < 8 && v > 3.2 && v < 11.9)
}

// Look along the run in the close camera. Back off the pitch at
// each landing and when turning to look across the gallery.
export function caseStairAim({ x, y, z }, south) {
  const u = Math.abs(x - caseX),
    v = z - caseZ
  if (v < 0 || v > 12 || u > northStair.outer) return 0
  const upper = u < 2.84 && y >= northStair.rise * 7
  if (!upper && u < northStair.inner) return 0
  const direction = upper ? -south : south
  const weight = upper
    ? clamp((v - 1.25) / 2.5) * clamp((11.6 - v) / 4)
    : clamp((v - 4.8) / 2.4) * clamp((11.1 - v) / 2.2)
  return weight * direction * (direction < 0 ? 2.02 : 1.16)
}

// The deck and ground overlap. Stay on the level Roary came from and
// use continuous slopes over the treads, with a turn on the half-landing.
// Undefined hands ordinary ground collision back to the campus index.
export function caseFloor(x, z, previous, pad) {
  const u = Math.abs(x - caseX),
    v = z - caseZ,
    b = bridge
  if (v < b.back) return northFloor(u, v, previous, pad)
  if (u > b.halfWidth || v > b.center + b.radius + pad) return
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

// The center of the H is largely suspended above the palm court.
export const CASE = [
  [
    [1144.1, 249.9],
    [1144.1, 262.4],
    [1133.1, 262.4],
    [1133.1, 272.5],
    [1131.8, 273.5],
    [1131.8, 276.1],
    [1134.5, 276.1],
    [1134.5, 285.5],
    [1130, 285.5],
    [1130, 289.9],
    [1134.5, 289.9],
    [1134.5, 320.56],
    [1155.8, 320.56],
    [caseX - portico.wall, caseZ + portico.front],
    [caseX - portico.recess, caseZ + portico.front],
    [caseX - portico.recess, caseZ + portico.back],
    [1162, 308.5],
    [1162, 260.8],
    [1159, 260.8],
    [1159, 249.9],
  ],
  [
    [1186.3, 247.2],
    ...bayOutline.map(([x, z]) => [caseX + x, caseZ + z]),
    [1186.3, 263.8],
    [1183.3, 263.8],
    [1183.3, 281.1],
    [1186.3, 281.1],
    [1186.3, 308.5],
    [caseX + portico.recess, caseZ + portico.back],
    [caseX + portico.recess, caseZ + portico.front],
    [caseX + portico.wall, caseZ + portico.front],
    [1189.5, 320.56],
    [1210.86, 320.56],
    [1210.86, 289.9],
    [1215.2, 289.9],
    [1215.2, 285.5],
    [1210.86, 285.5],
    [1210.86, 276],
    [1213.7, 276],
    [1213.7, 273.4],
    [1210.86, 271.9],
    [1210.86, 259.4],
    [1201.7, 259.4],
    [1201.7, 247.2],
  ],
  rect(1167.9, 272, 1173.3, 274.9),
  rect(caseX - 3.4, caseZ + 6.45, caseX + 3.4, caseZ + 9.0),
]

export const view = [1173.5, 3.2, 230, 1172.5, 8, 269]
