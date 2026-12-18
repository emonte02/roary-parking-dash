import { edgeReserves } from './campus-edge-site.js'
import { westCourtReserves } from './west-court-site.js'
import { yardReserves } from './yards-site.js'
import { craftReserves } from './crafts-site.js'
import { stationReserves } from './stations-site.js'
import { arcadeReserves } from './arcade-site.js'
import { utilityReserves } from './utilities-site.js'
import { supportReserves } from './support-site.js'
import { neighborReserves } from './neighbors-site.js'
import { apartmentReserves } from './apartments-site.js'
import { housingReserves } from './housing-site.js'
import { residenceReserves } from './residence-site.js'
import { diamondReserves } from './diamond-site.js'
import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Areas with individually placed planting. Keep the public approaches in
// these limits too, so the generic benches cannot close off a gate.
export const fieldReserves = [
  [884, 68, 115, 90], // SW 8th entrance gardens
  [1620, 772, 104, 77], // SW 16th palm rows and both towers
  [1543.5, 793.5, 18.5, 18.5], // SW 16th roundabout island
  ...diamondReserves,
  ...residenceReserves,
  ...housingReserves,
  ...supportReserves,
  ...utilityReserves,
  ...arcadeReserves,
  ...edgeReserves,
  ...westCourtReserves,
  ...yardReserves,
  ...craftReserves,
  ...stationReserves,
  ...neighborReserves,
  ...apartmentReserves,
  [257, 436, 148, 47],
  [373, 350, 68, 90],
  [469, 124, 195, 160],
  [399, 559, 141, 151],
  [536, 575, 155, 136],
  [665, 654, 31, 59],
  [649, 919, 233, 184],
  [703, 914, 125, 8],
  [374, 469, 45, 26],
]

const courts = [
  // Continuous east-west spine between the two banks of public courts.
  rect(377.3, 391.22, 439.4, 395.04),
  rect(378.93, 352.1, 381.37, 437.4),
  rect(436.52, 352.1, 438.91, 439.5),
  rect(379.5, 350.46, 438.94, 352.42),
  rect(260.64, 435.32, 437.98, 437.46),
  rect(375.8, 434.4, 377.6, 438.2),
  rect(393.35, 436.63, 395.45, 437.59),
  rect(375.8, 469.83, 377.6, 482.1),
  rect(260.45, 480.44, 376.8, 482.45),
  ribbon(2.35, [
    [376.68, 480.94],
    [380.31, 485.07],
    [383.96, 490.68],
    [390.43, 489.6],
    [403.43, 482.15],
  ]),
  rect(370.95, 436.36, 374, 445.24),
  rect(370.95, 470.94, 374, 481.3),
  rect(373.15, 443.68, 376.21, 445.24),
  rect(373.15, 470.94, 376.4, 472.64),
]
const north = [
  rect(556.9, 268.9, 560.5, 283.74),
  rect(569.94, 249, 579.52, 252),
  ribbon(2.87, [
    [513, 283.43],
    [559, 283.43],
    [590, 283.24],
    [630, 279.23],
    [655, 273.6],
    [668, 270.82],
  ]),
  rect(528.61, 283.23, 531.4, 300.1),
  rect(573.36, 150, 575.52, 282.2),
  rect(470.35, 249.97, 475, 251.79),
  rect(483.91, 262.2, 485.62, 283.96),
  rect(484.32, 282.57, 514.47, 284.34),
]
const soccer = [
  // Pedestrian connection across the west gravel strip.
  ribbon(2, [
    [392.58, 638.24],
    [406.1, 638.14],
    [423, 637.2],
    [430.14, 637.2],
  ]),
  ribbon(2.2, [
    [444.6, 557.8],
    [438.53, 562.52],
    [432.86, 565.49],
    [433.9, 569.24],
    [433.9, 573.18],
  ]),
  rect(489.3, 562.84, 493.3, 573.16),
  ribbon(2.35, [
    [399.7, 706.9],
    [435.1, 707.24],
    [479, 706.41],
    [502.4, 707.35],
    [525.5, 704.63],
    [539.31, 707.3],
  ]),
]
export const runningPath = [
  [539.25, 708.92],
  [539.25, 593],
  [541.68, 581.25],
  [548.12, 578.55],
  [659.1, 578.55],
  [670.78, 578.5],
  [674.2, 584.16],
  [675.85, 605.3],
  [681.46, 635.02],
  [686.52, 660.1],
]
const training = [
  ribbon(3.02, runningPath),
  rect(684.6, 657.59, 688.4, 660.15),
  rect(536.67, 708.76, 691.4, 713.55),
  rect(668.93, 704.87, 684.5, 710.36),
  rect(692.87, 666.2, 695.87, 674.18),
  ribbon(2.18, [
    [699.78, 678.13],
    [704.48, 685.1],
    [714.3, 696.72],
    [721.27, 704.6],
  ]),
  rect(690.93, 665.65, 693.36, 688.3),
  ribbon(3.42, [
    [692.05, 684.14],
    [692.05, 688.83],
    [700.67, 697.05],
    [708.92, 706.88],
    [717.6, 709.14],
  ]),
  ribbon(3.39, [
    [677.24, 710.77],
    [688, 704.56],
    [700.7, 696.6],
  ]),
  ribbon(3.06, [
    [670.34, 570.56],
    [670.34, 578.91],
  ]),
  ribbon(2.28, [
    [539.25, 585.8],
    [544.7, 577.5],
    [546.95, 570],
  ]),
  rect(655.12, 574.6, 657.8, 579.8),
  ...[
    [666.2, 670.6],
    [676, 677.7],
    [680.6, 685.3],
  ].map(([a, b]) => rect(665.34, a, 669.13, b)),
]

