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
  rect(1170.8, 283.7, 1175.6, 287.7),
]

export const view = [1173.5, 3.2, 230, 1172.5, 8, 269]
