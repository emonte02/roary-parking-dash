import { building } from '../../facades.js'

export function artStudio(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'AS', rings, mainFaces)
}
