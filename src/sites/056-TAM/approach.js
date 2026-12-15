import { box, cyl, label, navy } from '../../art.js'
import { face } from '../../core-art.js'
import { rect } from '../../plan-ring.js'

const stone = 0xe5ded1,
  shade = 0xb5b3b0,
  slate = 0xa0a19e,
  rim = 0xbcb5a9
const iron = 0x505b60

function lamp(root, x, z) {
  cyl(root, iron, x, 2.14, z, 0.067, 4.28)
  cyl(root, 0xf3e6c5, x, 4.32, z, 0.192, 0.29)
  cyl(root, iron, x, 4.49, z, 0.42, 0.093)
}
function monument(root, x, z, yaw) {
  const g = face(root, x, z, yaw)
  box(g, 0x8d8980, 0, 0.15, 0, 1.78, 0.27, 0.38)
  box(g, navy, 0, 0.78, 0, 1.74, 1.02, 0.23)
  box(g, 0xe1ae46, 0, 1.37, 0, 1.74, 0.21, 0.25)
  label(g, 'Tamiami Hall', 0, 0.87, 0.129, 1.62, 0.29, 0, null)
  label(g, 'FIU', 0, 1.38, 0.132, 0.52, 0.21, 0, null, '#173353', 'Georgia')
}
function table(root, x, z) {
  cyl(root, iron, x, 0.48, z, 0.06, 0.89)
  cyl(root, 0xc0c4bf, x, 0.9, z, 0.54, 0.075)
  for (const s of [-1, 1]) {
    const chair = face(root, x, z + s * 0.89, s > 0 ? Math.PI : 0)
    box(chair, 0x8b999b, 0, 0.52, 0, 0.48, 0.064, 0.45)
    box(chair, 0xb4bab5, 0, 0.765, -0.205, 0.46, 0.405, 0.052)
    for (const dx of [-0.174, 0.174]) box(chair, iron, dx, 0.28, 0, 0.038, 0.47, 0.38)
  }
}

// Low ground cover follows a tapered bed, leaving its two ends open.
function bed(plant, sheet, ring, trees) {
  sheet.flat(ring, 0.069, 0x777853)
  for (const [x, z, h] of trees) plant(0, x, z, h)
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length]
    const n = Math.floor(Math.hypot(x - u, z - v) / 1.16)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      plant(j % 5 === 1 ? 3 : 2, x + (u - x) * t, z + (v - z) * t, 0.63 + 0.21 * Math.cos(i * 7 + j * 3))
    }
  }
}

function courtyard(root, sheet, plant) {
  // The shared serpentine paths end at the north and south cuts. The
  // forecourt widens under the footbridge to serve the recessed doors.
  sheet.flat(
    [
      [953.3, 947],
      [961.3, 947],
      [961.3, 953],
      [962.7, 958.9],
      [960.12, 959],
      [959.96, 968.4],
      [970.28, 968.55],
      [970.48, 973.7],
      [963, 975],
      [955, 975],
      [951, 973.84],
      [951, 971.39],
      [954.32, 971.57],
      [954.59, 962.46],
      [953.25, 961.05],
      [951.26, 960.41],
      [952.75, 952.5],
    ],
    0.05,
    stone,
  )
  sheet.flat(
    [
      [954.1, 959.43],
      [960.6, 959.6],
      [960.4, 968.58],
      [970.3, 968.69],
      [970.5, 972.33],
      [953.29, 971.83],
    ],
    0.055,
    shade,
  )
  sheet.flat(
    [
      [953.3, 947],
      [954.98, 947],
      [954.23, 953],
      [954.4, 956.5],
      [955.16, 959.47],
      [952, 959.23],
    ],
    0.058,
    slate,
  )
  // Joint lines only cross the paved panels. Narrow darker returns
  // under the bridge separate the two landing aprons at walking height.
  for (let j = 0; j < 11; j++)
    sheet.flat(rect(954.69, 948.1 + 2.47 * j, 960.23, 948.132 + 2.47 * j), 0.061, 0x9e9c90)
  sheet.flat(rect(954.29, 967.11, 959.95, 969.36), 0.057, 0xa8a5a0)
  for (const x of [956.09, 958.85]) sheet.flat(rect(x, 947, x + 0.034, 974.32), 0.0615, 0xa19c91)
  bed(
    plant,
    sheet,
    [
      [947.7, 952.61],
      [951.35, 950.42],
      [952.38, 951.8],
      [951.01, 959.76],
      [946.72, 958.66],
    ],
    [
      [948.9, 956.21, 7.7],
      [951.36, 953.05, 8.6],
    ],
  )
  bed(
    plant,
    sheet,
    [
      [962.38, 949.34],
      [970.77, 951.1],
      [970, 958.08],
      [963.22, 957.99],
      [962, 952.18],
    ],
    [
      [964.38, 953.28, 9.2],
      [969, 956.85, 6.65],
    ],
  )
  lamp(root, 952.57, 955.7)
  lamp(root, 961.54, 952.74)
  // The top of the gold sign sits below the portal sight line.
  monument(root, 963.35, 949.05, Math.PI + 0.24)
  const call = face(root, 951.1, 951.89, -2.57)
  box(call, 0x203453, 0, 1.63, 0, 0.32, 3.2, 0.31)
  box(call, 0x9eabb1, 0, 1.31, 0.17, 0.205, 0.44, 0.054)
  cyl(call, 0x60c1eb, 0, 3.3, 0, 0.136, 0.17)
}

