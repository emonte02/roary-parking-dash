// Curbside details are separate from the four buildings. Their driveways,
// terrain and footways use the same survey frame as the roads generator.
import { CylinderGeometry, SphereGeometry } from 'three'
import { box, combine, cyl, group, mesh } from './art.js'

function theater(root, plant) {
  // The walk divides beneath two ranks of palms. Keep the opening
  // between them wide enough to see the drum from the street.
  for (const [x, z, h] of [
    [1284.8, 916.7, 10.6],
    [1289.5, 916.3, 11.1],
    [1294.6, 916.4, 10.8],
    [1290.2, 921.47, 8.2],
    [1295, 921.14, 8.6],
    [1289.95, 930.28, 9.37],
    [1283.43, 930.31, 10.48],
    [1298.45, 930.33, 10.15],
    [1305.65, 930.26, 10.46],
    [1312.34, 930.68, 9.22],
    [1315.79, 919.8, 10.9],
    [1314.55, 924.4, 10.52],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1246, 928, 11],
    [1240, 932, 9.95],
    [1234.37, 941.37, 12.35],
    [1320.6, 950.34, 10.61],
    [1323.9, 956.7, 12.49],
    [1315.8, 960.34, 10.74],
    [1325.5, 962.33, 8.47],
    [1341, 963.5, 8.19],
    [1340.02, 970.9, 9.16],
    [1355.1, 976.81, 8.27],
    [1356.7, 986.3, 11.3],
    [1357.16, 996.21, 10.4],
    [1358.46, 1006.28, 9.79],
    [1354.76, 1033.47, 10.96],
    [1343.65, 1038.3, 10.18],
    [1329, 1043.3, 8.86],
    [1253.15, 1055.15, 10.4],
  ])
    plant(1, x, z, h)
  for (let i = 0; i < 9; i++) plant(1, 1233.32 + i * 0.43, 968 + i * 10.25, 10.37 + 1.8 * Math.sin(i))
  // Lighting beside both ends of the path, outside the arcades.
  for (const [x, z] of [
    [1251, 958.6],
    [1276.2, 945.25],
    [1312.2, 944.84],
    [1329.06, 957.16],
  ]) {
    cyl(root, 0x353b3c, x, 1.95, z, 0.065, 3.9)
    cyl(root, 0xf4edd8, x, 3.95, z, 0.24, 0.18)
    cyl(root, 0x353b3c, x, 4.1, z, 0.35, 0.13)
  }
}

// A static bronze on the south end of the island. Keep fine details in
// one mesh and only the stone plinth in the pedestrian collision index.
function memorial(root, x, z) {
  const stone = 0xddd4c2
  box(root, stone, x, 0.22, z, 1.45, 0.44, 1.52)
  box(root, 0xf3e9d6, x, 0.47, z, 1.5, 0.09, 1.58)
  const cast = group(root, x, 0.51, z)
  const bronze = 0x94733d,
    dark = 0x66502f
  const ball = new SphereGeometry(1, 8, 6)
  const coat = new CylinderGeometry(0.262, 0.213, 0.68, 8)
  mesh(cast, coat, bronze, 0, 1.125, 0, 1, 1, 0.64)
  mesh(cast, ball, bronze, 0, 1.48, 0, 0.132, 0.12, 0.104)
  mesh(cast, ball, bronze, 0, 1.65, 0.014, 0.117, 0.153, 0.122)
  mesh(cast, ball, dark, 0, 1.737, -0.009, 0.123, 0.093, 0.126)
  box(cast, dark, 0, 1.32, 0.157, 0.047, 0.295, 0.021)
  for (const side of [-1, 1]) {
    const foot = side * 0.114
    mesh(cast, ball, dark, foot, 0.054, 0.039, 0.086, 0.059, 0.156)
    cyl(cast, bronze, foot, 0.486, 0, 0.092, 0.837).rotation.z = side * 0.022
    mesh(cast, ball, bronze, side * 0.242, 1.28, 0.018, 0.085, 0.212, 0.092).rotation.z = side * 0.19
    mesh(cast, ball, bronze, side * 0.155, 1.092, 0.163, 0.172, 0.069, 0.072).rotation.y = side * 0.54
    mesh(cast, ball, bronze, side * 0.03, 1.053, 0.226, 0.081, 0.05, 0.06)
  }
  combine(cast)
}

function avenue(root, plant) {
  // Two heights of palms and the low hedge frame the view up the island.
  for (const x of [1619.45, 1626.84]) {
    for (let i = 0; i < 5; i++) {
      const z = 711.45 + 7.89 * i
      cyl(root, 0x905538, x, 0, z, 1.12, 0.054)
      plant(0, x, z, 12.46 + Math.sin(i) * 0.62)
      if (i < 4) plant(0, x, z + 3.9, 5.36 + 0.53 * Math.cos(i))
    }
  }
  for (const x of [1608.4, 1638.03])
    for (let i = 0; i < 5; i++) plant(0, x, 722.6 + 7 * i, 10.64 + 0.84 * Math.cos(i))
  for (const x of [1596.2, 1637.65])
    for (const z of [697, 706, 715]) plant(1, x + (x < 1600 ? -4 : 0), z, 9.58)
  memorial(root, 1623.18, 746.08)
  for (const dx of [-1.16, 1.16]) {
    box(root, 0x35552e, 1623.18 + dx, 0.28, 745.88, 0.66, 0.56, 2.45)
    for (let i = 0; i < 4; i++) plant(2, 1623.18 + dx, 745.17 + i * 0.54, 0.81)
  }
  box(root, 0x476631, 1623.18, 0.19, 747.6, 3.28, 0.36, 1.04)
  for (let j = -4; j <= 4; j++) plant(3, 1623.18 + j * 0.35, 747.74, 0.79)
}

export function southGrounds(root, plant) {
  theater(root, plant)
  avenue(root, plant)
  // Twin palms at the tip of the studio lawn beside the east walk.
  for (const z of [933.48, 941.22, 949.22, 957.2]) plant(0, 455.15, z, 8.46 + Math.cos(z))
  plant(1, 454.4, 960.9, 8.7)
  plant(1, 424.33, 925.9, 7.76)
  plant(1, 453.44, 933.4, 6.68)
  // The arrival circle has one low island. Planting around its outside
  // leaves a direct view of the weather center canopy from the curb.
  plant(0, 176.6, 837.7, 6.82)
  for (const [x, z, h] of [
    [160.7, 828, 10.6],
    [162.3, 845.62, 9.3],
    [173.4, 852.4, 11.27],
    [187, 850.5, 9.76],
    [224.3, 849.16, 9.64],
    [232.4, 845.8, 8.76],
  ])
    plant(1, x, z, h)
}
