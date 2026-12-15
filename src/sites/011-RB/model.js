import { building } from '../../facades.js'

export function ryder(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'RB', rings, mainFaces)
}
