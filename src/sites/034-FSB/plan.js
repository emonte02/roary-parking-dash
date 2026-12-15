import { rect } from '../../plan-ring.js'

// East Campus Circle is on the right. Keep the two field passages and
// the roofed apron west of the service wing out of the solid footprint.
export const FSB = [
  rect(677.3, 673.5, 684.4, 681.35),
  rect(677.3, 684.85, 684.4, 691.65),
  rect(676.9, 691.65, 684.8, 702.2),
]

export const view = [695.55, 2.25, 669.1, 680.8, 2.45, 668.8]
