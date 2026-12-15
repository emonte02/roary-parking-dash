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
  for (const x of [1149.8, 1155.9, 1162.1]) {
    plant(0, x, 701.4, 8.4 + 0.8 * Math.sin(x))
    for (let i = -1; i <= 1; i++) plant(i === 1 ? 3 : 2, x + i, 701.5, 1.21)
  }
  for (const z of [690.25, 695.65]) {
    plant(0, 1220.05, z, 8.77)
    for (let i = -1; i <= 1; i++) plant(2, 1220.15 + i, z + 0.67, 1.3)
  }
}

export function approaches(root, plant) {
  paving(root, 1183.4, 662.5, 82, 40)
  paving(root, 1183.4, 687.15, 70, 9.3)
  forecourt(root, plant)
  court(root, plant)
}
