// Local +Z looks out across the fork in the south walk. Keep the small
// campus skew on the whole building, including the door landings.
export const origin = [963, 644.85]
export const yaw = 0.021
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const point = (x, z) => [origin[0] + c * x + s * z, origin[1] - s * x + c * z]

export const view = [965.8, 2.04, 655, 963, 2.36, 645.9]
export const elbow = -9.45
export const service = [
  [-13.2, elbow],
  [-13.2, -17.55],
  [-12.4, -17.55],
  [-12.4, -20.05],
  [-13.2, -20.05],
  [-13.2, -30.8],
  [-12.6, -30.8],
  // The north wall follows the service drive under the skewed eave.
  // Keep the full face south of the last drivable half-metre cell.
  [-12.6, -34.27],
  [-2.3, -34.1],
  [-2.3, -33.75],
  [1.25, -33.75],
  [1.25, -20.75],
  [0.61, -20.75],
  [0.61, -14.4],
  [1.25, -14.4],
  [1.25, elbow],
]

// Each set of three sashes follows the shallow bow of the south wall.
export const bow = (x) => 0.52 - 0.006 * x * x
export const front = [-13.4, -9.8, -6.2, -2.6, 2.6, 6.2, 9.8, 13.4].map((x) => [x, bow(x)])
export const offices = [
  ...front.slice(0, 4),
  [-2.26, bow(2.6)],
  [-2.26, 0],
  [2.26, 0],
  [2.26, bow(2.6)],
  ...front.slice(4),
  [13.4, -4.02],
  [12.22, -4.02],
  [12.22, -5.45],
  [13.4, -5.45],
  [13.4, elbow],
  [-13.4, elbow],
  [-13.4, -8.9],
  [-12.56, -8.9],
  [-12.56, -4.28],
  [-13.4, -4.28],
]

// A raised oval pierces the roof. Only the two cheeks and the recessed
// threshold meet the walk. The lintel and fan above it stay out of DC.
export const centerZ = -1.71
export const oval = (a, offset = 0) => [(3 + offset) * Math.sin(a), (3.65 + offset) * Math.cos(a) + centerZ]
export const drum = Array.from({ length: 24 }, (_, i) => oval((i * Math.PI) / 12))
export const threshold = 0.65
export const entry = [...drum.slice(2, 8), ...drum.slice(17, 23), [-1.5, threshold], [1.5, threshold]]
export const DC = [service, offices, entry].map((ring) => ring.map(([x, z]) => point(x, z)))
