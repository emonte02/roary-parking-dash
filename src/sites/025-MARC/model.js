import { building } from '../../facades.js'
import { glazing } from '../../materials.js'
import { box, cyl, group, label, white } from '../../art.js'
import { doors } from '../../plazas.js'

export function research(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'MARC', rings, mainFaces)
}

export function researchCourt(at) {
  const marc = group(at(0, 0), 1246.5, 0, 794.9)
  box(marc, glazing, 1.46, 5.16, -12, 13.8, 10.32, 10.2)
  box(marc, white, 1.46, 10.44, -12, 14.21, 0.37, 10.8)
  cyl(marc, 0xf5c370, 0, 6, 0, 12.6, 12)
  cyl(marc, white, 0, 12, 0, 12.92, 0.33)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.232
    box(marc, glazing, 12.64 * Math.sin(a), 2.48, 12.64 * Math.cos(a), 2.97, 4.92, 0.27).rotation.y = a
  }
  const facade = group(at(0, 0), 1221.46, 0, 779)
  box(facade, glazing, 0, 5.33, 0.76, 39.1, 10.66, 1.7)
  for (let i = -10; i <= 10; i++) box(facade, white, i * 1.95, 5.33, 1.65, 0.13, 10.66, 0.21)
  for (const y of [3.72, 7.44, 10.66]) box(facade, white, 0, y, 1.65, 39.31, 0.36, 0.25)
  doors(facade, -1.5, 1.77)
  box(facade, 0xf2f0e9, 0, 17.43, 0.53, 18.24, 2.53, 0.54)
  label(facade, 'FIU Foundation', 0, 17.43, 0.83, 16.2, 1.89, 0, null, '#162d45', 'Georgia')
}
