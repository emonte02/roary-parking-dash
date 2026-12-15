// East 1 is the low service building across the drive from apartment B.
// The north end of the west wall steps out into a lower, shed-roofed bay.
export const origin = [1695.13, 399.29]
export const yaw = 0.041
export const halfWidth = 4.62
export const end = 15.18
export const wing = -8.96
export const returnWall = -9.62

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function ground(x, z) {
  return [origin[0] + x * c + z * s, origin[1] + z * c - x * s]
}

// Opening stations increase towards the right as seen from outside.
// Stop the player at the recessed leaf. The apron and eaves are clear.
export const entry = { center: -3.1, width: 1.18, height: 2.18, inset: 0.12 }
export const loading = { center: -0.1, width: 3.76, height: 3.06, inset: 0.2 }
export const rear = { ...entry, center: 3.02 }
export const store = { center: -6.79, width: 3.52, height: 2.18, inset: 0.16 }

function reveal({ center, width, inset }, at) {
  const a = center - width / 2,
    b = center + width / 2
  return [at(a, 0), at(a, inset), at(b, inset), at(b, 0)]
}

export const E01 = [
  [
    ground(wing, -end),
    ground(wing, returnWall),
    ...reveal(store, (u, d) => ground(u, returnWall - d)),
    ground(-halfWidth, returnWall),
    ...[entry, loading].flatMap((door) => reveal(door, (u, d) => ground(-halfWidth + d, u))),
    ground(-halfWidth, end),
    ground(halfWidth, end),
    ...reveal(rear, (u, d) => ground(halfWidth - d, -u)),
    ground(halfWidth, -end),
  ],
]
