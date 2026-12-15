import { rect } from '../../plan-ring.js'

// The eaves extend over the aprons. Only the closed net enclosure and
// its outer steel legs take space at ground level.
export const center = [341.65, 419.15]
export const yaw = -0.009
export const end = 10.12
export const side = 6.92

export function ground(x, z) {
  const c = Math.cos(yaw)
  const s = Math.sin(yaw)
  return [center[0] + x * c + z * s, center[1] - x * s + z * c]
}

export const W06D = [rect(-end, -side, end, side).map(([x, z]) => ground(x, z))]
