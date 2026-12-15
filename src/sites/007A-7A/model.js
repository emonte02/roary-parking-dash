import { box } from '../../art.js'
import { apron, loading, service, shell } from './plan.js'

const stucco = 0xded8c9
const coping = 0xd3d1c8
const steel = 0x879095
const edge = 0x434e54

export function arenaStorage(root, plant) {
  const { west, east, north, south } = shell
  const block = (color, x, z, u, v, low, high) =>
    box(root, color, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)

  // Leave real reveals along the east and south edges, with a solid back
  // to each recess. The player can reach both doors from the apron.
  const top = 3.54
  block(stucco, west, north, loading.x, service.z, -0.06, top)
  block(stucco, loading.x, north, east, loading.north, -0.06, top)
  block(stucco, loading.x, loading.south, east, service.z, -0.06, top)
  block(stucco, loading.x, loading.north, east, loading.south, 2.68, top)
  block(stucco, west, service.z, service.west, south, -0.06, top)
  block(stucco, service.east, service.z, east, south, -0.06, top)
  block(stucco, service.west, service.z, service.east, south, 2.18, top)

  // Recessed loading shutter, runners, shallow hood and rubber bottom seal.
  const bay = loading.north,
    end = loading.south,
    face = loading.x
  block(0x99a5aa, face, bay, face + 0.01, end, 0, 2.68)
  for (const z of [bay - 0.09, end]) block(steel, face, z, east + 0.04, z + 0.09, 0, 2.77)
  for (let i = 1; i < 8; i++) {
    const y = 0.08 + 0.325 * i
    block(0x66717b, face + 0.01, bay, face + 0.03, end, y, y + 0.024)
  }
  block(edge, face, bay, face + 0.06, end, 0.055, 0.14)
  block(edge, face, bay - 0.1, east + 0.08, end + 0.1, 2.68, 2.8)
  block(0xbabdb8, east, bay - 0.15, east + 0.2, end + 0.15, 2.8, 2.865)

  // South-facing personnel door. Keep all hardware within its reveal.
  const door = service.z
  block(0x687784, service.west, door, service.east, door + 0.01, 0, 2.18)
  for (const x of [service.west - 0.06, service.east]) block(edge, x, door, x + 0.06, south + 0.025, 0, 2.24)
  block(edge, service.west, door, service.east, south + 0.025, 2.18, 2.24)
  block(0xbabdb8, service.west - 0.1, south, service.east + 0.1, south + 0.14, 2.24, 2.29)
  block(steel, service.west + 0.04, door, service.east - 0.04, door + 0.025, 0.08, 0.29)
  block(edge, service.west + 0.08, door, service.west + 0.16, door + 0.04, 0.91, 1.13)
  block(0xc0c0b8, service.west + 0.1, door + 0.04, service.west + 0.25, door + 0.095, 1, 1.04)

  // The aerial shows a narrow, bright perimeter around a flat inset roof.
  block(0x939ea3, west, north, east, south, top, 3.58)
  for (const x of [west, east - 0.17])
    block(coping, x - 0.04, north + 0.21, x + 0.21, south - 0.21, top, 3.76)
  for (const z of [north, south - 0.17])
    block(coping, west - 0.04, z - 0.04, east + 0.04, z + 0.21, top, 3.76)

  // Protect the exposed base on the two faces bordering the grass.
  block(0xbcb6aa, west - 0.018, north - 0.018, east, north, -0.06, 0.21)
  block(0xbcb6aa, west - 0.018, north, west, south, -0.06, 0.21)

  // Let the light loading slab run to the asphalt. A narrower concrete
  // return leads around the corner to the separate south landing.
  const concrete = 0xc6bfb1
  block(concrete, loading.x, apron.north, apron.east, apron.south, -0.06, 0.055)
  block(0xb3aea4, east, apron.south, 590.95, south, -0.06, 0.035)
  block(concrete, 583.95, south, 590.95, 470.88, -0.06, 0.048)
  block(0xb3aea4, service.west, service.z, service.east, south, -0.06, 0.048)
  block(0x8d918d, 590.64, apron.north, 590.66, apron.south, 0.055, 0.063)
  for (const x of [585.7, 587.43, 589.34]) block(0x8d918d, x, south, x + 0.02, 470.88, 0.048, 0.056)

  // Small rectangular pad and foliage at the grass side of the walk.
  block(0xbcbab2, 580.4, 464.06, west, 465.82, -0.06, 0.062)
  plant(2, 580.52, 462.85, 1.03)
  plant(2, 580.74, 463.52, 0.7)
}
