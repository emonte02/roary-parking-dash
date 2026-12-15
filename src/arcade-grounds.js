export function arcadeGrounds(plant) {
  // Broad shade along the uncovered library route, with space on the
  // southwest side for the lower V-shaped gallery and both stair exits.
  for (const [x, z, h] of [
    [1105.73, 550.24, 10.81],
    [1112.91, 542.65, 11.14],
    [1119.38, 535.44, 9.9],
    [1125.97, 528.82, 10.25],
    [1134.1, 549.67, 9.15],
  ])
    plant(1, x, z, h)

  // The two passages meet beside a shallow planter. Keep the planting
  // below the openings and leave the splayed turn on the DM side clear.
  for (let i = 0; i < 8; i++) plant(2, 1136.3, 660.12 + i, 0.72, 0.3)
  for (const x of [1105.45, 1112.47]) {
    for (let j = 0; j < 7; j++) plant(2, x, 646.62 + j * 0.93, 0.91)
    plant(0, x, 648.16, 7.9)
  }
  for (const [x, z] of [
    [1106.25, 661.83],
    [1112.1, 661.92],
    [1118.35, 661.98],
    [1125.45, 662.24],
  ])
    plant(0, x, z, 8.2)

  function palms(points) {
    for (const [x, z] of points) plant(0, x, z, 9.85 + 1.18 * Math.sin(x + z))
  }
  const row = [1334.53, 1341.67, 1348.88, 1356.24, 1363.92, 1371.52, 1379.02, 1386.33, 1391.64]
  palms(row.map((x) => [x, 785.1 + 0.22 * Math.cos(x)]))
  palms(row.map((x) => [x + 0.33, 812.36 + 0.08 * Math.sin(x)]))
  palms(
    [1329.9, 1338.4, 1347.53, 1356.85, 1366.32, 1375.51, 1384.98, 1394.5, 1416.8].map((x) => [
      x,
      801.0 + 0.006 * (x - 1330),
    ]),
  )
  palms(
    [1326.7, 1333.7, 1340.87, 1348.33, 1355.44, 1362.67, 1370.35, 1377.11, 1384.99, 1391.6].map((x) => [
      x,
      893.08 + 0.38 * Math.sin(x),
    ]),
  )
  palms(
    [1320.1, 1327.2, 1333.8, 1341.3, 1348.75, 1356.86, 1363.79, 1370.6, 1377.62, 1384.35, 1391.9].map((x) => [
      x,
      697.65 + 0.26 * Math.cos(x),
    ]),
  )
  palms([716.3, 723.1, 730.5, 737.37].map((z) => [1301.78, z]))
  palms(
    [711.4, 716.59, 745.96, 752.27, 759.2, 765.5, 771.7, 822.83, 829.11, 835.48, 841.68, 876.44, 882.51].map(
      (z) => [1400.34 + 0.17 * Math.sin(z), z],
    ),
  )
  for (const z of [756.82, 766.41, 776.18, 785.46, 817.48, 827.16, 836.5]) {
    plant(0, 1425.2 + 0.34 * Math.sin(z), z, 8.79)
    plant(0, 1420.65 + 0.58 * Math.cos(z), z + 1.6, 7.44)
  }
}
