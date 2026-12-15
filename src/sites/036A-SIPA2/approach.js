import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  Vector2,
} from 'three'
import { box, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { court, island } from './plan.js'

// A repeat of two staggered rows. Mipmaps soften the narrow joints on
// low-angle views without drawing individual stones across the courtyard.
function pavers() {
  const side = 128
  const pixels = new Uint8Array(side * side * 4)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const x = Math.abs(i / side - 0.5),
        z = Math.abs(j / side - 0.5)
      const distance = Math.min(Math.max(x, x / 2 + z * 1.5), Math.max(0.5 - x, 1 - x / 2 - z * 1.5))
      const value = distance > 0.488 ? 153 : 238 + ((i * 7 + j * 3) % 11)
      const k = 4 * (j * side + i)
      pixels[k] = pixels[k + 1] = pixels[k + 2] = value
      pixels[k + 3] = 255
    }
  const map = new DataTexture(pixels, side, side)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.repeat.set(1.14, 1.14 / Math.sqrt(3))
  map.needsUpdate = true
  return new MeshLambertMaterial({ color: 0xe2daca, map })
}

const apron = [
  [908.25, 535.95],
  [915.12, 535.95],
  [915.12, 543.98],
  [court[0], 543.98],
  [court[0], 590.97],
  [907.45, 590.97],
  [907.45, 586.4],
  [916, 586.4],
  [918.5, 582.4],
  [914.9, 576.25],
  [912.5, 576.25],
  [902, 557.88],
  [908.25, 546.9],
]

export function approach(p, plant) {
  const shape = new Shape(apron.map(([x, z]) => new Vector2(x - 910, 560 - z)))
  mesh(p, new ShapeGeometry(shape), pavers(), 910, 0.055, 560).rotation.x = -Math.PI / 2
  // Complete the shaded strip between the mapped paving and the recessed doors.
  mass(
    p,
    [
      [863.05, 531.1],
      [866.8, 531.4],
      [866.8, 585],
      [868.3, 587],
      [863.05, 587],
    ],
    -0.02,
    0.037,
    0xd8d3c8,
  )
  mass(
    p,
    [
      [864.5, 534],
      [894.45, 536.6],
      [894.3, 539.1],
      [864.5, 536.7],
    ],
    -0.01,
    0.043,
    0xd0c8b8,
  )
  const bed = [
    [865.8, 532.36],
    [908.36, 536],
    [908.36, 538.04],
    [866.35, 534.3],
  ]
  mass(p, bed, 0.015, 0.077, 0x747746)
  for (let i = 0; i < 49; i++) {
    const x = 866.55 + 0.855 * i
    plant(2, x, 533.46 + (x - 866) * 0.086, 0.71 + 0.085 * Math.cos(i * 3), 0.06)
  }
  // Hexagonal island at the east turn, clear of the bypass and stair foot.
  mass(p, island, 0.04, 0.18, 0xc5b9a6)
  mass(
    p,
    island.map(([x, z]) => [915 + (x - 915) * 0.91, 563.9 + (z - 563.9) * 0.91]),
    0.175,
    0.215,
    0x584738,
  )
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = 0.53 * Math.sqrt(i)
    plant(
      i % 6 === 3 ? 3 : 2,
      915 + r * Math.cos(a),
      563.9 + r * Math.sin(a),
      0.67 + 0.18 * Math.sin(i * 5),
      0.2,
    )
  }
  // Joint strips stay below the walking collision threshold.
  for (let z = 537; z < 578; z += 3.1) box(p, 0xb3aca0, 865.02, 0.04, z, 3.46, 0.009, 0.025)
}