function patio(root, sheet, plant) {
  sheet.flat(
    [
      [904.4, 950],
      [907.6, 950],
      [909.72, 952.22],
      [918.24, 950.85],
      [945.3, 957.48],
      [944.4, 961.94],
      [922.58, 956.66],
      [919.25, 969.52],
      [913.96, 968.18],
      [910.25, 966.09],
      [906.91, 962.69],
      [904.62, 956.9],
    ],
    0.051,
    stone,
  )
  sheet.flat(
    [
      [911.38, 952.09],
      [918.51, 951.67],
      [945.1, 957.99],
      [944.57, 961.44],
      [922.41, 956.06],
      [919.7, 967],
      [916.9, 965.4],
    ],
    0.055,
    shade,
  )
  sheet.flat(
    [
      [906.74, 956.4],
      [910.48, 961.65],
      [916, 966.31],
      [919.05, 967.5],
      [918.94, 969.31],
      [914, 968.12],
      [908.07, 963.26],
    ],
    0.056,
    slate,
  )
  bed(
    plant,
    sheet,
    [
      [909.21, 948.69],
      [914, 948.16],
      [929, 951.92],
      [937.87, 954.65],
      [933.23, 954.65],
      [917.5, 950.63],
      [911.94, 951.01],
    ],
    [
      [910.32, 949.45, 7.33],
      [916.38, 949.38, 8.05],
      [925.27, 951.72, 6.78],
      [933.9, 953.51, 8.31],
    ],
  )
  bed(
    plant,
    sheet,
    [
      [903.09, 953.08],
      [904.48, 957.12],
      [907.39, 962.74],
      [910.23, 965.45],
      [907.87, 964.58],
      [904.68, 961.1],
      [903, 958],
    ],
    [
      [904.44, 958.17, 8.2],
      [908.11, 963.96, 7.5],
    ],
  )
  for (const [x, z] of [
    [909.77, 959.35],
    [916.1, 964.31],
    [919.11, 957.16],
    [924.6, 955.02],
    [928.55, 955.97],
  ])
    table(root, x, z)
  lamp(root, 913.15, 950.27)
  monument(root, 902.71, 953.93, -2.23)
}

function terrace(root, sheet, plant) {
  sheet.flat(
    [
      [987.77, 943.14],
      [990.23, 944.86],
      [987.91, 948.98],
      [987.8, 952.14],
      [1017.83, 948.87],
      [1018.8, 957.43],
      [980.14, 961.48],
      [973.5, 960.47],
      [969.95, 958.68],
      [971.22, 953.98],
      [984.04, 952.45],
      [984.02, 948.5],
    ],
    0.051,
    stone,
  )
  sheet.flat(
    [
      [972, 956.46],
      [1017.8, 951.45],
      [1018.4, 957.16],
      [980.28, 961.55],
      [970.51, 959.32],
    ],
    0.055,
    shade,
  )
  for (const x of [975, 978.28, 991.3, 994.2]) table(root, x, 957.03 - (x - 978) * 0.11)
  bed(
    plant,
    sheet,
    [
      [971.91, 952.79],
      [979.04, 949.5],
      [982.54, 950.56],
      [981.17, 952.05],
    ],
    [
      [973.03, 951.99, 8.34],
      [980.53, 951, 8.66],
    ],
  )
  bed(
    plant,
    sheet,
    [
      [991.8, 949.45],
      [1003.24, 948.16],
      [1014.92, 947.29],
      [1016.8, 948.63],
      [992.4, 951.52],
    ],
    [
      [994.91, 950.03, 8.11],
      [1000.14, 949.35, 7.2],
      [1010.59, 947.96, 8.43],
    ],
  )
  lamp(root, 983.54, 951.55)
}

// Stop at the service drive. South loading markings and parking are shared.
export function approaches(root, sheet, plant) {
  courtyard(root, sheet, plant)
  patio(root, sheet, plant)
  terrace(root, sheet, plant)
  sheet.flat(
    [
      [1063.53, 948.21],
      [1077.41, 946.93],
      [1080, 949],
      [1080, 963],
      [1078.2, 964.54],
      [1073.43, 964.42],
      [1072.86, 951.27],
      [1063.85, 952.23],
    ],
    0.052,
    stone,
  )
  for (let j = 0; j < 5; j++)
    sheet.flat(rect(1073.69, 949.9 + j * 3.13, 1079.94, 949.94 + j * 3.13), 0.056, rim)
  for (const z of [953.36, 959.14, 963.81]) {
    cyl(root, 0xd1b247, 1074.35, 0.55, z, 0.092, 1.08)
    cyl(root, 0xfcf4d5, 1074.35, 0.88, z, 0.096, 0.12)
  }
}
