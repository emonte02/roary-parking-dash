import { box, cyl, group, white, combine, mesh } from './art.js'
import { PlaneGeometry } from 'three'
import { lamp, bench } from './grounds.js'
import { mass } from './core-art.js'
import { parkviewDrive, southLanding } from './housing-site.js'

// Only the covered grade spaces are playable. The exposed levels are
// sparsely occupied in the aerial. Do not add them to the live bay index.
export function garagePaint(deck) {
  const paint = group(deck)
  const stripe = new PlaneGeometry(5.35, 0.105).rotateX(-Math.PI / 2)
  for (const x of [821.44, 832.91, 839.07, 850.75]) {
    for (let i = 0; i <= 27; i++) {
      const z = 745.355 + i * 2.67
      if (x > 836 && Math.abs(z - 758) < 2) continue
      const y = x > 836 && z < 758 ? 8.45 : 6.96
      mesh(paint, stripe, white, x, y + 0.038, z)
      if ((x === 821.44 && i === 25) || (x === 850.75 && i === 24) || (x === 839.07 && i === 2)) {
        box(paint, x > 840 ? 0x2c394d : 0x4a5863, x, y + 0.57, z + 1.335, 4.19, 0.9, 1.92)
        box(paint, 0x26394c, x + 0.1, y + 1.23, z + 1.335, 2.24, 0.56, 1.71)
        box(paint, 0x6a7076, x + 0.14, y + 1.54, z + 1.335, 1.6, 0.08, 1.55)
      }
    }
  }
  combine(paint)
  return paint
}

function stripe(root, color, a, b, width, y = 0.065) {
  const [x, z] = a,
    [u, v] = b
  box(root, color, (x + u) / 2, y, (z + v) / 2, width, 0.014, Math.hypot(x - u, z - v) + 0.03).rotation.y =
    Math.atan2(u - x, v - z)
}

function starBench(root, x, z) {
  const seat = group(root, x, 0, z)
  for (let i = 0; i < 3; i++) {
    const part = group(seat)
    part.rotation.y = (i * Math.PI) / 3 + 0.11
    box(part, 0xc4b4a4, 0, 0.18, 0, 0.39, 0.32, 2.22)
    box(part, 0xf6efe5, 0, 0.401, 0, 0.51, 0.143 + i * 0.002, 2.55)
  }
}

function parkviewPlaza(root, plant) {
  for (let j = 1; j < parkviewDrive.length; j++) {
    const a = parkviewDrive[j - 1],
      b = parkviewDrive[j]
    for (const s of [-1, 1]) {
      stripe(root, 0xf4b62f, [a[0] + s * 0.124, a[1]], [b[0] + s * 0.124, b[1]], 0.097)
      stripe(root, 0xe5d7c9, [a[0] + s * (a[2] + 0.08), a[1]], [b[0] + s * (b[2] + 0.08), b[1]], 0.21, 0.092)
    }
  }
  starBench(root, 746.31, 871.34)
  starBench(root, 751.15, 875.35)
  for (const [x, z] of [
    [755.7, 868.43],
    [780.3, 854.38],
    [798.62, 849.81],
    [846.05, 847.62],
    [864.21, 806.5],
  ])
    lamp(root, x, z)
  // The central greens have clumps at each end and a double row
  // against the parking screen. Break them at the two garage doors.
  for (const x of [819.27, 822.21, 828, 830.94, 833.8, 836.84, 839.71, 842.69, 850.2, 853.62]) {
    plant(0, x, 836.98, 6.4 + 0.7 * Math.cos(x))
    if (x > 827 && x < 845) plant(2, x, 837.44, 0.94)
  }
  for (const [x, z] of [
    [821.34, 879.84],
    [829.57, 879.45],
    [823.51, 887.58],
    [836, 880.55],
    [807.1, 890.1],
    [796.84, 887.91],
    [790.27, 877.12],
    [779.26, 883.91],
    [781.9, 880.72],
    [771.29, 863.83],
    [767.27, 864.26],
    [784.68, 854.57],
    [788.87, 858.67],
    [797.74, 840.73],
    [784.11, 805],
    [797.76, 793.5],
    [797.2, 783.95],
    [793.77, 769.25],
    [789.28, 758.3],
    [767.8, 760.12],
    [773.36, 773.66],
    [776.33, 784.21],
    [784.29, 812.18],
    [784.36, 818.33],
    [820.8, 734.6],
    [825.4, 734.7],
    [830.1, 734.85],
    [834.99, 735.1],
    [851.67, 733.32],
  ])
    plant(0, x, z, 8.85 + 1.26 * Math.sin(z + x))
  for (let z = 742; z <= 826; z += 4.27) {
    if (Math.abs(z - 819.3) < 2) continue
    plant(0, 856.29, z, 6.05 + 0.55 * Math.sin(z))
    plant(2, 856.36, z + 1.13, 1.04)
  }
}

