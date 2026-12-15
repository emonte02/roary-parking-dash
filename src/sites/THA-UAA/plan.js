// University Apartments community building. Local +u runs along the north
// wall toward the eastern court, +v into the site. Use the same frame for paint and collision.
export const yaw = 0.052
export const origin = [1570.19, 379.59]
export const view = [1574.65, 1.7, 373.25, 1575.95, 1.58, 381]

export function campusPoint(u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
}

// Walk under the thin entry canopy up to the glass. The southern rectangle
// in the survey is the apron beyond the doors, open at grade.
export const porch = { left: 3.3, right: 6.55, back: 2.95 }
export const outline = [
  [-0.05, -0.22],
  [-0.05, 2.82],
  [-3.32, 2.82],
  [-3.32, 12.48],
  [3.26, 12.48],
  [3.26, 17.3],
  [14.95, 17.3],
  [14.95, 6.42],
  [16.45, 6.42],
  [16.45, -0.22],
  [porch.right, -0.22],
  [porch.right, porch.back],
  [porch.left, porch.back],
  [porch.left, -0.22],
]
export const UAA = [outline.map(([u, v]) => campusPoint(u, v))]

// At the low metal canopy the elevated follow camera can see the ground
// under the lip but lose the player's head. Use eye level inside it only.
export function apartmentACamera(x, z) {
  const dx = x - origin[0],
    dz = z - origin[1]
  if (dx < 3 || dx > 7 || dz < -1 || dz > 3) return false
  const u = dx * Math.cos(yaw) - dz * Math.sin(yaw),
    v = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  return u > porch.left && u < porch.right && v > 0 && v < porch.back
}
