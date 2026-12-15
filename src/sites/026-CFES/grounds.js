import * as T from 'three'
import { box, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'

// Site-side paving only. Integration carries the continuous loop curb,
// the island and parking walks to the outside of the forecourt.
export function grounds(root, plant) {
  const slab = 0xcac6b9
  box(root, slab, 375, 0.005, 283.37, 38, 0.068, 2.96)
  box(root, slab, 374.65, 0.002, 264.45, 2.15, 0.065, 10.2)
  mass(
    root,
    [
      [385.25, 261],
      [393.8, 259],
      [394, 270],
      [387.9, 276],
      [386.8, 269.5],
    ],
    -0.02,
    0.035,
    slab,
  )
  mass(
    root,
    [
      [392, 244.5],
      [398.35, 239.6],
      [398.35, 242.6],
      [415, 242.6],
      [414, 249.8],
      [397, 255],
    ],
    -0.01,
    0.03,
    slab,
  )
  box(root, slab, 433, 0.005, 268.35, 10, 0.052, 3.25)
  box(root, slab, 461, 0.005, 272, 5, 0.052, 2.35)

  // Smaller, raised blue fabric shade at the turn of the east walk.
  const shade = face(root, 457.5, 243.65)
  box(shade, 0x809260, 0, 0.005, 0, 9.3, 0.06, 12.05)
  const fabric = new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4)
  mesh(shade, fabric, 0x416eaa, 0, 3.82, 0, 8, 1.65, 10.6)
  for (const x of [-3.86, 3.86])
    for (const z of [-5.12, 5.12]) box(shade, 0x777d80, x, 1.51, z, 0.17, 3.02, 0.17)

  for (const [x, z, h] of [
    [395.9, 227.3, 5.8],
    [390.35, 276.4, 4.5],
    [394, 280.6, 5.2],
    [422.8, 235.7, 5.8],
    [433.3, 241.4, 5.7],
    [430.5, 261.2, 5.6],
    [437, 280, 5.4],
    [433.2, 286.2, 5.8],
    [441, 287.2, 4.7],
    [455.8, 283.2, 6.1],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [364, 266, 5.6],
    [382.6, 263.8, 4.8],
    [430.6, 240.1, 8.2],
    [425.2, 241.2, 6.3],
    [448.3, 250.3, 8.2],
    [457, 279, 8.75],
    [447, 283, 6.3],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [362, 266],
    [366, 266.5],
    [382.4, 265.3],
    [390.3, 278],
    [391.4, 279],
    [433, 237],
    [446, 249],
    [450, 250],
  ])
    plant(2, x, z, 1.17)
}
