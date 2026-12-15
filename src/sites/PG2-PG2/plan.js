// Heights above the parking aisle. The driving layer and shared stall paint
// stay in the garage-access frame, including the two 12 m openings.
export const top = 12.5
export const coping = 13.8
export const stair = 15.75
export const lift = 17

// Looking in from the street, local +X runs to the right, +Z towards us.
// The main arcades stop at the stair towers. The lift shortens the south run.
export function faces(g) {
  return [
    { face: 'N', x: 0, z: -g.h / 2, angle: Math.PI, end: g.w / 2, left: -38, right: 38, bays: 7 },
    { face: 'E', x: g.w / 2, z: 0, angle: Math.PI / 2, end: g.h / 2, left: -30.5, right: 30.5, bays: 5 },
    { face: 'S', x: 0, z: g.h / 2, angle: 0, end: g.w / 2, left: -32, right: 38, bays: 6 },
    { face: 'W', x: -g.w / 2, z: 0, angle: -Math.PI / 2, end: g.h / 2, left: -30.5, right: 30.5, bays: 5 },
  ]
}
