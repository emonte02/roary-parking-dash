import { MMCIC } from './sites/014A-MMCIC/plan.js'
import { RB, view as viewRB } from './sites/011-RB/plan.js'
import { ZEB, view as viewZEB } from './sites/014-ZEB/plan.js'
import { CBC, view as viewCBC } from './sites/030-CBC/plan.js'
import { MANGO, view as viewMANGO } from './sites/052-MANGO/plan.js'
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

export const groundPlans = { GL, GC, PC, DM, VH, OE, WC, CP, BT, PCA, MMCIC, ...sciencePlans }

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
  WC: viewWC,
  CP: viewCP,
  BT: viewBT,
  PCA: viewPCA,
}
if (RB.length) groundPlans.RB = RB
if (viewRB) coreViews.RB = viewRB
if (ZEB.length) groundPlans.ZEB = ZEB
if (viewZEB) coreViews.ZEB = viewZEB
if (CBC.length) groundPlans.CBC = CBC
if (viewCBC) coreViews.CBC = viewCBC
if (MANGO.length) groundPlans.MANGO = MANGO
if (viewMANGO) coreViews.MANGO = viewMANGO
