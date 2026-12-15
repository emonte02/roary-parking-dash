import { plaza } from './plaza.js'
import { entrance } from './entrance.js'
import { elevations } from './elevations.js'
import { box, combine, group } from '../../art.js'
import { mass } from '../../core-art.js'
import {
  hall,
  upperHall,
  north,
  south,
  west,
  spur,
  reflect,
  office,
  training,
  link,
  lobby,
  tickets,
} from './plan.js'

const shell = 0xe6e1d9,
  white = 0xfffbf4,
  metal = 0x182f5a,
  gray = 0x918f87
function volumes(root) {
  function roof(ring, height, color, deck, low = 0) {
    mass(root, ring, low, height - 0.18, color)
    mass(root, ring, height - 0.18, height, deck)
  }
  mass(root, hall, 0, 4.05, shell)
  box(root, shell, 598.25, 6.18, 513.2, 38.5, 4.26, 82.4)
  roof(upperHall, 15.62, metal, white, 8.31)
  for (const z of [503.5, 523]) {
    box(root, 0xabaca9, 598, 16.48, z, 3.4, 1.72, 6.65)
    box(root, white, 598, 17.4, z, 3.55, 0.14, 6.8)
  }
  for (const ring of [north, south]) roof(ring, 8.3, shell, gray)
  roof(west, 8.42, 0xd9d3c6, 0x827e75)
  for (const wing of [spur, reflect(spur)]) roof(wing, 4.17, shell, 0xb7b4ab)
  roof(office, 9.11, shell, 0xd6d1c1)
  roof(training, 5.91, 0xded5c5, 0xd1cebe)
  roof(link, 7.46, shell, gray)
  box(root, 0x75746d, 552, 7.535, 513.15, 12, 0.15, 13)
  box(root, shell, 520.4, 6.84, 501.8, 6.4, 1.86, 3.6)
  roof(lobby, 12.37, white, 0xb8b6b2)
  mass(root, tickets, 0, 3.15, 0x71999e)
  box(root, white, 639.45, 11.36, 511.6, 1.5, 1.96, 57.5)
  box(root, white, 639.45, 6.25, 488.65, 1.5, 8.26, 11.7)
  box(root, white, 639.45, 5.73, 529.45, 1.5, 9.3, 1.9)
  box(root, white, 640.05, 6.32, 537.6, 0.3, 8.12, 5.5)
  box(root, white, 640, 3.3, 511.5, 2.72, 0.28, 34.05)
}

export function convocationCenter(parent, plant) {
  const root = group(parent)
  volumes(root)
  entrance(root)
  elevations(root)
  plaza(root, plant)
  // Batch the sculpture, irregular shells and surface details together. The walking
  // index still needs each column, box and trunk as a separate instance.
  const faces = group(root)
  const fixed = []
  root.traverse((o) => {
    if (o.isMesh && !o.material.map && !['BoxGeometry', 'CylinderGeometry'].includes(o.geometry.type))
      fixed.push(o)
  })
  for (const o of fixed) faces.attach(o)
  combine(faces)
}

export function arenaDetails() {}
