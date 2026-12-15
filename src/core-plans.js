import { SH } from './sites/SH-SH/plan.js'
import { BS } from './sites/M01-BS/plan.js'
import { SANE } from './sites/M06-SANE/plan.js'
import { MMCBY } from './sites/BY1-MMCBY/plan.js'
import { GZ3 } from './sites/GZ3-GZ3/plan.js'
import { GZ9 } from './sites/GZ9-GZ9/plan.js'
import { GZ10 } from './sites/GZ10-GZ10/plan.js'
import { GZ11 } from './sites/GZ11-GZ11/plan.js'
import { W02 } from './sites/W02-W02/plan.js'
import { W02A } from './sites/W02A-W02A/plan.js'
import { W02B } from './sites/W02B-W02B/plan.js'
import { W02C } from './sites/W02C-W02C/plan.js'
import { W03, view as viewW03 } from './sites/W03-W03/plan.js'
import { W05 } from './sites/W05-W05/plan.js'
import { W05A } from './sites/W05A-W05A/plan.js'
import { W7, view as viewW7 } from './sites/W07-W07/plan.js'
import { W07A } from './sites/W07A-W07A/plan.js'
import { W07B } from './sites/W07B-W07B/plan.js'
import { W07C } from './sites/W07C-W07C/plan.js'
import { W07D } from './sites/W07D-W07D/plan.js'
import { W07E } from './sites/W07E-W07E/plan.js'
import { W10, view as viewW10 } from './sites/W10-W10/plan.js'
import { W10A, view as viewW10A } from './sites/W10A-W10A/plan.js'
import { W10C, view as viewW10C } from './sites/W10C-W10C/plan.js'
import { W10R } from './sites/W10R-W10R/plan.js'
import { W10S } from './sites/W10S-W10S/plan.js'
import { W01, view as viewW01 } from './sites/W01-W01/plan.js'
import { W01A } from './sites/W01A-W01A/plan.js'
import { W01B } from './sites/W01B-W01B/plan.js'
import { W01C, view as viewW01C } from './sites/W01C-W01C/plan.js'
import { W01D } from './sites/W01D-W01D/plan.js'
import { W9, view as viewW9 } from './sites/W09-W09/plan.js'
import { preservePlan } from './sites/015C-15C/plan.js'
import { CU2 } from './sites/031-CU2/plan.js'
import { SCP } from './sites/031A-SCP/plan.js'
import { bridgePlan } from './sites/074-74/plan.js'
import { DC, view as viewDC } from './sites/C05-DC/plan.js'
import { INV1, view as viewINV1 } from './sites/048-INV1/plan.js'
import { canopyPlan } from './sites/022A-22A/plan.js'
import { storagePlan } from './sites/022B-22B/plan.js'
import { CSCS, view as viewCSCS } from './sites/022-CSCS/plan.js'
import { CSC, view as viewCSC } from './sites/023-CSC/plan.js'
import { GH1, view as viewGH1 } from './sites/GH1-GH1/plan.js'
import { SPE, view as viewSPE } from './sites/GH2-SPE/plan.js'
import { CCLC, view as viewCCLC } from './sites/017-CCLC/plan.js'
import { M05 } from './sites/M05-M05/plan.js'
import { shedAPlan } from './sites/017A-17A/plan.js'
import { shedBPlan } from './sites/017B-17B/plan.js'
import { gazeboPlan } from './sites/GZ8-GZ8/plan.js'
import { UAA, view as viewUAA } from './sites/THA-UAA/plan.js'
import { UAB, view as viewUAB } from './sites/THB-UAB/plan.js'
import { UAC, view as viewUAC } from './sites/THC-UAC/plan.js'
import { UAD, view as viewUAD } from './sites/THD-UAD/plan.js'
import { UAE, view as viewUAE } from './sites/THE-UAE/plan.js'
import { UAK, view as viewUAK } from './sites/THK-UAK/plan.js'
import { UAL, view as viewUAL } from './sites/THL-UAL/plan.js'
import { E01 } from './sites/E01-E01/plan.js'
import footprints from '../data/buildings.json' with { type: 'json' }
import { TAM, view as viewTAM } from './sites/056-TAM/plan.js'
import { PVH, view as viewPVH } from './sites/055-PVH/plan.js'
import { LHS, view as viewLHS } from './sites/019CS-LHS/plan.js'
import { LHN, view as viewLHN } from './sites/019CN-LHN/plan.js'
import { poolPlan } from './sites/019P-19P/plan.js'
import { EH, view as viewEH } from './sites/019B-EH/plan.js'
import { UH, view as viewUH } from './sites/019A-UT/plan.js'
import { PH, view as viewPH } from './sites/019-PH/plan.js'
import { W06F } from './sites/W06F-W06F/plan.js'
import { W06E } from './sites/W06E-W06E/plan.js'
import { W06C } from './sites/W06C-W06C/plan.js'
import { W06B } from './sites/W06B-W06B/plan.js'
import { W06A } from './sites/W06A-W06A/plan.js'
import { W06D } from './sites/W06D-W06D/plan.js'
import { SC, view as viewSC } from './sites/W06H-SC/plan.js'
import { W06 } from './sites/W06-W06/plan.js'
import { baseballStoragePlan } from './sites/015B-15B/plan.js'
import { baseballCagePlan } from './sites/015A-15A/plan.js'
import { BBS, view as viewBBS } from './sites/015-BBS/plan.js'
import { PBST, view as viewPBST } from './sites/032-PBST/plan.js'
import { storageB } from './sites/018B-18B/plan.js'
import { storage } from './sites/007A-7A/plan.js'
import { ACC, view as viewACC } from './sites/044-ACC/plan.js'
import { footprint as shedA } from './sites/008A-8A/plan.js'
import { footprint as shedB } from './sites/008B-8B/plan.js'
import { footprint as shedC } from './sites/008C-8C/plan.js'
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
import { MARC, view as viewMARC } from './sites/025-MARC/plan.js'
import { PPFAM, view as viewPPFAM } from './sites/029-PPFAM/plan.js'
import { SASC, view as viewSASC } from './sites/045-SASC/plan.js'
import { SHC, view as viewSHC } from './sites/050-TBDC/plan.js'
import { TWR, view as viewTWR } from './sites/C01-TWR/plan.js'
import { SHSC, view as viewSHSC } from './sites/012-SHC/plan.js'
import { LC, view as viewLC } from './sites/013-LC/plan.js'
import { RDB, view as viewRDB } from './sites/027-RDB/plan.js'
import { SIPA, view as viewSIPA } from './sites/036-SIPA1/plan.js'
import { SIPA2, view as viewSIPA2 } from './sites/036A-SIPA2/plan.js'
import { WPAC, view as viewWPAC } from './sites/016-WPAC/plan.js'
import { RH, view as viewRH } from './sites/028-RH/plan.js'
import { NOAA, view as viewNOAA } from './sites/041-NOAA/plan.js'
import { AS, view as viewAS } from './sites/047-AS/plan.js'
import { OBCC, view as viewOBCC } from './sites/007-OBCC/plan.js'
import { WRC, view as viewWRC } from './sites/033-WRC/plan.js'
import { SAAC, view as viewSAAC } from './sites/020-SAAC/plan.js'
import { CFES, view as viewCFES } from './sites/026-CFES/plan.js'
import { FIUS, view as viewFIUS } from './sites/018-18/plan.js'
import { FSB, view as viewFSB } from './sites/034-FSB/plan.js'
import { WSTC, view as viewWSTC } from './sites/040-TGC/plan.js'
import { northField } from './sites/034A-34A/plan.js'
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

