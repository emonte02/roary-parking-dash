import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Grade geometry shared by the overhead map and the rendered campus.
// Include the verges up to each crossing so procedural seats and tree
// trunks cannot land on the new public approaches.
export const diamondReserves = [
  [394, 708, 155, 151],
  [389, 857, 100, 19],
  [411, 874, 23, 21],
  [341, 611, 25, 76],
  [247, 346, 128, 91],
  [277, 312, 67, 37],
  [334, 328, 43, 20],
  [436, 339, 52, 79],
  [412, 417, 75, 58],
]

const baseball = [
  // East sidewalk of SW 115th, with parallel paths on each side of
  // the palms. Leave the middle of the swale planted.
  ribbon(2.05, [
    [395, 705.95],
    [396.14, 767.32],
    [396.66, 789.84],
    [397.64, 826.9],
    [399.12, 859.33],
  ]),
  ribbon(2.13, [
    [394.6, 706.9],
    [410.1, 706.96],
    [412.1, 710.1],
    [412.3, 827.4],
    [415.53, 833.77],
  ]),
  ribbon(3.6, [
    [395.3, 766.5],
    [413.55, 766.5],
  ]),
  ribbon(3.21, [
    [394.85, 789.96],
    [397.96, 789.92],
    [402.23, 788.7],
    [412.39, 788.66],
  ]),
  rect(395.52, 815.52, 399.54, 818.64),
  ribbon(2.22, [
    [398.01, 817.03],
    [399.83, 825.63],
    [402.15, 832.19],
    [402.62, 835.19],
  ]),
  rect(395.96, 833.75, 412.15, 840.25),
  // The south walk widens into the ticket plaza. The central monument
  // and palm group occupy the lawn between the two approach axes.
  rect(419.15, 844.92, 422.85, 862.6),
  ribbon(2.22, [
    [398.93, 858.83],
    [405.16, 858.98],
    [418.83, 860.58],
    [428.8, 862.3],
  ]),
  ribbon(2.43, [
    [430.3, 844.28],
    [433.46, 846.82],
    [473.1, 846.8],
    [476.85, 848.62],
    [495, 848.62],
    [496.62, 848.86],
  ]),
  rect(492.12, 845.53, 497.87, 849.88),
  // Curb to landing, opposite the lot south of SW 17th.
  ribbon(2.1, [
    [421, 871.02],
    [420.5, 877],
    [419.46, 887],
    [418.91, 894.86],
  ]),
  ribbon(2.1, [
    [398, 875.17],
    [402.3, 875.29],
    [410.32, 881.99],
    [412.4, 885.9],
    [412.43, 890.97],
    [418.96, 891.37],
  ]),
]

const softball = [
  // From Lot 10, follow the east return round the practice nets, then
  // turn west along the shared walk between the two banks of courts.
  rect(438.72, 423.25, 445.01, 425.96),
  // Three shade shelters share the apron between volleyball and hoops.
  rect(438.65, 371.42, 479.2, 372.94),
  rect(440.23, 372.57, 442.79, 415.41),
  rect(327.5, 414.88, 329.7, 436.63),
  rect(291.6, 435.55, 293.4, 436.8),
  ribbon(2.7, [
    [354.35, 411.73],
    [356.35, 417.61],
    [356.35, 425.14],
    [358.46, 430.5],
    [363.17, 436.68],
  ]),
  // The curving west path is an event and service approach. Preserve
  // pedestrian access through the bend from Snapper Creek Road.
  ribbon(4.23, [
    [249.6, 344.62],
    [253.69, 347.33],
    [264.64, 352.85],
    [269.33, 359.44],
    [271.07, 365.36],
    [269.6, 370.85],
    [260.24, 383.21],
    [259.51, 388.1],
    [257.28, 412.57],
    [251.1, 421.96],
    [241.23, 435.29],
  ]),
  rect(258.2, 393.59, 260, 395.21),
  ribbon(3.81, [
    [257.77, 408.2],
    [257.92, 416.19],
    [261.29, 423.38],
    [268.97, 429.22],
    [277.9, 431.29],
    [280.97, 431.32],
  ]),
  [
    [249.95, 420.73],
    [255.91, 411.52],
    [258.7, 411.81],
    [264.36, 425.51],
    [255.74, 422.09],
    [248.96, 424.06],
  ],
]
export const diamondPaths = [...baseball, ...softball]
