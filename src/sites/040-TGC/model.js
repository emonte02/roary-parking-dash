import { building } from '../../facades.js'

export function tennisCenter(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'WSTC', rings, mainFaces)
}
