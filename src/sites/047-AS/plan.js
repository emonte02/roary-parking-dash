// Campus metres. The north lot faces the long elevation. The low roof
// wraps around the glazed northeast corner, outside the occupied block.
export const west = 416.2,
  east = 441.7,
  north = 946.15,
  south = 955.55
export const front = 437.8,
  side = 949.5
export const loading = 426.3,
  doorDepth = 1,
  bayDepth = 0.22
export const height = 8.42
export const porch = { x: 434.25, z: 944.35, right: 446.35, end: 955.65, top: 3.92 }

// Stop at a shallow glazed recess on each street-facing approach.
// The closed roll-up bay has a smaller reveal between its two returns.
export const AS = [
  [
    [west, north],
    [west, south],
    [east, south],
    [east, side + 0.65],
    [east - doorDepth, side + 0.65],
    [east - doorDepth, side - 0.65],
    [east, side - 0.65],
    [east, north],
    [front + 1, north],
    [front + 1, north + doorDepth],
    [front - 1, north + doorDepth],
    [front - 1, north],
    [loading + 1.85, north],
    [loading + 1.85, north + bayDepth],
    [loading - 1.85, north + bayDepth],
    [loading - 1.85, north],
  ],
]
export const view = [447.1, 2.15, 932.1, 440.5, 3.54, 946.25]

export const hedge = { x: 413.57, z: 939.1, width: 1, length: 15.8 }
export const stair = { x: 415.35, foot: 943.1, tread: 0.28, count: 22, width: 1.32, top: 4.05, end: 950.98 }

// The flight rises south along the west wall. People already at grade
// can pass underneath the high end, between the two landing supports.
export function studioFloor(x, z, previous, pad = 0.4) {
  const { x: center, foot, tread, count, width, top, end } = stair
  const across = Math.abs(x - center)
  if (across > width / 2 + pad || z < foot - pad || z > end + pad) return
  if (previous < 0.28 && x <= hedge.x + hedge.width / 2 + pad && z <= hedge.z + hedge.length / 2 + pad)
    return null
  const step = Math.max(0, Math.min(count, Math.floor((z - foot) / tread) + 1))
  const y = (step * top) / count
  // A sloping stringer is a single box in the shared flat obstacle index.
  // Check its actual low corner for the underpass, including shoulder room.
  if (previous < 0.28 && ((z - foot - pad) * top) / (count * tread) > 2.44) {
    if (x >= west - pad) return null
    if (Math.abs(z - (end - 0.12)) < pad + 0.043 && Math.abs(across - width / 2) < pad + 0.043) return null
    return 0
  }
  if (z < foot && previous < 0.28) return 0
  if (across > width / 2 - pad - 0.045 || z > end - pad - 0.04 || Math.abs(previous - y) > 0.28) return null
  return y
}
