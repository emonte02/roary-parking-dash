import { rect } from '../../plan-ring.js'

// The small east–west roof under the tree north of Sculpture. Keep the
// high projection on the north and the break to the west walkable.
export const center = [333.36, 951.52]
export const halfLength = 4.55
export const halfDepth = 2.29
const [x, z] = center
export const W01A = [rect(x - halfLength, z - halfDepth, x + halfLength, z + halfDepth)]
