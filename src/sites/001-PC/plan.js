import { rect } from '../../plan-ring.js'

// Public ground solids only. Both the second-floor porch and the bridge to
// the south wing have a full-width passage underneath.
export const PC = [
  [
    [1144.35, 648.65],
    [1144.35, 676.6],
    [1150.6, 676.6],
    [1150.6, 679.65],
    [1216, 679.65],
    [1216, 676.6],
    [1222.45, 676.6],
    [1222.45, 648.65],
  ],
  rect(1161.1, 632.85, 1167.5, 643.25),
  rect(1199.3, 633.05, 1205.7, 643.45),
  rect(1160.1, 682.8, 1206.3, 691.5),
  rect(1148.5, 685, 1154.9, 695.2),
  rect(1211.5, 685.3, 1217.9, 695.7),
  // Elevator and the return behind the first three Gold arcade bays.
  // The ground glass follows the upper corner down to the gravel strip.
  [
    [1203.4, 691.5],
    [1203.4, 706.2],
    [1212.45, 706.2],
    [1212.45, 699.8],
    [1218.75, 699.8],
    [1218.75, 695.7],
    [1211.5, 695.7],
    [1211.5, 691.5],
  ],
]
export const casaColumns = Array.from({ length: 10 }, (_, i) => 1142.45 + i * 9.1)
export const view = [1184, 4, 730, 1183.4, 11, 691]
export const walkView = [1186, 3, 605, 1186, 11, 642]
export const levels = [0, 5.18, 9.45, 13.72, 17.98, 22.25]
export const parapet = 25.3
export const porch = {
  west: 1167.5,
  corner: 1181.2,
  toe: 626.2,
  tread: 0.3,
  count: 11,
  turn: 635.5,
  left: 1170,
  right: 1178.8,
  top: 641.08,
  upperCount: 18,
  back: 646.94,
  lowerRails: [1167.9, 1172.1, 1176.6, 1180.9],
  upperRails: [1170.2, 1174.4, 1178.6],
  returnRails: [630.05, 634.95],
  piers: casaColumns.slice(3, 7),
}

// The upper porch and grade share the same XZ positions. As at CASE,
// return undefined for the ordinary collision index, null for a barrier.
export function pcFloor(x, z, previous, pad) {
  const p = porch,
    height = levels[1]
  if (x < p.west - pad || x > 1199.3 + pad || z < p.toe - pad || z > p.back + pad) return
  const middle = (height * p.count) / (p.count + p.upperCount)
  const run = p.count * p.tread
  const onRail = (rails, u) => rails.some((a) => Math.abs(a - u) < pad + 0.04)
  if (z >= p.top && previous > height - 0.3) {
    if (
      x < p.west + pad ||
      x > 1199.3 - pad ||
      z > p.back - pad ||
      (z < p.top + pad && (x < p.left + pad || x > p.right - pad)) ||
      (z < 643.65 + pad && p.piers.some((a) => Math.abs(a - x) < pad + 0.42)) ||
      (z < p.top + pad && onRail(p.upperRails, x))
    )
      return null
    return height
  }
  if (z >= p.turn) {
    if (z >= p.top || x < p.left - pad || x > p.right + pad) return
    if (x < p.left + pad || x > p.right - pad || onRail(p.upperRails, x)) return null
    const y = middle + ((height - middle) * (z - p.turn)) / (p.top - p.turn)
    return Math.abs(y - previous) <= 0.28 ? y : null
  }
  // Include the shoulder overlap before the first riser. Otherwise the
  // standard box index blocks the short treads on the return.
  if (x > p.corner + run + pad) return
  if (
    x < p.west + pad ||
    (z < p.toe + run + pad && onRail(p.lowerRails, x)) ||
    (x > p.corner - pad && onRail(p.returnRails, z)) ||
    (z > p.turn - pad && (x < p.left + pad || x > p.right - pad || onRail(p.upperRails, x)))
  )
    return null
  // The lower steps wrap the outside corner of the intermediate landing.
  const y = middle * Math.max(0, Math.min(1, (z - p.toe) / run, (p.corner + run - x) / run))
  return Math.abs(y - previous) <= 0.28 ? y : null
}
