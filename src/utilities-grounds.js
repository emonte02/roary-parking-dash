import { box } from './art.js'

// West of the chiller banks, the palms and low screen sit between
// the two parallel walks. Keep the bend and zebra landing open.
function central(root, plant) {
  for (const [x, z, h] of [
    [974.43, 365.95, 8.7],
    [974.88, 372.55, 8.1],
    [975.15, 381.63, 9.02],
    [975.29, 389.81, 8.7],
    [975.45, 398.85, 9.5],
    [975.48, 406.73, 8.2],
    [1019.62, 425.17, 9.3],
    [1025.16, 427.38, 10.1],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [982.5, 368.04, 7.25],
    [982.07, 376.19, 7.9],
    [982.45, 402.02, 7.11],
    [981.86, 410.4, 6.82],
    [1021.69, 431.11, 8.8],
  ])
    plant(1, x, z, h)
  for (let i = 0; i < 4; i++) {
    const z = 371.49 + 12 * i
    box(root, i % 2 ? 0x527538 : 0x607f43, 985.33, 0.65, z, 1.54, 1.33, 11.97)
  }
  box(root, 0x55733d, 995.24, 0.7, 421.24, 17.7, 1.48, 1.41)

  // Short screened compound at the northern end of the paired plants.
  // Keep its gates inset from the three clear bays opposite CU2.
  box(root, 0xaaa797, 1014.14, 0.9, 366.62, 15.71, 1.84, 0.18)
  for (const x of [1006.39, 1021.89]) box(root, 0x908d7f, x, 0.91, 370.37, 0.17, 1.85, 7.52)
  for (const x of [1010.26, 1018.02]) {
    box(root, 0x687676, x, 0.91, 374.08, 7.68, 1.84, 0.15)
    box(root, 0xa5ada9, x, 1.79, 374, 7.74, 0.084, 0.18)
    box(root, 0x857f70, x, 0.77, 370.24, 6.83, 1.61, 3.22)
    box(root, 0xc2bfb1, x, 1.58, 370.24, 7.04, 0.1, 3.33)
  }
}

function chiller(root, plant) {
  // Leave the avenue to Innovation and the return past 31A clear.
  for (const [x, z, h] of [
    [1573.7, 211.67, 7.82],
    [1578.3, 211.55, 8.55],
    [1596.22, 201.03, 9.12],
    [1606.52, 198.77, 8.36],
    [1620.64, 203.44, 9.48],
    [1632.09, 202.53, 8.73],
    [1646.63, 198.5, 9.22],
    [1656.22, 202.15, 8.81],
    [1665.11, 204.21, 9.44],
    [1676.62, 206.1, 8.96],
    [1679, 235.01, 9.28],
    [1686.23, 235.07, 9.02],
    [1693.79, 234.61, 9.57],
    [1584.66, 235.11, 7.57],
    [1574.11, 237.24, 9.07],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1568.24, 247.05, 8.2],
    [1580.64, 244.26, 10.32],
    [1587.72, 249.44, 9.73],
    [1591.43, 237.23, 8.79],
    [1599.5, 231.49, 8.1],
    [1604.54, 236.01, 9.36],
    [1604.13, 251.76, 8.68],
    [1597.29, 265.73, 8.43],
    [1587.1, 265.21, 8.9],
    [1576.12, 266.57, 9.12],
    [1565.63, 267.47, 8.68],
    [1559.3, 267.54, 9.4],
    [1621.34, 269, 8.53],
    [1659, 245.77, 8.71],
    [1660.69, 254.66, 7.96],
    [1689.8, 247.46, 9.1],
  ])
    plant(1, x, z, h)
  box(root, 0x5f8043, 1661.15, 0.79, 245.605, 2.12, 1.63, 27.55)
  box(root, 0x5f8043, 1657.72, 0.61, 259.61, 8.92, 1.28, 1.77)
}

// The existing crossing over the canal at SW 109th is separate from
// the elevated span under construction to the west of the avenue.
function crossing(root, plant) {
  const rail = 0x5b5752
  box(root, 0x996846, 1349.08, 0.054, 3.2, 5.82, 0.11, 22.73)
  for (const x of [1346.32, 1351.84]) {
    for (const y of [0.41, 1.02]) box(root, rail, x, y, 3.2, 0.14, 0.125, 22.73)
    for (let i = 0; i <= 6; i++) box(root, rail, x, 0.55, -8.1 + i * 3.76, 0.16, 1.09, 0.16)
  }
  for (const x of [1309.07, 1328.74]) box(root, 0xbcb7ab, x, 0.48, 3.8, 0.44, 1.02, 16.33).rotation.y = 0.044
  for (const [x, z, h] of [
    [1309.58, 70.03, 10.1],
    [1309.33, 81.16, 8.7],
    [1307.54, 98.04, 8.26],
    [1341.75, 67.38, 10.1],
    [1346.88, 69.36, 9.11],
    [1351.47, 65.92, 9.7],
  ])
    plant(0, x, z, h)
}
export function utilityGrounds(root, plant) {
  central(root, plant)
  chiller(root, plant)
  crossing(root, plant)
}
