// Metres from the centre of the detached trailer. The ridge runs slightly
// north of east. Both doors face the walk on the south side of the yard.
export const center = [341.27, 510.98]
export const yaw = 0.0195
export const halfLength = 9.02,
  halfDepth = 3.48
export const doors = [-5.04, 5.55]
export const cabinets = [-1.32, 1.32]
export const inset = 0.09,
  doorWidth = 0.96
export const stair = { half: 0.8, landing: 1.71, tread: 0.34, rise: 0.155, count: 4 }
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const ground = (u, v) => [center[0] + c * u + s * v, center[1] - s * u + c * v]

// Keep the leaves solid at the back of the reveals. Both west cabinets
// are attached to the skirt and form part of the same outline.
const south = halfDepth
export const M05 = [
  [
    [-halfLength, -south],
    ...cabinets.flatMap((z) => [
      [-halfLength, z - 0.56],
      [-halfLength - 0.56, z - 0.56],
      [-halfLength - 0.56, z + 0.56],
      [-halfLength, z + 0.56],
    ]),
    [-halfLength, south],
    ...doors.flatMap((x) => {
      const l = x - doorWidth / 2,
        r = x + doorWidth / 2
      return [
        [l, south],
        [l, south - inset],
        [r, south - inset],
        [r, south],
      ]
    }),
    [halfLength, south],
    [halfLength, -south],
  ].map(([x, z]) => ground(x, z)),
]

// Sample only the strip between the rails. Outside it the ordinary
// walking index handles the posts, building, adjacent yard and trees.
export function annexFloor(x, z, previous = 0, pad = 0.4) {
  if (x < 335 || x > 348 || z < 514 || z > 518) return
  const dx = x - center[0],
    dz = z - center[1]
  const u = dx * c - dz * s,
    out = dz * c + dx * s - south
  const { half, landing, tread, rise, count } = stair
  if (out < 0 || out >= landing + (count - 1) * tread) return
  for (const door of doors) {
    const side = Math.abs(u - door)
    if (side > half + 0.03 + pad) continue
    if (side > half - 0.03 - pad) return null
    if (out < pad - inset || (side > doorWidth / 2 - pad && out < pad)) return null
    const step = Math.max(0, 1 + Math.floor((out - landing) / tread))
    const height = rise * (count - step)
    return Math.abs(height - previous) <= 0.28 ? height : null
  }
}
