import { rect } from '../../plan-ring.js'

// Origin on the east face, centered on the covered approach. Local +X is
// outward, +Z toward SW 17th. Keep the slight rotation of the visitor walk.
export const origin = [368.75, 532.95]
export const yaw = Math.PI / 180
export function campusPoint([x, z]) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [origin[0] + c * x + s * z, origin[1] - s * x + c * z]
}

// The return wings flank two open spaces. The west roof extends over
// the play apron and the much narrower east canopy reaches the sidewalk.
export const north = [-20.05, -16.75, 0, -4.15]
export const south = [-21.35, 4.15, 0, 12.25]
export const center = [-16, -9.35, -4.9, 4.65]
export const west = -22.8
export const porch = [west, -9.15, center[0], 4.45]
export const posts = [-9.1, -4.6, -0.1, 4.4]
export const walls = [
  // Cut back the west ends at the sheltered walk.
  [north[0], north[1], center[0], porch[1]],
  [center[0], north[1], north[2], north[3]],
  [center[0], north[3], center[2], south[1]],
  [center[0], south[1], south[2], south[3]],
  [south[0], porch[3], center[0], south[3]],
]
export const CCLC = walls.map((bounds) => rect(...bounds).map(campusPoint))

// Look just across the lane from the southeast, leaving the parked car
// north of the line from the named walking stop through the red piers.
export const view = [385, 2.42, 536.25, origin[0], 2.6, 532.94]
