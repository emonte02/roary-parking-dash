// Local +v looks out of the welcome hall toward Lot 3. +u follows
// the lettering to the right. The west wing turns twice along the lake.
export const yaw = (38.78 * Math.PI) / 180
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const origin = [1423.55, 595.54]
export const campusPoint = ([u, v]) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
export function localPoint(x, z) {
  x -= origin[0]
  z -= origin[1]
  return [x * c - z * s, x * s + z * c]
}

// Keep the end canopies, the slot beneath the raised terrace and the
// entire north colonnade out of the footprint used by walking and the map.
export const hall = [
  [-22.95, 2.35],
  [-22.95, 47.3],
  [-22.38, 47.3],
  [-22.38, 45],
  [0.68, 45],
  [0.68, 47.3],
  [1.32, 47.3],
  [-0.08, 32],
  [-0.08, 2.35],
]
export const school = [
  [-51.05, -3.1],
  [-51.05, 4.5],
  [-58.15, 30.6],
  [-55.94, 62.95],
  [-48.55, 62.45],
  [-48.25, 66.95],
  [-44.2, 66.65],
  [-44.48, 62.45],
  [-42.35, 62.45],
  [-43.8, 41],
  [-40.3, 40.75],
  [-39.6, 31],
  [-33, 8.5],
  [-33, -3.1],
]
// Normalized height, leading edge and depth of the folded precast.
export const folds = [
  [0, 0.31, 0.27],
  [0.36, 0.045, 1],
  [0.64, 0.18, 0.68],
  [1, 0.31, 0.23],
]
export const east = { base: 0.35, height: 12.18, depth: 1.05 }
export const banks = [
  [6, 3],
  [7, 7],
].map(([i, count]) => {
  const a = hall[i],
    b = hall[i + 1]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { a, b, length, count, start: 0.52, end: length - 0.42 }
})

// Only the east panels extend into the walking volume. Project the lower
// triangles up to the 2.1 m clearance, including their diagonal crease.
function lowPanels({ a, b, length, count, start, end }) {
  const du = (b[0] - a[0]) / length,
    dv = (b[1] - a[1]) / length
  const [, x, d] = folds[0],
    [joint, x1, d1] = folds[1]
  const t = (2.1 - east.base) / (east.height * joint)
  const edge = x + 0.5,
    span = (end - start) / count
  const section = [
    [0, 0],
    [0, 0.22],
    [edge * (1 - t), d + (0.22 - d) * t],
    [edge + (x1 - x) * t, d + (d1 - d) * t],
    [edge, d],
    [edge - 0.08, 0],
  ]
  const point = (u, v) => [a[0] + du * u - dv * v, a[1] + dv * u + du * v]
  const outline = [a, point(start, 0)]
  for (let i = 0; i < count; i++)
    for (const [f, h] of section) outline.push(point(start + (i + f) * span, 0.13 + east.depth * h))
  outline.push(point(end, 0.13), point(end, 0))
  return outline
}
const hallFootprint = [...hall.slice(0, 6), ...banks.flatMap(lowPanels), hall[8]]
export const SASC = [hallFootprint, school].map((ring) => ring.map(campusPoint))

const [focusX, focusZ] = campusPoint([-11, 45])
export const view = [1461.4, 2.25, 663.6, focusX, 6.9, focusZ]

export const stair = {
  left: -35.6,
  rail: -28.38,
  right: -25.2,
  head: 44.75,
  toe: 65.8,
  tiers: 8,
  tread: 0.34,
  rise: 0.15,
}
export const deck = [
  [-35, 15.5],
  [-39.76, 33.4],
  [-39, 44.75],
  [-22.95, 44.75],
  [-22.95, 15.5],
]
export const posts = [
  [-37.74, 30.5],
  [-37.74, 35.55],
  [-24.6, 30.5],
  [-24.6, 35.55],
]
export const pitch = (stair.toe - stair.head) / stair.tiers
export const height = stair.tiers * 4 * stair.rise
export const ramp = { foot: -38.65, high: -44.2, end: -48.18, back: 66.96, front: 68.68, top: 0.45 }

// The raised terrace shares X/Z with the ground passage underneath.
// Roary can only enter it from the stair, preserving the floor on turns.
// The short side ramp serves the separate low south door.
export function sascFloor(x, z, previous, pad) {
  if (x < 1390 || x > 1450 || z < 617 || z > 686) return
  const [u, v] = localPoint(x, z)
  const margin = pad + 0.045
  const reachable = (y) => (Math.abs(y - previous) <= 0.28 ? y : null)
  const { foot, high, end, back, front, top } = ramp
  if (u > end - pad && u < foot + pad && v > back - pad && v < front + 1.08 + pad) {
    if (u > high) {
      if (v > front + pad) return
      if (v < back + margin || v > front - margin) return null
      return reachable(Math.max(0, (foot - u) / (foot - high)) * top)
    }
    if (u < end + margin || v < back + margin || (v > front && u > high - margin)) return null
    const n = Math.max(0, Math.ceil((front + 1.08 - v) / 0.36))
    return reachable(v <= front ? top : n * 0.15)
  }
  const { left, rail, right, head, toe, tread, rise } = stair
  if (previous > height - 0.28 && v < head) {
    const edge = v < 33.4 ? -33 - (v - 9) * 0.277 : -39.76 + (v - 33.4) * 0.071
    if (v < 15.5 + margin || u < edge + margin + 0.18 || u > -22.95 - margin - 0.19) return null
    if (posts.some(([a, b]) => Math.abs(a - u) < pad + 0.18 && Math.abs(b - v) < pad + 0.18)) return null
    if (v > head - margin && (u < rail + margin || u > right - margin)) return null
    return reachable(height)
  }
  if (v < head || v > toe + pad + 0.05 || u < left - pad || u > right + pad) return
  if (u < rail + margin || u > right - margin) return null
  if (v >= toe) return reachable(0)
  const tier = Math.floor((toe - v) / pitch)
  const step = Math.min(4, Math.floor((toe - v - tier * pitch) / tread) + 1)
  return reachable(Math.min(height, (4 * tier + step) * rise))
}
