import { building } from '../../facades.js'

export function law(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'RDB', rings, mainFaces)
}
