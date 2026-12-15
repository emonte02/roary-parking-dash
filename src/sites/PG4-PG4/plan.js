// Heights above local grade. The open parking surface is below both
// the perimeter coping and the four stair / lift roofs.
export const top = 16.45
export const coping = 18.2
export const crowns = 18.95

// Scenic lanes descend in opposite directions. The survey's paint ends
// overlap slightly in plan. Carry both planes into the solid dividers.
export const ramps = [
  { west: 1206.5, east: 1275.55, north: 127.23, south: 145.76, slope: -0.044 },
  { west: 1217.35, east: 1287.9, north: 144.96, south: 163.18, slope: 0.043 },
]

// Where the exposed planes meet, inside the overlapping slab edges.
// The short east landing moves the seam north for the last row.
export const joints = { north: 127.32, middle: 145.36, east: 144.4, south: 162.68 }

export function roofProfile(x, z) {
  if (z < joints.north || z > joints.south) return
  const split = x > ramps[0].east ? joints.east : joints.middle
  const { west, east, slope } = ramps[z < split ? 0 : 1]
  if (x >= west && x <= east) return [(x - (slope > 0 ? east : west)) * slope, slope, 0]
}