// Public concourse outside the stadium. Each end of the bowl has its own
// corner plaza. Avoid cutting a chord through the bleachers on the map.
const gates = [
  ribbon(4.72, [
    [655.94, 951.96],
    [679.44, 941.08],
    [716.42, 927.53],
    [748.32, 920.92],
    [781.63, 918.73],
    [815.46, 923.34],
    [846.8, 934.64],
    [867.74, 943.95],
  ]),
  rect(716.08, 924, 723.78, 929.91),
  rect(749.5, 917, 759.54, 923.72),
  rect(781.83, 916.41, 790.24, 923.09),
  rect(816.1, 923.42, 824.55, 928.04),
  rect(756.63, 913.75, 761.57, 921.07),
  ribbon(7.2, [
    [846.59, 949.2],
    [856.54, 939.35],
    [864.5, 935.22],
  ]),
  ribbon(7.25, [
    [853.94, 956.01],
    [863.25, 945.19],
    [875.25, 940.24],
  ]),
  rect(855.42, 939.14, 875.74, 949.66),
  ribbon(3.1, [
    [875.08, 947.05],
    [879.46, 958.66],
    [879.6, 1031.5],
    [878.39, 1047.92],
    [870, 1056.06],
  ]),
  rect(866.33, 992.47, 880.98, 997.59),
  rect(867.53, 1037.33, 880.91, 1042.78),
  rect(879.1, 967.66, 891.95, 970.68),
  rect(879, 980.93, 890.59, 984.29),
  ribbon(4.64, [
    [653.95, 950.73],
    [654.96, 982.23],
    [658.3, 1045.46],
    [667.46, 1065.3],
    [703, 1079.8],
    [741.82, 1095.77],
    [777.1, 1097.93],
    [806.12, 1095.42],
    [832.65, 1086.26],
    [874.5, 1069.41],
  ]),
  ribbon(7.32, [
    [655.72, 951.1],
    [667.48, 959.56],
    [675.22, 965.55],
  ]),
  rect(653.39, 961.53, 665.66, 967.5),
  rect(653.36, 975.62, 665.54, 982.39),
  ribbon(3.59, [
    [662.36, 1058],
    [672.53, 1058],
  ]),
  ribbon(3.52, [
    [868.41, 1050.46],
    [871.38, 1053.61],
    [873.66, 1069.49],
  ]),
  ...[
    [725, 1090.5],
    [756, 1094],
    [789, 1093.5],
    [821, 1089],
  ].map(([x, z]) => rect(x - 3.26, z - 0.54, x + 3.26, z + 5.68)),
  rect(759.87, 1095.34, 780.5, 1101.7),
  rect(850.3, 1076.34, 886.64, 1080.48),
]
export const fieldPaths = [...courts, ...north, ...soccer, ...training, ...gates]
