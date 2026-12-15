import { rect } from '../../plan-ring.js'
import { ribbon } from '../../north-site.js'
import { eastWalk } from './plan.js'

export const paved = [
  rect(831.62, 474, 896.33, 480.48),
  rect(890.87, 445.36, 896.41, 479),
  ribbon(4, eastWalk),
  rect(829.92, 453.05, 833.02, 481.1),
  rect(833.41, 441.12, 892.35, 445.51),
  ribbon(3.32, [
    [836.47, 502.96],
    [860.61, 480.09],
  ]),
  ribbon(3.25, [
    [860.75, 480.1],
    [884.87, 498.6],
  ]),
]
