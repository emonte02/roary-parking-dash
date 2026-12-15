import { WC, view as viewWC } from './sites/006A-WC/plan.js'
import { CP, view as viewCP } from './sites/009-CP/plan.js'
import { BT, view as viewBT } from './sites/010-BT/plan.js'
import { PCA, view as viewPCA } from './sites/024-PCA/plan.js'
import { PC, view as viewPC } from './sites/001-PC/plan.js'
export { casaColumns } from './sites/001-PC/plan.js'
import { DM, view as viewDM } from './sites/002-DM/plan.js'
export { maisonColumns } from './sites/002-DM/plan.js'
import { GC, view as viewGC } from './sites/003-GC/plan.js'
export { rotunda } from './sites/003-GC/plan.js'
import { GL, view as viewGL } from './sites/005-GL/plan.js'
export { mallColumns } from './sites/005-GL/plan.js'
import { VH, view as viewVH } from './sites/004-VH/plan.js'
import { OE, view as viewOE } from './sites/006-OE/plan.js'
import { sciencePlans, scienceViews } from './science-plans.js'

// Public-facing perimeters of the individual buildings.
// North is -Z. The campus plan in buildings.json remains the roof survey.
// A ring here bounds a solid mass, never a colonnade or an overhead span.

export const groundPlans = { GL, GC, PC, DM, VH, OE, ...sciencePlans }

// Named Free Drive stops show the architecture before returning to a
// normal street spawn. Raw taps on the map keep their immediate arrival.
export const coreViews = {
  ...scienceViews,
  GL: viewGL,
  GC: viewGC,
  PC: viewPC,
  DM: viewDM,
  VH: viewVH,
  OE: viewOE,
}
if (WC.length) groundPlans.WC = WC
if (viewWC) coreViews.WC = viewWC
if (CP.length) groundPlans.CP = CP
if (viewCP) coreViews.CP = viewCP
if (BT.length) groundPlans.BT = BT
if (viewBT) coreViews.BT = viewBT
if (PCA.length) groundPlans.PCA = PCA
if (viewPCA) coreViews.PCA = viewPCA
