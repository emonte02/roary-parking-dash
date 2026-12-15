import { building } from '../../facades.js'

export function wellnessCenter(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'WRC', rings, mainFaces)
}
