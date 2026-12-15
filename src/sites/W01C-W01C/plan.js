// Studio axes follow the long parapet. The lower metal roof extends over a
// fenced work yard, whose thin edges are indexed separately in the model.
export const yaw = 0.018
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const at = (x, z) => [390.38 + c * x + s * z, 967.94 - s * x + c * z]

export const studio = { width: 36.05, depth: 10.15, deck: 3.96, parapet: 4.32 }
export const tower = { east: 38.77, front: 9.23, back: 12.03, shoulder: 5.24, peak: 6.11 }
export const entry = { x: 37.65, width: 1.52, recess: 0.22 }
export const exit = { x: 16.15, width: 1, recess: 0.18 }
export const westDoors = [
  { z: 1.32, width: 0.98, recess: 0.15 },
  { z: 4.58, width: 1.92, recess: 0.18 },
]

const { width, depth } = studio
const { front, back, east } = tower
function notch({ x, width, recess }, z) {
  const l = x - width / 2,
    r = x + width / 2
  return [at(r, z), at(r, z + recess), at(l, z + recess), at(l, z)]
}

export const W01C = [
  [
    at(0, 0),
    ...westDoors.flatMap(({ z, width, recess }) => {
      const a = z - width / 2,
        b = z + width / 2
      return [at(0, a), at(recess, a), at(recess, b), at(0, b)]
    }),
    at(0, depth),
    at(width, depth),
    at(width, back),
    at(east, back),
    at(east, front),
    ...notch(entry, front),
    at(width, front),
    at(width, 0),
    ...notch(exit, 0),
  ],
]

// From the Lot 7 crossing both sides of the lantern and the door are visible.
export const view = [437.4, 2.22, 963.2, 427.9, 2.63, 976.7]