// Navigate groups both halls under LH. Keep the other hall solid when
// only one of the two detailed models is installed.
export const lakeviewIsNorth = ([rim]) => rim.some(([, z]) => z < 790)
const lakeview = footprints.filter(([code]) => code === 'LH')
export const groundPlans = {
  ...(SH && { SH }),
  ...(BS && { BS }),
  ...(SANE && { SANE }),
  ...(MMCBY && { MMCBY }),
  ...(GZ3 && { GZ3 }),
  ...(GZ9 && { GZ9 }),
  ...(GZ10 && { GZ10 }),
  ...(GZ11 && { GZ11 }),
  ...(W02 && { W02 }),
  ...(W02A && { W02A }),
  ...(W02B && { W02B }),
  ...(W02C && { W02C }),
  ...(W03 && { W03 }),
  ...(W05 && { W05 }),
  ...(W05A && { W05A }),
  ...(W7 && { W7 }),
  ...(W07A && { W07A }),
  ...(W07B && { W07B }),
  ...(W07C && { W07C }),
  ...(W07D && { W07D }),
  ...(W07E && { W07E }),
  ...(W10 && { W10 }),
  ...(W10A && { W10A }),
  ...(W10C && { W10C }),
  ...(W10R && { W10R }),
  ...(W10S && { W10S }),
  ...(W01 && { W01 }),
  ...(W01A && { W01A }),
  ...(W01B && { W01B }),
  ...(W01C && { W01C }),
  ...(W01D && { W01D }),
  ...(W9 && { W9 }),
  ...(preservePlan && { '15C': preservePlan }),
  ...(CU2 && { CU2 }),
  ...(SCP && { SCP }),
  ...(bridgePlan && { 74: bridgePlan }),
  ...(DC && { DC }),
  ...(INV1 && { INV1 }),
  ...(canopyPlan && { '22A': canopyPlan }),
  ...(storagePlan && { '22B': storagePlan }),
  ...(CSCS && { CSCS }),
  ...(CSC && { CSC }),
  ...(GH1 && { GH1 }),
  ...(SPE && { SPE }),
  ...(CCLC && { CCLC }),
  ...(M05 && { M05 }),
  '17A': shedAPlan,
  '17B': shedBPlan,
  GZ8: gazeboPlan,
  ...(UAA && { UAA }),
  ...(UAB && { UAB }),
  ...(UAC && { UAC }),
  ...(UAD && { UAD }),
  ...(UAE && { UAE }),
  ...(UAK && { UAK }),
  ...(UAL && { UAL }),
  ...(E01 && { E01 }),
  ...((LHN || LHS) && {
    LH: lakeview.flatMap(([, rings]) => (lakeviewIsNorth(rings) ? LHN : LHS) ?? [rings[0]]),
  }),
  ...(TAM && { TAM }),
  ...(PVH && { PVH }),
  ...(poolPlan && { '19P': poolPlan }),
  ...(EH && { EH }),
  ...(UH && { UH }),
  ...(PH && { PH }),
  ...(W06F && { W06F }),
  ...(W06E && { W06E }),
  ...(W06C && { W06C }),
  ...(W06B && { W06B }),
  ...(W06A && { W06A }),
  ...(W06D && { W06D }),
  ...(SC && { SC }),
  ...(W06 && { W06 }),
  ...(baseballStoragePlan && { '15B': baseballStoragePlan }),
  ...(baseballCagePlan && { '15A': baseballCagePlan }),
  ...(BBS && { BBS }),
  PBST,
  '18B': storageB,
  '34A': northField,
  WSTC,
  FSB,
  FIUS,
  '7A': storage,
  CFES,
  SAAC,
  WRC,
  OBCC,
  AS,
  NOAA,
  RH,
  WPAC,
  SIPA2,
  SIPA,
  RDB,
  LC,
  SHSC,
  MARC,
  PPFAM,
  SASC,
  SHC,
  TWR,
  ACC,
  GL,
  GC,
  PC,
  DM,
  VH,
  OE,
  WC,
  CP,
  BT,
  PCA,
  MMCIC,
  RB,
  ZEB,
  CBC,
  MANGO,
  '8A': shedA,
  '8B': shedB,
  '8C': shedC,
  ...sciencePlans,
}

