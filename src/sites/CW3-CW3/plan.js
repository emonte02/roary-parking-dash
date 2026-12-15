// The canopy leaves the outside stair and passes along the south wall
// of the workshop. Neither end terminates inside a building.
export const studioWalk = [
  [1042, 278],
  [1103.7, 277],
]
export const studioPostOffset = 1.56
export const studioPostWidth = 0.33
export const workshop = (rings) => rings[0].every(([x, z]) => x > 1079 && x < 1101 && z > 255 && z < 276)
