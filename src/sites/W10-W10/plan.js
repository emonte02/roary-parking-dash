// Campus metres from the north gable. The ridge leans east toward the
// south sidewalk. Positive u faces the parked cars in Lot 29.
export const north = [165.4, 480.86]
export const yaw = 0.0327
export const half = 4.65
export const length = 68.2
export const inset = 0.18
const c = Math.cos(yaw),
  s = Math.sin(yaw)

export function at(u, v) {
  return [north[0] + u * c + v * s, north[1] + v * c - u * s]
}

// The second entrance is paired. The other five have single leaves.
export const entries = [
  [17, 1.04],
  [21.25, 1.96],
  [32.75, 1.04],
  [37, 1.04],
  [51.25, 1.04],
  [67, 1.04],
]

// Leave the covered walk open. The game indexes each physical post
// separately from this closed ground solid.
export const W10 = [
  [
    at(-half, 0),
    at(-half, length),
    at(half, length),
    ...entries.toReversed().flatMap(([v, width]) => {
      const a = v - width / 2,
        b = v + width / 2
      return [at(half, b), at(half - inset, b), at(half - inset, a), at(half, a)]
    }),
    at(half, 0),
  ],
]
// Start across the aisle so even the high end of the arrival animation
// sees under the outer lip of the awning.
export const view = [189.5, 1.68, 523.6, 171.1, 2.05, 517.7]
