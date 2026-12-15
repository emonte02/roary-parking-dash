// Garage verges registered to the portal corners. Leave the line to each
// overhead sign open from the approach lane, including the chase view.
export function stationGrounds(plant) {
  // Panther's two small groups of palms along the trail.
  for (const [x, z, h] of [
    [557.28, 289.7, 9.35],
    [563.08, 287.27, 8.28],
    [562.88, 291.74, 8.96],
    [566.15, 288.25, 9.81],
    [570.21, 291.97, 9.2],
    [573.92, 287.47, 8.17],
    [585.43, 291.72, 8.81],
    [590.4, 288.52, 8.9],
    [596.16, 290.27, 9.91],
    [602.67, 286.86, 8.72],
    [609.31, 291.21, 8.56],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [537.38, 289.52, 12.41],
    [551.98, 289, 10.8],
    [617.15, 287.21, 11.65],
    [633.23, 291.21, 11.76],
    [633.54, 341.08, 10.67],
    [632.91, 360.55, 9.9],
    [632.35, 380.07, 10.69],
  ])
    plant(1, x, z, h)
  for (const z of [297.92, 313.79, 341.44, 347.92, 353.95, 360.73, 378.72])
    plant(0, 628.08, z, 7.86 + 0.69 * Math.sin(z))
  for (const x of [543.9, 551.61, 559.2, 566.17, 574.28, 588.1, 595.16, 602.4, 610.22, 618.7])
    plant(0, x, 383.41, 8.61 + 0.81 * Math.cos(x))

  // A row along Red's south walk, returning along the east side between
  // the towers. The north work zone by the bridge stays open.
  for (let i = 0; i < 15; i++) {
    const x = 1213.18 + 5.04 * i
    plant(0, x, 193.12 + 0.26 * Math.sin(i), 8.13 + 0.77 * Math.sin(x))
  }
  for (const z of [125.96, 150.95, 157.68, 164.1, 170.12, 188.57]) plant(0, 1303.28, z, 7.85)
  for (const [a, b] of [
    [1211, 1225],
    [1231, 1265],
    [1272, 1282],
  ])
    for (let x = a; x <= b; x += 1.19) plant(2, x, 191.85, 1.28)
  // The three shaded runs below the Tech Station shops, split at the
  // circle, central walk and bridge approaches.
  for (const x of [1059.72, 1069.19, 1079.7, 1089.22, 1096.65, 1111.19, 1120.21, 1131.46, 1140.21, 1149.3])
    plant(0, x, 198.91 + 0.31 * Math.cos(x), 7.7 + 0.77 * Math.sin(x))
  for (const [x, z, h] of [
    [1059.6, 205.47, 9.71],
    [1072.39, 206.19, 10.65],
    [1092.83, 204.6, 11.68],
    [1115.14, 204.37, 11.35],
    [1125.91, 202.59, 8.83],
    [1142.57, 204.01, 9.81],
    [1165.74, 183.55, 8.35],
    [1189.74, 177.31, 9.23],
    [1189.71, 127.58, 9.49],
  ])
    plant(1, x, z, h)
}
