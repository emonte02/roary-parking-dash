import { box, group, label, navy, yellow } from '../../art.js'
import { glazing } from '../../materials.js'
import { building } from '../../facades.js'

const pi = Math.PI
export function soccerStadium(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'FIUS', rings, mainFaces)
}

export function soccerStand(root) {
  const soccer = group(root, 443, 0, 639)
  box(soccer, navy, 0, 4.05, 0, 8, 8.1, 9.44)
  box(soccer, glazing, 0, 7.82, 0, 8.32, 2.04, 9.78)
  box(soccer, navy, 0, 9.07, 0, 9.88, 0.49, 11.21)
  box(soccer, yellow, 0, 8.74, 0, 9.64, 0.15, 11)
  label(soccer, 'FIU', -4.11, 4.1, 0, 6.26, 3, -pi / 2, null, '#ffffff', 'Georgia')
  for (let j = 0; j < 7; j++)
    box(soccer, j % 2 ? navy : 0xb8c4c7, 6.3 + j * 0.71, 3.11 - j * 0.43, 0, 0.8, 0.43, 38)
}
