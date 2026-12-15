import { rect } from '../../plan-ring.js'

// Local axes follow the court. The lake is south and the parking elbow NE.
export const origin = [1602.3, 442.6]
export const yaw = 0.031
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const point = (x, z) => [origin[0] + c * x + s * z, origin[1] - s * x + c * z]
export const local = (x, z) => [
  (x - origin[0]) * c - (z - origin[1]) * s,
  (x - origin[0]) * s + (z - origin[1]) * c,
]
export const view = [1636.25, 1.85, 448.6, 1627.83, 2.28, 452.6]

export const roof = 5.68
export const lowWing = [22.2, 6.4, 25.3, 10.8]
// Leave the covered thresholds out of the ground solids. Each landing is
// recessed into one of the four arms, with a route past either stair rail.
export const wings = [
  [7.15, 0, 20.4, 5],
  [20.4, 1, 25.3, 5],
  [7.15, 5, 15.5, 13.55],
  [20.8, 5, 25.3, 6.4],
  [0, 8.75, 5.35, 25.15],
  [5.35, 8.75, 7.15, 13.55],
  [5.35, 13.55, 6.75, 14.75],
  [5.35, 20.05, 6.75, 20.8],
  [5.35, 20.8, 13.45, 29.1],
  [8.55, 29.1, 14.95, 36.15],
  [14.95, 30.5, 20.25, 36.15],
  [20.25, 29.1, 20.65, 36.15],
  [20.65, 22.25, 24.8, 36.15],
  [24.8, 22.25, 29, 31],
  [24, 17.2, 28.55, 22.25],
  [28.55, 18.6, 33.85, 22.25],
  [29, 22.25, 33.85, 23.75],
  [33.85, 9.8, 42.5, 23.75],
]
// D is one connected solid around an open court. The rendering boxes
// abut without overlap. Only corners shared an odd number of times
// turn the perimeter. At each turn follow the next aligned edge.
function perimeter() {
  const corners = new Map()
  for (const bounds of [...wings, lowWing]) {
    for (const p of rect(...bounds)) {
      if (!corners.delete(p.join())) corners.set(p.join(), p)
    }
  }
  const links = new Map([...corners.values()].map((p) => [p, []]))
  for (const axis of [0, 1]) {
    const other = 1 - axis
    const sorted = [...corners.values()].sort((a, b) => a[axis] - b[axis] || a[other] - b[other])
    for (let i = 0; i < sorted.length; i += 2) {
      const a = sorted[i],
        b = sorted[i + 1]
      links.get(a).push(b)
      links.get(b).push(a)
    }
  }
  let corner = corners.values().next().value
  const ring = []
  for (let i = 0; i < links.size; i++) {
    ring.push(point(...corner))
    corner = links.get(corner)[i % 2]
  }
  return ring
}
export const UAD = [perimeter()]

export const stair = { top: 2.82, run: 3.4, steps: 15, half: 0.66, depth: 1.4, span: 2.65 }
export const porches = [
  [18.15, 6.4, 0],
  [6.75, 17.4, Math.PI / 2],
  [17.6, 29.1, Math.PI],
  [31.2, 17.2, Math.PI],
].map(([x, z, angle]) => ({ x, z, angle, dx: Math.sin(angle), dz: Math.cos(angle) }))

// Positive distance faces the court. Keep the ground path under each
// landing distinct from the top floor and reject side entry through a rail.
export function apartmentDFloor(x, z, previous, pad) {
  if (x < 1605 || x > 1639 || z < 445 || z > 475) return
  const [X, Z] = local(x, z)
  const { top, run, depth, half, span } = stair
  for (const p of porches) {
    const d = (X - p.x) * p.dx + (Z - p.z) * p.dz
    const side = Math.abs((X - p.x) * p.dz - (Z - p.z) * p.dx)
    if (d < -depth || d > run + pad || side > span) continue
    if (d < 0 && previous > top - 0.28) {
      if (d < -depth + pad + 0.14 || side > span - pad) return null
      if (side > half - pad - 0.04 && d > -pad - 0.04) return null
      return top
    }
    if (side > half + pad + 0.04 || d < 0) continue
    if (d < 0.24 && previous < 0.28) return 0
    if (side > half - pad - 0.04) return d > run && previous < 0.28 ? 0 : null
    const h = top * Math.max(0, 1 - d / run)
    return Math.abs(h - previous) <= 0.28 ? h : null
  }
}
