// Campus metres. The west wing owns the court beyond the apron.
export const courtX = 921
export const west = 923.3
export const westDoors = [548, 571.4]
export const decks = [4.57, 8.84, 13.11, 17.38]
export const bridgeZ = 581.8

// Endpoints run from left to right as seen from each porch.
export const north = [
  [951.9, 550.3],
  [941.6, 542.65],
]
export const south = [
  [941.6, 574.75],
  [951.9, 566.95],
]
export const toe = 968.6
export const tip = 980.8
export function sides(x) {
  const t = (x - 951.9) / (tip - 951.9)
  return [550.3 - 6.05 * t, 566.95 + 4.5 * t]
}

const [n, s] = sides(toe)
export const walls = [[west, 540.4], [west, 586.75], [941.6, 586.75], ...south, [toe, s], [toe, n], ...north]
// The sloping belly rises out of a rock garden. Keep the low end and
// the stones solid, with a strip of open shade at the outer edge.
export const rocks = [
  [toe, n],
  [toe, s],
  [976, 570],
  [978.4, 566.1],
  [977, 546.3],
]
export const SIPA = [walls, rocks]
// Approach from the lawn with the island oak to the left of the doors.
export const view = [998, 4.5, 579, 955, 6.1, 569]

// Across the oval the normal chase arm can swing behind the canopy.
// Limit its horizontal reach, preserving the existing followDrive pitch
// and enough room for the outside fender during the tight portrait turn.
export function sipaDriveZoom(x, z, zoom, v) {
  const dx = Math.max(0, Math.abs(x - 959) - 13)
  const dz = Math.max(0, Math.abs(z - 582) - 9)
  if (dx >= 14 || dz >= 14) return zoom
  const t = Math.min(1, Math.hypot(dx, dz) / 14)
  const limit = 9.35 / (13 - 3.4 * v)
  return zoom - Math.max(0, zoom - limit) * (1 - t * t * (3 - 2 * t))
}
