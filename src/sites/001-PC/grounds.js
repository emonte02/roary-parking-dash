import { perryMemorial } from './memorial.js'
import { box, cyl, group } from '../../art.js'
import { bronze, concrete, shade } from '../../core-art.js'
import { paving, planter } from '../../plazas.js'
import { clearForProp } from '../../route.js'

function forecourt(root, plant) {
  // The mall paths and garden end at the north edge of these paving bays.
  // The GC connector continues in the common pavement mesh to the east.
  paving(root, 1183.4, 628.25, 46, 28.5)
  const joint = 0xab9981
  for (const z of [615.8, 625.8]) box(root, joint, 1183.4, 0.04, z, 46, 0.018, 0.22)
  for (const x of [1160.57, 1206.23]) box(root, joint, x, 0.04, 628.3, 0.28, 0.018, 28.4)
  for (const x of [1162.5, 1199.4])
    for (const z of [619.4, 622.4]) {
      box(root, bronze, x, 0.041, z, 0.6, 0.016, 0.34)
      for (const s of [-0.18, 0, 0.18]) box(root, shade, x + s, 0.054, z, 0.055, 0.014, 0.3)
    }
  // Folded vermilion steel on a low plinth, offset west of the mall axis.
  const red = group(root, 1175.7, 0, 617.55)
  cyl(red, 0xb6a78e, 0, 0.145, 0, 1.7, 0.29)
  box(red, 0xa42817, 0, 0.95, 0, 2.34, 1.42, 0.19).rotation.z = -0.36
  for (const s of [-1, 1]) {
    const fold = group(red, 0.46 * s, 1.25, 0)
    fold.rotation.y = s * 0.83
    box(fold, s > 0 ? 0xe04523 : 0xc62d13, 0, 0, 0, 0.21, 2.37, 1.24).rotation.z = -s * 0.43
    box(fold, 0xe34e22, 0.74 * s, 0.44, 0, 1.1, 0.17, 1.25).rotation.z = s * 0.28
  }
  planter(root, plant, 1195.6, 630.8, 1.54)
  // The north landing wraps a raised bed on the left of the lower stairs.
  box(root, concrete, 1190.65, 0.91, 631.64, 6.32, 1.82, 7)
  box(root, 0x57422e, 1190.65, 1.82, 631.64, 5.96, 0.05, 6.64)
  for (const x of [1188.9, 1190, 1191.6, 1192.6]) {
    plant(0, x, 630.1 + Math.sin(x), 10 + 2 * Math.sin(2 * x))
    for (const z of [628.8, 633.6]) plant(2, x, z, 2.62)
  }
  box(root, 0xd2c8b6, 1194, 0.36, 637.87, 9.85, 0.72, 4.85)
  box(root, 0x645040, 1194, 0.73, 637.87, 9.29, 0.08, 4.34)
  for (let i = 0; i < 8; i++) {
    plant(i % 3 === 0 ? 3 : 2, 1189.98 + i * 1.13, 636.55, 1.25 + 0.23 * (i % 3))
    plant(2, 1190.15 + i * 1.1, 639.12, 1.36)
  }
  plant(1, 1195.16, 637.4, 7.14)
  plant(0, 1197.52, 637.8, 8.55)
  // Palms and low ground cover tucked to the west of the named stair.
  for (const z of [630.7, 635.6]) {
    plant(0, 1157.85, z, 8.2)
    for (const x of [1156.7, 1157.9, 1159.1]) plant(2, x, z + 0.39, 1.33)
  }
}

