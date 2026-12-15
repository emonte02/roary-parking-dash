// The eastern of the two small gables north of the canopies. The ring
// follows the closed leaf, leaving the low sill and the eaves clear.
export const center = [267.85, 614.78]
export const yaw = 0.019
export const halfWidth = 1.43
export const halfDepth = 1.77
export const jamb = 0.56
export const recess = 0.055

const c = Math.cos(yaw),
  s = Math.sin(yaw)
const north = -halfDepth
export const W07B = [
  [
    [-halfWidth, north],
    [-halfWidth, halfDepth],
    [halfWidth, halfDepth],
    [halfWidth, north],
    [jamb, north],
    [jamb, north + recess],
    [-jamb, north + recess],
    [-jamb, north],
  ].map(([x, z]) => [center[0] + c * x + s * z, center[1] + c * z - s * x]),
]
