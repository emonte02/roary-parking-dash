import { box, label } from '../../art.js'
import { mass, face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { pale, silver, half, alloy } from '../../health-art.js'
import { galleryDeck } from '../../passages.js'
import { origin, local, hall, bay, arcade, entrances } from './plan.js'
import { cladding } from './cladding.js'
import { approaches } from './approaches.js'

const limestone = 0xe9d7b8,
  soffit = 0xdcdcd3,
  metal = 0xbdc5c8,
  slate = 0x84a4ab

function roof(g) {
  // Separate housings either side of the open equipment yard. Its long
  // east return and the smaller rooftop on the wing read from the road.
  for (const [u, v, w, d] of [
    [2.4, 11.3, 13.5, 9.9],
    [40.8, 11.3, 28.9, 9.9],
    [82.5, 24.9, 19.8, 9.1],
  ]) {
    box(g, metal, u, 24.54, v, w, 4.02, d)
    box(g, 0xe4e8e6, u, 26.6, v, w + 0.14, 0.19, d + 0.16)
    for (let j = 0; j < 6; j++) box(g, silver, u, 23.08 + j * 0.55, v, w + 0.055, 0.054, d + 0.055)
  }
  box(g, 0x576167, 17.68, 22.84, 11.27, 17.1, 0.21, 9.6)
  for (const u of [12.1, 16.1, 20.1, 24.1]) {
    box(g, silver, u, 23.72, 11.5, 3.4, 1.76, 5.56)
    for (const v of [10.21, 12.79]) box(g, alloy, u, 24.63, v, 2.1, 0.09, 2.12)
  }
  for (const v of [6.5, 16.02]) {
    box(g, metal, 17.68, 24.23, v, 17.13, 2.96, 0.18)
    for (let i = 0; i < 8; i++) box(g, alloy, 17.68, 23.16 + i * 0.32, v, 17.2, 0.14, 0.21)
  }
  for (const [u, v, w, d] of [
    [27.72, 12, 55.1, 23.62],
    [76.2, 19.85, 41.15, 8.42],
    [83.4, 29.5, 26.6, 10.53],
  ]) {
    box(g, 0xc7c6bf, u, 22.72, v, w, 0.09, d)
  }
}

function gallery(g) {
  // The shared AHC4 span ends just inside this landing. The return
  // behind it is cut back so even the inside shoulder clears the wall.
  box(g, soffit, 6.75, galleryDeck, 24.61, 5.4, 0.44, 4.13)
  box(g, silver, 6.74, 5.78, 26.61, 5.38, 0.085, 0.12)
  box(g, silver, 9.17, 5.78, 27.6, 0.1, 0.085, 2.01)
  box(g, soffit, 39.55, galleryDeck, 26.14, 61.1, 0.44, 5.14)
  box(g, soffit, 50.9, galleryDeck, 23.47, 9.49, 0.44, 0.31)
  box(g, soffit, 62.75, galleryDeck, 23.72, 14.54, 0.44, 0.34)
  box(g, limestone, 39.45, 9.23, 26.26, 60.98, 1.42, 5.9)
  box(g, soffit, 39.45, 8.53, 26.27, 60.98, 0.06, 5.76)
  for (const u of arcade) {
    box(g, limestone, u, 4.31, 28.56, 0.91, 8.62, 1.05)
    for (const v of [25.2, 27.3]) {
      box(g, metal, u + 2.4, 4.29, v, 0.29, 0.056, 0.29)
      box(g, pale, u + 2.4, 4.25, v, 0.23, 0.03, 0.23)
    }
  }
  // The tiled fascia hangs below the walking slab. Neither handrail
  // crosses the route between the gallery and the glazed stair tower.
  box(g, slate, 39.64, 4.29, 28.68, 60.52, 0.94, 0.17)
  box(g, metal, 39.64, 5.78, 28.68, 60.52, 0.083, 0.1)
  box(g, slate, 62.75, 4.29, 23.56, 14.54, 0.94, 0.17)
  box(g, silver, 62.75, 5.78, 23.6, 14.54, 0.08, 0.12)
  const name = 'AHC3 - COLLEGE OF NURSING AND HEALTH SCIENCES'
  label(g, name, 62.58, 4.32, 28.79, 12.34, 0.45, 0, null)
  label(g, name, 62.58, 4.32, 23.44, 12.34, 0.45, Math.PI, null)
}

function door(wall, x, base = 0, pair = true) {
  const w = pair ? 2.05 : 1.12
  box(wall, silver, x, base + 1.3, 0.12, w, 2.6, 0.19)
  for (const side of pair ? [-1, 1] : [0]) {
    const u = x + side * 0.48
    box(wall, glazing, u, base + 1.39, 0.24, 0.85, 2.22, 0.08)
    box(wall, pale, u - (side || 1) * 0.32, base + 1.18, 0.31, 0.049, 0.57, 0.067)
  }
}

function ground(g) {
  // Ground collision follows the projecting stair cheek out to its toe.
  // Above the slope the wall steps back to the ordinary door plane.
  mass(g, hall, 0, 4.5, limestone)
  const cheek = face(g, 0, 0)
  cheek.rotation.x = half
  mass(
    cheek,
    [
      [28.1, 0],
      [28.1, -4.4],
      [33.4, -4.4],
      [41.6, -1.02],
      [41.6, 0],
    ],
    24.03,
    25.9,
    slate,
  )
  mass(g, local[1], 0, 8.7, metal)
  // Only the first level follows the bow. The second shelters the
  // lecture forecourt from the north arcade through to the end bay.
  box(g, limestone, 27.7, 6.5, 11.34, 55.4, 4.4, 22.68)
  box(g, limestone, 32.5, 6.5, 23.3, 46.4, 4.4, 1.48)
  box(g, limestone, 46.16, 2.23, 0.09, 18.46, 4.46, 0.22)
  box(g, metal, -2.15, 13.5, 11.32, 4.4, 18.15, 9.84)
  for (let i = 0; i <= 3; i++) box(g, limestone, 0.38 + i * bay, 2.16, 0.41, 0.77, 4.32, 0.82)
  box(g, soffit, 18.44, 4.3, 3.65, 36.9, 0.09, 7.26)
  for (const v of [1.6, 3.57]) {
    for (let i = 0; i < 12; i++) box(g, pale, 1.62 + 3.04 * i, 4.245, v, 0.27, 0.031, 0.27)
  }
  for (const [i, x] of entrances.entries()) {
    const wall = face(g, x, i === 2 ? 23.38 : 24.05)
    const w = i === 2 ? 8.66 : 2.53
    box(wall, glazing, 0, 2.14, 0.032, w, 4.27, 0.09)
    box(wall, silver, 0, 2.61, 0.11, w, 0.057, 0.12)
    door(wall, 0)
  }
  box(g, glazing, 50.65, 6.51, 24.06, 8.77, 3.53, 0.09)
  for (const x of [12.5, 25.8, 41.6, 50.6]) door(face(g, x, 24.04), 0, 4.74, x === 50.6)
  // Transoms and fixed sidelights below the deeper return.
  box(g, silver, 50.72, 3.61, 23.5, 8.69, 0.059, 0.12)
  for (const u of [46.44, 47.98, 49.5, 51.9, 53.44, 54.96]) box(g, silver, u, 2.14, 23.5, 0.063, 4.26, 0.15)
  const stair = face(g, 69.8, 26.72, -half)
  box(stair, glazing, 0, 13.2, 0.04, 3.3, 26.3, 0.14)
  door(stair, 0)
  door(stair, 0, 4.74)
  door(face(g, 55.45, 14.2, half), 0, 0, false)
  door(face(g, -4.35, 12.35, -half), 0, 0, false)
  for (const u of [2.54, 35]) {
    const v = u < 5 ? 6.4 : 7.28
    box(g, 0xa5aaa8, u, 2.13, v - 0.075, 3.56, 4.25, 0.17)
    for (let i = 0; i < 12; i++) box(g, silver, u, 2.63 + i * 0.136, v - 0.18, 3.51, 0.042, 0.11)
    door(face(g, u, v - 0.12, Math.PI), 0, 0, false)
  }
  door(face(g, 93.45, 25, half), 0)
}

export function ahc3(root, plant) {
  const g = face(root, ...origin, -Math.PI / 4)
  ground(g)
  // Three lab floors span the open passage. The gallery canopy,
  // set forward of the labs, is a separate and much lower projection.
  box(g, limestone, 27.75, 15.63, 12.03, 55.5, 14.12, 24.06)
  box(g, metal, 76.14, 15.63, 19.8, 41.4, 14.12, 8.5)
  box(g, metal, 83.31, 15.63, 29.43, 27.02, 14.12, 10.9)
  box(g, metal, 71.38, 13.2, 22, 3.13, 26.4, 12.36)
  box(g, soffit, 62.6, 8.57, 19.8, 14.2, 0.1, 8.5)
  gallery(g)
  roof(g)
  cladding(g)
  approaches(root, g, plant)
}
