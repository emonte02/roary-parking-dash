import { rect } from '../../plan-ring.js'

// The FIU end is just east of due south from the canal-bank support.
// Station zero is between the two pylon shoes, not in the median.
export const origin = [1280.25, 15.2]
export const yaw = 0.022
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const at = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]

export const southPier = 56.25,
  northPier = -25.8,
  shoe = 4.62,
  soffit = 5.65,
  deck = 8
export const southTower = [1276.7, 82.2],
  northTower = [1287.7, -10]
export const enclosure = [
  [1272, 64.7],
  [1289, 64.3],
  [1302, 75.8],
  [1304.8, 86],
  [1299.8, 95.6],
  [1272, 89.8],
]
export const bank = rect(1273, 11.9, 1287.5, 18.7)

// Return a cross section of the sweeping flight, west edge first at the top.
// The run fans towards SW 109th. Only the bottom bears on the approach.
export function stair(t, side = 0) {
  const r = 1 - t
  const a = Math.atan2(1.6 * r * r + 17 * r * t + 6.8 * t * t, 6.5 * r * r + 14 * r * t + 2.9 * t * t)
  const w = side * (3.38 + 0.36 * t)
  return [
    1281.5 + t * (4.8 + t * (20.7 - 8.6 * t)) + w * Math.cos(a),
    72 + t * (19.5 + t * (1.5 - 4.6 * t)) - w * Math.sin(a),
  ]
}
const contact = (u, v, x, z) => rect(u, v, x, z).map(([a, b]) => at(a, b))
export const bridgePlan = [
  ...[-shoe, shoe].map((x) => contact(x - 1.39, -1.98, x + 1.39, 1.98)),
  contact(-2.24, southPier - 1.25, 2.24, southPier + 1.25),
  rect(southTower[0] - 1.85, southTower[1] - 4.05, southTower[0] + 1.85, southTower[1] + 4.05),
  // Include the low end where the underside drops below walking height.
  [stair(0.67, -1), stair(0.84, -1), stair(1, -1), stair(1, 1), stair(0.84, 1), stair(0.67, 1)],
]

// Sweep the entire boom across the bridge, including the interval after
// the car exits but before the camera does. Preserve the chase eye and
// lower the elevated view before its near plane reaches the steelwork.
export function bridgeDriveHeight(x, z, angle, distance, height) {
  if (height <= 4.5 || z < -20 || z > 119 || Math.abs(x - origin[0]) > 68) return height
  const dx = x - origin[0],
    dz = z - origin[1]
  const u = dx * c - dz * s,
    v = dz * c + dx * s
  const cameraU = u - distance * Math.sin(angle - yaw)
  const cameraV = v - distance * Math.cos(angle - yaw)
  const lateral = Math.max(Math.min(u, cameraU), -Math.max(u, cameraU))
  const along = Math.max(-Math.max(v, cameraV), Math.min(v, cameraV) - southPier)
  const t = Math.min(1, Math.max(0, (lateral - 5.8) / 31, (along - 4) / 14))
  return 4.5 + (height - 4.5) * t * t * (3 - 2 * t)
}
