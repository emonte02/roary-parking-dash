// Detached shed just south of the street. Its ridge leans slightly east
// towards the yard. The roof overhang is outside the walking solid.
export const center = [247.44, 577.93]
export const yaw = 0.032
export const side = 1.37
export const end = 1.86
export const jamb = 0.55
export const leaf = end - 0.075

const c = Math.cos(yaw),
  s = Math.sin(yaw)
function point(x, z) {
  return [center[0] + c * x + s * z, center[1] - s * x + c * z]
}

export const W07D = [
  [
    point(-side, -end),
    point(-side, end),
    point(-jamb, end),
    point(-jamb, leaf),
    point(jamb, leaf),
    point(jamb, end),
    point(side, end),
    point(side, -end),
  ],
]