function lakeviewCourts(root, plant) {
  mass(root, southLanding, -0.018, 0.054, 0xddd5c7)
  // The fan palms on the two sides of the curved path frame the view
  // through the halls. No straight row across either set of portals.
  for (const [x, z] of [
    [1089.74, 817.31],
    [1093.08, 814.46],
    [1098.8, 816.6],
    [1111.3, 806.2],
    [1112.36, 800.28],
    [1119.65, 797.61],
    [1128.33, 796.03],
    [1134.55, 798.79],
    [1140.26, 798.1],
    [1097.64, 825.26],
    [1100.54, 831.21],
    [1116.4, 813.79],
    [1122.89, 808.06],
    [1148.91, 804.66],
    [1153.31, 797.68],
    [1084.12, 786.42],
    [1075.46, 790.25],
    [1069.94, 794.18],
    [1061.23, 791.9],
    [1061.11, 798.9],
    [1063.91, 800.01],
    [1049.94, 787.08],
    [1057.34, 828.19],
    [1061.31, 831.09],
    [1073.8, 830.21],
    [1082.46, 829.21],
    [1088.34, 828.41],
    [1084.67, 837.81],
    [1072.31, 849.47],
    [1067.31, 873.18],
    [1106.79, 870.69],
    [1114.4, 878.1],
    [1136.49, 871.03],
    [1132.95, 862.61],
    [1135.79, 862.45],
    [1127.29, 861.41],
    [1122.64, 854.35],
    [1118.5, 851.97],
  ])
    plant(0, x, z, 8.06 + 1.32 * Math.sin(x + z))
  for (const [x, z, h] of [
    [1064, 786, 7.21],
    [1065, 840.33, 7.83],
    [1075.45, 842.86, 8.88],
    [1096.2, 879.3, 8.97],
    [1091.4, 881.87, 7.61],
    [1080.11, 878.11, 5.8],
    [1136.5, 811.05, 6.4],
    [1159.42, 841.33, 6.35],
    [1162.74, 790.54, 7.15],
    [1109.28, 750.93, 6.55],
    [1099.68, 756.67, 6.51],
    [1122.2, 761.79, 5.45],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [1072.38, 797.45],
    [1085.37, 835.61],
    [1100.81, 816.02],
    [1124.62, 805.41],
    [1166.79, 798.43],
    [1161.34, 856.05],
    [1115.39, 884.05],
    [1072.6, 872.25],
  ])
    lamp(root, x, z)
  for (const [x, z, a] of [
    [1073.24, 831.71, -0.13],
    [1102.47, 825.27, Math.PI / 2],
    [1126.21, 808.04, -2.93],
  ]) {
    const seat = group(root, x, 0, z)
    seat.rotation.y = a
    bench(seat)
  }
  // The island is raised just above the asphalt and the white curb.
  cyl(root, white, 1142.86, 0.085, 849.61, 4.52, 0.17)
  cyl(root, 0x8f6c52, 1142.86, 0.16, 849.61, 4.24, 0.06)
  for (const [x, z, h] of [
    [1142.37, 849.48, 11.9],
    [1144.45, 851.02, 6.36],
    [1141.43, 851.33, 5.47],
  ])
    plant(0, x, z, h, 0.16)
  for (let j = 0; j < 13; j++) {
    const a = (j * 2 * Math.PI) / 13
    plant(j % 4 === 1 ? 3 : 2, 1142.86 + 3.54 * Math.cos(a), 849.61 + 3.54 * Math.sin(a), 1.11, 0.16)
  }
}

function lakeside(plant, root) {
  // Compact shade trees in the lobes of the promenade, away from
  // both the central passage and the east service deck.
  for (const [x, z] of [
    [903.69, 932.48],
    [916.46, 941.72],
    [929.59, 933.64],
    [936.9, 945.83],
    [948.42, 935.36],
    [966.89, 943.79],
    [973.8, 933.45],
    [985.7, 944.21],
    [1003.85, 934.57],
    [1011.33, 942.42],
    [1021.8, 933.14],
    [1030.54, 941.78],
    [1044, 933.91],
    [1052.19, 939.17],
    [1064.53, 933.3],
    [1074.36, 940.6],
  ])
    plant(1, x, z, 5.68 + 0.87 * Math.cos(x))
  for (const [x, z] of [
    [912, 967.32],
    [919.13, 972.06],
    [928, 974.17],
    [936.07, 976.52],
    [945.2, 977.62],
    [952.35, 977.67],
    [968.3, 976.07],
    [976, 976.27],
    [983.65, 975.79],
    [992.6, 974.8],
    [1041.96, 977.91],
    [1047.88, 977.13],
    [1054.98, 976.95],
    [1061.79, 976.51],
    [1068.3, 976.47],
    [1073.84, 976],
    [1080.65, 965.8],
    [1080.2, 944.53],
    [1094.47, 948.31],
    [1124.63, 956.13],
    [1129.04, 967.73],
    [1129.9, 958.12],
  ])
    plant(0, x, z, 7.15 + Math.cos(x))
  for (const [x, z] of [
    [931.92, 937.46],
    [953.51, 935.18],
    [981.27, 935.13],
    [1023.75, 940.81],
    [1073.65, 934.93],
  ])
    lamp(root, x, z)
}

export function housingGrounds(root, plant) {
  parkviewPlaza(root, plant)
  lakeviewCourts(root, plant)
  lakeside(plant, root)
}
