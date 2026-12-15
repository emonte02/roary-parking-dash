// Centre of the north gable. The ridge runs just east of south, between
// the SAAC service passage and Lot 31. All offsets are in metres.
export const north = [348.84, 616.79]
export const yaw = 0.0254
export const half = 4.685
export const length = 67.7

export function at(u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [north[0] + c * u + s * v, north[1] + c * v - s * u]
}

// Each opening has its own width. Along the sides the station is
// measured from the north end. On the gable it is east of the ridge.
export const inset = 0.14
export const east = [
  [25.75, 1.94],
  [50.78, 2.02],
]
export const west = [
  [13.86, 1.02],
  [60.9, 1.02],
]
export const entry = [3.19, 2.02]

function reveals(doors, point) {
  return doors.flatMap(([center, width]) => {
    const a = center - width / 2,
      b = center + width / 2
    return [point(a, 0), point(a, inset), point(b, inset), point(b, 0)]
  })
}

// Only the closed building touches the map. Canopies clear the player,
// and each post is picked up by the game's mesh collision index.
export const W06 = [
  [
    at(-half, 0),
    ...reveals(west, (v, d) => at(-half + d, v)),
    at(-half, length),
    at(half, length),
    ...reveals(east, (v, d) => at(half - d, v)).reverse(),
    at(half, 0),
    ...reveals([entry], (u, d) => at(u, d)).reverse(),
  ],
]
