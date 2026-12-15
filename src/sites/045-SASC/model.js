import { building } from '../../facades.js'
import * as T from 'three'
import { glazing, sky } from '../../materials.js'
import { box, cyl, group, label, navy, white } from '../../art.js'
import { benches, doors, paving, planter } from '../../plazas.js'
import { scale } from '../../streets.js'
const stone = 0xe4d6bb

export function studentSuccess(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'SASC', rings, mainFaces)
}

function welcomePlaza(ss, plant) {
  paving(ss, 0, 13, 46, 23)
  // Raised letters and a deep limestone portal surround the glazed entrance.
  for (const s of [-1, 1]) {
    box(ss, 0xede5d6, s * 16.69, 8.9, 2.42, 1.46, 17.8, 4.8)
    box(ss, white, s * 16.69, 9.08, 4.91, 1.57, 18.14, 0.33)
    planter(ss, plant, s * 18.65, 9.4, 2.12)
    planter(ss, plant, s * 18.65, 19.4, 2.12)
    for (let k = 0; k < 4; k++) box(ss, 0xd5c8af, s * 13.98, 0.084, 9.3 + k * 3.9, 5, 0.17, 2.8)
  }
  box(ss, 0xf7f4ec, 0, 16.95, 2.8, 34.92, 2.4, 4.61)
  box(ss, 0xb2a18c, 0, 15.72, 3.14, 32, 0.17, 3.82)
  for (let i = 0; i < 4; i++) box(ss, 0x718989, 0, 3.76 + i * 2.92, 1.86, 32, 0.094, 0.21)
  doors(ss, 0, 1.94, 4)
  for (let i = -3; i <= 3; i++) {
    cyl(ss, 0xbbb8ad, i * 3.52, 0.54, 7.41, 0.21, 1.08)
    cyl(ss, white, i * 3.52, 1.04, 7.41, 0.22, 0.1)
  }
  benches(ss, 10.7, 13)
  const wing = group(ss, -26.2, 0, 3.86)
  wing.rotation.y = 0.35
  box(wing, glazing, 0, 8.12, 0, 18, 16.24, 0.6)
  for (let i = -2; i <= 2; i++) box(wing, 0xebe2cd, i * 3.5, 8, 1.61, 1.17, 16, 3.75).rotation.y = 0.31
  box(wing, white, 0, 16.18, 0.5, 19, 1, 5.7)
}

export function welcomeCourt(at, plant) {
  const ss = at(1170, 559)
  ss.rotation.y = -Math.PI / 4
  box(ss, stone, 0, 8, -3, 34, 16, 9)
  const turquoise = new T.MeshPhongMaterial({
    color: 0x1d807f,
    envMap: sky,
    reflectivity: 0.24,
    combine: T.MixOperation,
  })
  box(ss, turquoise, 0, 8, 1.57, 32, 15, 0.16)
  label(ss, 'W E L C O M E   T O', 0, 14.11, 2.02, 19.6, 1.86, 0, null, '#112c3a')
  label(ss, 'FIU', 0, 9.2, 2.04, 20.3, 11.66, 0, null, '#ead5a1', 'Georgia')
  label(ss, 'FIU', 0, 9.2, 2.12, 19.43, 10.82, 0, null, '#0d2e52', 'Georgia')
  for (let j = -5; j <= 5; j++) box(ss, navy, 3 * j, 8, 1.71, 0.073, 15, 0.13)
  for (let i = 0; i < 5; i++) box(ss, white, 0, 0.12 + i * 0.2, 6 - i * 0.82, 32, 0.24 + i * 0.4, 0.9)
  for (const s of [-1, 1]) plant(0, (1176 + s * 15) * scale, (562 + s * 15) * scale, 11)
  welcomePlaza(ss, plant)
}
