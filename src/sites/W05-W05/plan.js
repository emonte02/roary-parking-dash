// The short east–west ridge belongs to West 5. Leave the north return
// below West 6 and the gap to West 5A outside the collision ring.
export const center = [356.2, 688.92]
export const yaw = 0.004
export const end = 3.835
export const side = 2.42
export const jamb = 0.65
export const recess = 0.14

export function at(x, z) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [center[0] + c * x + s * z, center[1] - s * x + c * z]
}

// Only the closed leaf sets back at grade. The flanking sills and the
// short apron facing the lot do not enlarge the footprint.
export const W05 = [
  [
    at(-end, -side),
    at(-end, side),
    at(end, side),
    at(end, jamb),
    at(end - recess, jamb),
    at(end - recess, -jamb),
    at(end, -jamb),
    at(end, -side),
  ],
]
