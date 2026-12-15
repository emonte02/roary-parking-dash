// The club sits between the two banks of courts. Local offsets run from
// left to right as seen from outside each wall. Only the east pair is wide.
export const reveal = 0.13
export const walls = [
  { x: 386.25, z: 464.6, yaw: 0, span: 12.6, doors: [-5.5, -0.75], lights: [-3.9, -2.4, 0.8, 5.3] },
  {
    x: 392.55,
    z: 453.6,
    yaw: Math.PI / 2,
    span: 22,
    doors: [-9.05, -6.25, -3.6, 6.25],
    pair: -3.6,
    lights: [8, 9.6],
  },
  { x: 386.25, z: 442.6, yaw: Math.PI, span: 12.6, doors: [-2.05, -0.8], lights: [4.6] },
  {
    x: 379.95,
    z: 453.6,
    yaw: -Math.PI / 2,
    span: 22,
    doors: [-8.25, -6.25, 4.95],
    lights: [-9.8, 6.4, 7.9, 9.4],
  },
]

export const halfDoor = (wall, u) => (u === wall.pair ? 0.96 : 0.5)

// Stop at the closed leaves. Neither the wraparound shade nor the terraces
// occupy the ground plan. The next wall supplies the corner at each end.
export const WSTC = [
  walls.flatMap((wall) => {
    const { x, z, yaw, doors, span } = wall
    const c = Math.round(Math.cos(yaw)),
      s = Math.round(Math.sin(yaw))
    const at = (u, depth = 0) => [x + c * u - s * depth, z - s * u - c * depth]
    return [
      at(-span / 2),
      ...doors.flatMap((u) => {
        const r = halfDoor(wall, u)
        return [at(u - r), at(u - r, reveal), at(u + r, reveal), at(u + r)]
      }),
    ]
  }),
]

// Leave enough distance for the rising reveal to see under the north fascia.
export const view = [394.4, 1.62, 436.55, 388.15, 1.19, 442.7]