function court(root, plant) {
  // Leave the painted road and the vehicle sweep to the shared road mesh.
  // A short band of bollards marks the pedestrian side of the concrete lip.
  paving(root, 1182.45, 693.68, 9.7, 3.77)
  for (let i = 0; i < 6; i++) {
    const x = 1178.7 + 1.55 * i
    if (!clearForProp(x, 693.95, 0.17)) continue
    cyl(root, 0x72665a, x, 0.1, 693.95, 0.17, 0.2)
    cyl(root, 0xe1ae40, x, 0.64, 693.95, 0.121, 1.12)
    cyl(root, 0xffe3a2, x, 1.06, 693.95, 0.128, 0.12)
  }
  // Enclosure beside the service apron, with louvers and capped returns.
  box(root, concrete, 1169.1, 0.94, 694.17, 9.55, 1.88, 0.28)
  for (const x of [1164.46, 1173.74]) box(root, concrete, x, 0.94, 692.82, 0.28, 1.88, 2.42)
  for (const x of [1166, 1169.1, 1172.2]) {
    box(root, shade, x, 1.2, 692.88, 2.25, 2.4, 1.43)
    box(root, 0xb8b6aa, x, 2.38, 692.88, 2.36, 0.16, 1.54)
    for (const y of [2.05, 2.18]) box(root, bronze, x, y, 693.61, 2.16, 0.075, 0.12)
  }
  // The service face opens onto lawn. Keep the loading approach free.
  for (const x of [1145, 1153, 1161]) plant(2, x, 696.4, 0.62)
}

function sideGardens(root, plant) {
  // Pale side walks continue past the ends of both porticoes.
  for (const [x, z, w, h] of [
    [1229.5, 683.9, 22.2, 9.5],
    [1140.8, 683, 15.4, 8.2],
  ]) {
    box(root, 0xd8cfbf, x, 0.02, z, w, 0.052, h)
    for (let i = 2; i < w; i += 2.3) box(root, 0xb2a898, x - w / 2 + i, 0.048, z, 0.022, 0.006, h)
  }
  box(root, 0xd8cfbf, 1220.1, 0.022, 686.65, 4.2, 0.052, 3.52)
  box(root, 0xd8cfbf, 1149.94, 0.022, 682.04, 3.07, 0.052, 5.8)
  // Garden walls under the shade trees, parallel to the east windows.
  box(root, concrete, 1231, 0.21, 667, 5.2, 0.42, 21)
  box(root, 0x544534, 1231, 0.433, 667, 4.8, 0.05, 20.6)
  for (const z of [658.8, 667.2, 675.2]) plant(1, 1231, z, 10.9)
  for (let i = 0; i < 14; i++) for (const x of [1229.7, 1231.9]) plant(2, x, 657.7 + 1.43 * i, 1.19)
  // Paved route from the north side of the arcade to the PC canopy.
  paving(root, 1220.95, 694.45, 4.36, 11.9)
  box(root, concrete, 1218.49, 0.21, 692.04, 1.05, 0.42, 6.4)
  for (let i = 0; i < 7; i++) plant(2, 1218.54, 689.5 + i * 0.83, 1.22)
  for (const [x, z] of [
    [1224.5, 697.1],
    [1224.2, 694.6],
    [1226.6, 695.4],
  ])
    plant(0, x, z, 9.5)
  for (let j = 0; j < 7; j++) plant(2, 1224.1, 692.5 + j * 1.13, 1.43)
  for (let j = 0; j < 9; j++) plant(2, 1216.42 + j * 1.15, 712.8, 1.15)
  for (let j = 0; j < 8; j++) plant(2, 1223.65 + j * 0.86, 691.1, 1.1)
  box(root, concrete, 1138, 0.31, 674.4, 5.7, 0.62, 6.3)
  for (const x of [1136.6, 1138.4, 1140]) plant(0, x, 674.2, 11.8)
  for (let i = 0; i < 6; i++) plant(3, 1135.7 + i * 0.9, 676.9, 1.08)
}

export function approaches(root, plant, surveyed) {
  paving(root, 1183.4, 662.5, 82, 40)
  paving(root, 1183.4, 687.15, 70, 9.3)
  forecourt(root, plant)
  court(root, plant)
  sideGardens(root, surveyed)
  for (const [x, z] of [
    [1217.35, 705.1],
    [1218.55, 706.9],
  ])
    surveyed(0, x, z, 7.1)
  for (let i = 0; i < 4; i++) for (const x of [1217.2, 1218.4]) surveyed(2, x, 704.25 + i * 1.12, 1.24)
  perryMemorial(root, surveyed)
}
