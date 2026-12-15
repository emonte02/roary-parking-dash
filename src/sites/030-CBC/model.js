import { building } from '../../facades.js'

export function businessComplex(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'CBC', rings, mainFaces)
}
