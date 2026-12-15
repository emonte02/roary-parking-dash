import { rect } from '../../plan-ring.js'

// The south walk, wide middle bay and entrance share the island axis.
// North is -Z. The two arms look out across the lawn to the lake.
export const axis = 1623.5
export const west = 1609.75
export const east = 1637.25
export const front = 684.15
export const curb = 692.65
export const terrace = 676.45
export const porch = 688.25
export const columns = [-13.35, -9.7, -6.05, -2.4, 2.4, 6.05, 9.7, 13.35]
export const link = 1605.9

// Only the enclosed volumes. The walking map picks up the stepped deck,
// round shafts and square piers from the same instances used for rendering.
export const RH = [
  rect(west, terrace, east, front),
  rect(west, 660, 1617.55, terrace),
  rect(1629.45, 660, east, terrace),
  rect(1589.65, 675.95, 1603.05, 683.35),
]

export const view = [axis, 2.6, 705.25, axis, 4.4, front + 0.4]
