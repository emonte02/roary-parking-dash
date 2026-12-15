import { rect } from '../../plan-ring.js'

// The boulevard is west. The high end of the stair meets the center of
// the short west wall, leaving a separate entrance on the east lawn.
export const BT = [rect(993.4, 344.75, 1019.34, 361.55)]
export const view = [977.3, 2.1, 351.3, 993.4, 3.31, 353.1]
export const garden = [971, 333.1, 53.3, 30.9]
export const walks = [
  rect(972.52, 352.26, 986.1, 354.01),
  rect(985.9, 350.38, 993.4, 355.72),
  rect(991.3, 335.4, 993.12, 351),
  rect(1019.3, 351.1, 1024.4, 355.04),
  rect(1022.64, 335.4, 1024.4, 364.7),
  rect(985.8, 334.1, 1042, 337.28),
]

export const stair = { toe: 987.34, run: 4.55, z: 353.1, halfWidth: 0.74, top: 3.45, steps: 17 }

// The rails prevent side entry. Leave a passage beneath the upper landing
// for the lower doors. Never move from grade to the landing through a wall.
export function tenFloor(x, z, previous, pad) {
  const { toe, run, z: center, halfWidth, top } = stair
  const s = x - toe
  const lateral = Math.abs(z - center)
  if (s < -pad || lateral > halfWidth + pad || x > 993.4) return
  if (x > 993.4 - pad - 0.14) return null
  if (previous < 0.3 && s > run * (2.5 / top) + pad) return 0
  if (lateral > halfWidth - pad - 0.035) return s < 0 && previous <= 0.28 ? 0 : null
  const height = top * Math.max(0, Math.min(1, s / run))
  return Math.abs(height - previous) < 0.28 ? height : null
}
