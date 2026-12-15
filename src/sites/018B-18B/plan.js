import { rect } from '../../plan-ring.js'

// The small roof now sits at the southwest corner of the field. The
// closed door is flush with the wall. Only trim and eaves project past it.
export const center = [437, 700.25]
export const halfLength = 1.735
export const halfWidth = 1.445

const [x, z] = center
export const storageB = [rect(x - halfLength, z - halfWidth, x + halfLength, z + halfWidth)]