// Named Free Drive stops show the architecture before returning to a
// normal street spawn. Raw taps on the map keep their immediate arrival.
export const coreViews = {
  ...(viewW03 && { W03: viewW03 }),
  ...(viewW7 && { W7: viewW7 }),
  ...(viewW10 && { W10: viewW10 }),
  ...(viewW10A && { W10A: viewW10A }),
  ...(viewW10C && { W10C: viewW10C }),
  ...(viewW01 && { W01: viewW01 }),
  ...(viewW01C && { W01C: viewW01C }),
  ...(viewW9 && { W9: viewW9 }),
  ...(viewDC && { DC: viewDC }),
  ...(viewINV1 && { INV1: viewINV1 }),
  ...(viewCSCS && { CSCS: viewCSCS }),
  ...(viewCSC && { CSC: viewCSC }),
  ...(viewGH1 && { GH1: viewGH1 }),
  ...(viewSPE && { SPE: viewSPE }),
  ...(viewCCLC && { CCLC: viewCCLC }),
  ...(viewUAA && { UAA: viewUAA }),
  ...(viewUAB && { UAB: viewUAB }),
  ...(viewUAC && { UAC: viewUAC }),
  ...(viewUAD && { UAD: viewUAD }),
  ...(viewUAE && { UAE: viewUAE }),
  ...(viewUAK && { UAK: viewUAK }),
  ...(viewUAL && { UAL: viewUAL }),
  ...(viewTAM && { TAM: viewTAM }),
  ...(viewPVH && { PVH: viewPVH }),
  ...(viewLHS && { LHS: viewLHS }),
  ...(viewLHN && { LHN: viewLHN }),
  ...(viewEH && { EH: viewEH }),
  ...(viewUH && { UH: viewUH }),
  ...(viewPH && { PH: viewPH }),
  ...(viewSC && { SC: viewSC }),
  ...(viewBBS && { BBS: viewBBS }),
  PBST: viewPBST,
  WSTC: viewWSTC,
  FSB: viewFSB,
  FIUS: viewFIUS,
  CFES: viewCFES,
  SAAC: viewSAAC,
  WRC: viewWRC,
  OBCC: viewOBCC,
  AS: viewAS,
  NOAA: viewNOAA,
  RH: viewRH,
  WPAC: viewWPAC,
  SIPA2: viewSIPA2,
  SIPA: viewSIPA,
  RDB: viewRDB,
  LC: viewLC,
  SHSC: viewSHSC,
  MARC: viewMARC,
  PPFAM: viewPPFAM,
  SASC: viewSASC,
  SHC: viewSHC,
  TWR: viewTWR,
  ACC: viewACC,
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
  RB: viewRB,
  ZEB: viewZEB,
  CBC: viewCBC,
  MANGO: viewMANGO,
}
