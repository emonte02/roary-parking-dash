import { ahc1 } from './sites/021-AHC1/model.js'
import { ahc2 } from './sites/021A-AHC2/model.js'
import { ahc3 } from './sites/039-AHC3/model.js'
import { ahc4 } from './sites/042-AHC4/model.js'
import { ahc5 } from './sites/043-AHC5/model.js'

export function healthCenters(root, plant) {
  ahc1(root, plant)
  ahc2(root, plant)
  ahc3(root, plant)
  ahc4(root, plant)
  ahc5(root, plant)
}
