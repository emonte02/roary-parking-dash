import { building } from '../../facades.js'

export function hurricaneCenter(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'NOAA', rings, mainFaces)
}
