// Southwest corner pier. Local +X follows the long beam towards the
// field, and +Z points out into Lot 29.
export const origin = [176.68, 484.47]
export const yaw = 0.0416
export const pitch = 3.67
export const setback = 0.17
export const recess = 0.16
export const length = 10 * pitch
export const depth = 4 * pitch

export function at(u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [origin[0] + c * u + s * v, origin[1] + c * v - s * u]
}

// Stations increase to the right when facing each elevation. The end
// entrance and the row of low cabinets both face the field.
export const sides = [
  {
    corner: [0, 0],
    bays: 10,
    doors: [
      [1.04, 1.04, 'covered'],
      [8.68, 1.96, 'pair'],
      [11.96, 1.5, 'main'],
    ],
    windows: [2.46, 23.05, 30.36],
  },
  { corner: [length, 0], bays: 4, doors: [[13.85, 1.02, 'end']], windows: [] },
  { corner: [length, -depth], bays: 10, doors: [], windows: [4.32, 11.66] },
  { corner: [0, -depth], bays: 4, doors: [], windows: [0.82, 4.49, 8.16, 11.83] },
]

// Only the closed leaves and walls belong to the ground polygon. The
// walking index picks up each protruding pier and cabinet as a box.
export const W10A = [
  sides.flatMap(({ corner: [u, v], doors }, i) => {
    const angle = (i * Math.PI) / 2
    function wall(x, d = 0) {
      const z = -setback - d
      return at(u + x * Math.cos(angle) + z * Math.sin(angle), v + z * Math.cos(angle) - x * Math.sin(angle))
    }
    return [
      wall(setback),
      ...doors.flatMap(([x, width]) => {
        const a = x - width / 2,
          b = x + width / 2
        return [wall(a), wall(a, recess), wall(b, recess), wall(b)]
      }),
    ]
  }),
]

export const view = [185.7, 3.35, 502, 186.8, 1.82, 484]
