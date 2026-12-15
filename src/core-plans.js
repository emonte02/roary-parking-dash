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

export const groundPlans = { GL, GC, PC, DM, ...sciencePlans }

// Named Free Drive stops show the architecture before returning to a
// normal street spawn. Raw taps on the map keep their immediate arrival.
export const coreViews = {
  ...scienceViews,
  GL: viewGL,
  GC: viewGC,
  PC: viewPC,
  DM: viewDM,
}
if (VH.length) groundPlans.VH = VH
if (viewVH) coreViews.VH = viewVH
if (OE.length) groundPlans.OE = OE
if (viewOE) coreViews.OE = viewOE
