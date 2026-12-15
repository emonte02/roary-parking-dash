export const AHC4 = [
  [
    [1284.5, 239],
    [1284.5, 248.3],
    [1283.1, 248.3],
    [1283.1, 252],
    [1284.5, 252],
    [1284.5, 264.6],
    [1312, 264.6],
    [1312, 239],
  ],
  [
    [1324, 244.8],
    [1325.2, 242.7],
    [1328, 241.4],
    [1348.2, 241.4],
    [1352.9, 251.6],
    [1333, 258.6],
    [1330.3, 259],
    [1327.3, 257.5],
    [1325.4, 248.9],
    [1326.8, 248.6],
    [1326.1, 245.5],
    [1324.3, 245.9],
  ],
  [
    [1356.5, 241.3],
    [1356.5, 263.3],
    [1383.6, 263.3],
    [1383.6, 256.2],
    [1386.4, 256.2],
    [1386.4, 247.85],
    [1383.6, 247.85],
    [1383.6, 241.3],
  ],
]

export const view = [1291, 3.2, 211, 1323, 12, 239]

// The stair bends toward the centre of the court at the half landing.
// Flights climb north. The narrow return gallery sits east of them.
export const flights = [
  { x: 1313.4, z: 251.45, end: 1315.45, north: 245.55, steps: 19 },
  { x: 1315.45, z: 243.85, end: 1314.1, north: 240.1, steps: 13 },
]
export const levels = [0, 5.45, 11.25, 17.05]
export const halfWidth = 0.81
export const middle = flights[0].steps / (flights[0].steps + flights[1].steps)

// Called before the ordinary obstacle index, which treats treads as boxes.
// undefined leaves the ground-level arcade and unrelated walls to that index.
export function ahc4Floor(x, z, previous, pad) {
  if (x < 1312 || x > 1322.7 || z < 238.4 || z > 253.4) return
  const inset = pad + 0.05
  // The body radius meets the first riser before the centre reaches it.
  if (
    previous <= 0.28 &&
    z > flights[0].z &&
    z < flights[0].z + pad + 0.25 &&
    Math.abs(x - flights[0].x) < halfWidth - inset
  )
    return 0
  if (previous > 0.3) {
    for (let i = 1; i < levels.length; i++) {
      const y = levels[i]
      if (Math.abs(previous - y) > 0.28) continue
      const top = x > 1312 + inset && x < 1322.7 - inset && z > 238.4 + inset && z <= 240.1
      const bottom = x > 1312 + inset && x < 1318.5 - inset && z >= 251.45 && z < 253.4 - inset
      const gallery = x > 1316.96 + inset && x < 1318.5 - inset && z >= flights[1].north && z <= flights[0].z
      if (top || bottom || gallery) return y
    }
  }
  const mid = z >= 243.85 && z <= 245.55
  const first = z > 245.55
  const leg = flights[first ? 0 : 1]
  if (z < flights[1].north || z > flights[0].z) return previous > 0.3 ? null : undefined
  const t = (leg.z - z) / (leg.z - leg.north)
  const center = mid ? flights[1].x : leg.x + (leg.end - leg.x) * t
  const side = Math.abs(x - center)
  if (side > (mid ? 1.02 : halfWidth) - inset) return previous > 0.3 ? null : undefined
  const fraction = mid ? middle : first ? t * middle : middle + t * (1 - middle)
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i - 1] + (levels[i] - levels[i - 1]) * fraction
    if (Math.abs(previous - y) <= 0.28) return y
  }
  return previous > 0.3 ? null : undefined
}
