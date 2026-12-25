import { yardGates, yardPanels } from './shop-yard.js'
import { box, group, label } from './art.js'
import { campusFences } from './campus-fences.js'
import { yardFence } from './yard-fence.js'

// SW 17th, looking south. The park road runs behind the parking rows.
// Follow the verge between the two, turning down beside the stadium.
// The breaks are the fieldhouse drive, pedestrian cut-through and park gates.
export const parkRailings = [
  [433.7, 1002.31, 645.35, 1000.05],
  [645.35, 1000.05, 645.65, 1011.8],
  [898, 1061.6, 898, 994.8],
  [898, 994.8, 952.5, 994.04],
  [965, 993.86, 1148.2, 990.13],
  [1159, 989.91, 1219.6, 987.95],
  [1231, 966, 1234.6, 1058],
]

// The sculpture yard already has its own west and south mesh. Keep the
// service entrances on both sides of West 2 and the West 3 walk open.
export const shopFences = [
  [260.5, 884, 261.4, 946.7],
  [261.4, 946.7, 265.36, 946.7],
  [265.36, 946.7, 265.36, 948.21],
  [274.2, 883, 332.3, 882.1],
  [345, 882.1, 388, 883],
  [400.2, 885.8, 405.8, 885.8],
  [411.4, 890, 411.7, 911.6],
  [411.75, 915.6, 412, 942.2],
  [412, 942.2, 410.5, 942.3],
  [396.4, 942.65, 361, 943.1],
]

// The Wertheim service road leads to the fairgrounds. Model the rolling
// gate retracted alongside the mesh, leaving the paved opening usable.
export const eastLotFences = [
  [1359, 962.5, 1359, 976.2],
  [1359, 981, 1359.35, 1015.6],
  [1375.2, 1018.7, 1648.5, 1004.8],
  // North sidewalk and the landscaped return beside SW 108th.
  [1376, 944, 1395, 943.5],
  [1397, 946.2, 1444, 944],
  [1444, 944, 1450, 939.7],
  [1450, 939.7, 1478, 939],
  [1492, 955, 1615, 948.8],
  [1646, 957, 1646.5, 965.5],
]

// Lot 5 has two narrow raised islands along the east edge of the
// paved apron. Leave both aisle mouths and the pedestrian break open.
export const eastIslands = [
  [1646.6, 966, 1647, 974],
  [1647.4, 981, 1648, 990],
  [1648.4, 998, 1648.5, 1004.8],
]

export function perimeterFences(root, plant, fieldScreens) {
  yardFence(root, parkRailings, 'picket')
  yardFence(
    root,
    [...shopFences, ...eastLotFences, ...eastIslands, ...campusFences, ...yardPanels],
    'chain',
    fieldScreens,
  )
  for (const [x, z, u, v, height] of yardGates) {
    // Closed double leaves. Their mesh and collision share the perimeter draw.
    const frame = group(root, (x + u) / 2, 0, (z + v) / 2)
    frame.rotation.y = Math.atan2(z - v, u - x) + Math.PI
    const width = Math.hypot(u - x, v - z)
    const steel = 0xa2abad
    for (const side of [-1, 1]) {
      box(frame, steel, (side * width) / 2, 1.3, 0, 0.17, 2.6, 0.17)
      box(frame, steel, side * 0.06, height / 2, 0, 0.085, height, 0.085)
      for (const y of [0.13, height - 0.09])
        box(frame, steel, (side * width) / 4, y, 0, width / 2, 0.08, 0.08)
    }
    box(frame, 0xf2f1eb, -0.72, 1.47, 0.07, 1.04, 0.62, 0.04)
    label(frame, 'RESTRICTED ACCESS', -0.72, 1.47, 0.095, 0.98, 0.29).userData.detailDistance = 22
    box(frame, 0x30383b, -width / 2 - 0.36, 0.42, -0.36, 0.54, 0.84, 0.5)
  }
  for (const [x, z, u, v] of eastIslands) {
    const w = Math.hypot(u - x, v - z)
    const angle = Math.atan2(z - v, u - x)
    box(root, 0xcfc9ba, (x + u) / 2, 0.06, (z + v) / 2, w + 0.4, 0.12, 1.04).rotation.y = angle
    box(root, 0x81925b, (x + u) / 2, 0.123, (z + v) / 2, w, 0.02, 0.76).rotation.y = angle
  }

  // Stowed frame of the sliding gate, parallel to the last row of bays.
  for (const y of [0.18, 1.42]) box(root, 0x737d80, 1379.5, y, 1018.78, 8.6, 0.06, 0.06).rotation.y = 0.051
  for (let i = 0; i <= 4; i++) box(root, 0x737d80, 1375.2 + i * 2.15, 0.8, 1019 - i * 0.11, 0.06, 1.3, 0.06)

  // Capped masonry gateposts either side of the park access lanes.
  for (const [x, z] of [
    [952.5, 994.04],
    [965, 993.86],
    [1148.2, 990.13],
    [1159, 989.91],
    [1219.6, 987.95],
  ]) {
    box(root, 0xc4b59e, x, 1.08, z, 0.53, 2.16, 0.53)
    box(root, 0xe3d9c8, x, 2.2, z, 0.63, 0.1, 0.63)
  }

  // Clipped privet inside the boundary. Keep sightlines through the gates.
  function hedge(x, z, u, v, height) {
    const count = Math.ceil(Math.hypot(u - x, v - z) / (height * 0.75))
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      plant(2, x + t * (u - x), z + t * (v - z), height + Math.sin(i * 7.6) * 0.06)
    }
  }
  hedge(247.8, 676, 247.8, 685.8, 2.35)
  hedge(247.8, 700, 247.8, 720, 2.35)
  hedge(379, 702, 380, 718, 2.35)
  hedge(1377, 943.5, 1394, 943, 1.25)
  hedge(1398, 945.7, 1443, 943.5, 1.25)
  hedge(1451, 939.25, 1477, 938.55, 1.25)
  hedge(1493, 954.5, 1614, 948.4, 1.25)
  hedge(917, 993.95, 951, 993.5, 1.36)
  hedge(966, 993.3, 1147, 989.55, 1.36)
  hedge(1160, 989.25, 1218, 987.3, 1.36)
  hedge(275, 882.45, 332, 881.55, 2.05)
  hedge(346, 881.55, 387, 882.45, 2.05)
  hedge(412, 891, 412.3, 911, 2.05)
  hedge(412.3, 916, 412.6, 941.5, 2.05)
  hedge(395.6, 942.4, 361.8, 942.8, 2.05)
}
