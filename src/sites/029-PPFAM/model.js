import { building } from '../../facades.js'
import { glazing } from '../../materials.js'
import { group, cyl, box, label, white } from '../../art.js'
import { doors, paving, planter, fountain } from '../../plazas.js'
import { photo } from '../../facades.js'
import { scale } from '../../streets.js'
const stone = 0xe4d6bb

export function frostMuseum(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'PPFAM', rings, mainFaces)
}

function artsCenter(entry, plant) {
  paving(entry, 0, 6.18, 36, 8)
  box(entry, glazing, -3.12, 7.58, 3.28, 10.19, 14.84, 0.3)
  for (let i = -3; i <= 3; i++) box(entry, white, -3.12 + i * 1.64, 7.72, 3.52, 0.086, 14.8, 0.15)
  for (let j = 1; j < 9; j++) box(entry, 0xc9d1cc, -3.12, j * 1.61, 3.59, 10.12, 0.1, 0.1)
  doors(entry, -3.1, 3.67, 3)
  for (let j = 0; j < 10; j++) box(entry, 0xd0c4ac, 8.94, 1.7 * j + 1, 3.26, 11.97, 0.048, 0.12)
  const wing = group(entry, -15.5, 0, 0)
  wing.rotation.y = 0.54
  box(wing, 0xece6d5, -6, 9, 0, 15, 18, 8)
  for (let j = 0; j < 10; j++) box(wing, 0xc8bfae, -6, 1.7 * j + 1, 4.04, 14.92, 0.051, 0.11)
  box(entry, 0xfaf7ed, -3.15, 14.9, 4.14, 10.7, 0.37, 4.17)
  box(entry, 0xfaf7ed, -3.15, 14.35, 4.1, 10.7, 0.95, 1.93)
  label(entry, 'FROST ART MUSEUM', -3.15, 14.35, 5.09, 10.66, 0.94, 0, null, '#202b3e')
  for (const side of [-1, 1])
    box(entry, 0xe2ded3, -3.15 + side * 2.75, 15.75, 4.26, 5.8, 0.28, 4.27).rotation.z = -side * 0.31
  for (const side of [-1, 1]) planter(entry, plant, side * 13, 6, 1.81)
}

export function museumCourt(p, at, plant) {
  const frost = at(1049, 734)
  cyl(frost, stone, 0, 8, 0, 18, 16)
  for (let i = 0; i < 21; i++) cyl(frost, white, 18 * Math.cos(0.3 * i), 8, 18 * Math.sin(0.3 * i), 0.22, 16)
  const entry = group(frost, -12, 0, -11)
  entry.rotation.y = -2.28
  box(entry, stone, 0, 9, -1, 30, 18, 8)
  photo(entry, 'PPFAM', 0, 8.5, 3.1, 29, 17)
  for (let j = 0; j < 3; j++) cyl(frost, 0xe4dcca, 0, j * 0.27, 0, 24 - j * 1.4, 0.46)
  for (let j = 0; j < 6; j++) plant(0, 1023 * scale + j * 3, 759 * scale + j * 3, 9)

  artsCenter(entry, plant)
  fountain(p)
  const art = at(1011, 748)
  for (let j = 0; j < 3; j++) box(art, 0xe43623, 0, 5, 0, 1.55, 12, 1.5).rotation.x = j * 1.05
}
