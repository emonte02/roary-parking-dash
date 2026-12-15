import { building } from '../../facades.js'

export function finlaySchool(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'CFES', rings, mainFaces)
}
