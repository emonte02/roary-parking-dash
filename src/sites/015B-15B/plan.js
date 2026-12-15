import { rect } from '../../plan-ring.js'

// Inside the south fence, west of the bullpen divider. The eaves and
// threshold overhang the solid. There is no separate Navigate destination.
export const center = [509.65, 842.53]
export const halfWidth = 1.525
export const halfDepth = 1.845
const [x, z] = center
export const baseballStoragePlan = [rect(x - halfWidth, z - halfDepth, x + halfWidth, z + halfDepth)]
