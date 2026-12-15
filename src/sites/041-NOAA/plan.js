// Local metres from the northwest corner of the west wing. The long
// elevation runs 1.49 degrees east of south.
export const origin = [175.2, 758.7]
export const yaw = 0.026
const c = Math.cos(yaw),
  s = Math.sin(yaw)

export function campusPoint([u, v]) {
  return [origin[0] + u * c + v * s, origin[1] + v * c - u * s]
}

// x limits, north/south limits and roof surface. The south wall steps
// back twice at the public threshold. Only the open porch is playable.
export const volumes = [
  [0, 10.6, 0, 58.5, 4.67],
  [10.6, 30.3, 0.75, 18.35, 4],
  [10.6, 30.3, 18.35, 50.2, 6.35],
  [10.6, 27.5, 50.2, 57.2, 4.53],
  [27.5, 30.3, 50.2, 56.7, 4.53],
  [30.3, 32.5, -0.2, 56.7, 4.66],
  [32.5, 40.8, -0.2, 58.6, 4.66],
  [32.95, 38.65, -18.8, -9.35, 5.7],
  [31.93, 32.95, -19.13, -8.89, 6.74],
  [28.23, 31.93, -10.35, -9.45, 6.74],
]

// Outline each contiguous wall once. The service return is joined to
// the north cap at grade. The truss between the two buildings is not.
export const NOAA = [
  [
    [0, 0],
    [0, 58.5],
    [10.6, 58.5],
    [10.6, 57.2],
    [27.5, 57.2],
    [27.5, 56.7],
    [32.5, 56.7],
    [32.5, 58.6],
    [40.8, 58.6],
    [40.8, -0.2],
    [30.3, -0.2],
    [30.3, 0.75],
    [10.6, 0.75],
    [10.6, 0],
  ],
  [
    [31.93, -19.13],
    [31.93, -10.35],
    [28.23, -10.35],
    [28.23, -9.45],
    [31.93, -9.45],
    [31.93, -8.89],
    [32.95, -8.89],
    [32.95, -9.35],
    [38.65, -9.35],
    [38.65, -18.8],
    [32.95, -18.8],
    [32.95, -19.13],
  ],
].map((ring) => ring.map(campusPoint))

// The walker lands on the visitor island. The moving reveal starts a
// little to the west of that point, looking across the covered approach.
export const view = [209, 1.9, 831, 207.8, 5.45, 824.8]
