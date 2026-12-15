import { CylinderGeometry } from 'three'
import { box, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { surfaces, elevations } from './finish.js'
import { garden } from './garden.js'
import { RH, axis, columns, east, front, porch, terrace, west } from './plan.js'

const shell = 0xf9e5c8,
  cream = 0xfffdf8,
  stone = 0xdec8ac

// Only the shafts need round collision. Both ends disappear into slabs.
const shaft = new CylinderGeometry(1, 1, 1, 8, 1, true)
function canopy(root, x, z, u, v, low = 8.22, top = 9.45) {
  mass(root, rect(x, z, u, v), low, top, cream)
}

function frontSteps(root) {
  mass(root, rect(west, front, east, porch), 0, 0.64, stone)
  for (let i = 1; i <= 3; i++) {
    const z = porch + (i - 1) * 0.4
    mass(root, rect(axis - 2.62, z, axis + 2.62, z + 0.405), 0, (4 - i) * 0.16, stone)
  }
  canopy(root, west - 0.1, front, east + 0.1, porch)
  for (const offset of columns) mesh(root, shaft, cream, axis + offset, 4.43, 687.76, 0.35, 7.6, 0.35)
}

function gardenCourt(root) {
  // The high roof stops at the gallery. Four transverse beams span the
  // open strip between its two lower returns.
  for (const [x, u] of [
    [west, 1621.42],
    [1625.58, east],
  ]) {
    canopy(root, x, 657.95, u, 660)
    const inner = x === west ? 1617.55 : 1625.58
    canopy(root, inner, 660, x === west ? u : 1629.45, 673)
    for (const end of [x + 0.35, u - 0.35]) box(root, cream, end, 4.12, 658.5, 0.5, 8.24, 0.39)
  }
  canopy(root, 1617.55, 673, 1629.45, terrace)
  for (const z of [658.35, 661.95, 665.55, 669.15]) {
    canopy(root, 1621.42, z - 0.19, 1625.58, z + 0.19, 8.8, 9.38)
    if (z === 658.35) continue
    for (const x of [1621.07, 1625.93]) box(root, cream, x, 4.12, z, 0.43, 8.24, 0.43)
  }
}

export function reaganHouse(root, plant) {
  const base = surfaces()
  // Subtract the finish so the last surface lands on the county datum.
  for (const [i, ring] of RH.entries()) {
    const [[x, z], , [u, v]] = ring
    const height = i === 3 ? 6.55 : 10.36
    mass(root, ring, 0, height - 0.018, shell)
    base.slab(cream, x, z, u, v, height - 0.01)
    base.slab(0xc9c7be, x + 0.17, z + 0.17, u - 0.17, v - 0.17, height)
  }
  canopy(root, 1603.05, 676.35, west, 682.95, 4.34, 6.1)
  frontSteps(root)
  gardenCourt(root)
  elevations(root, base)
  garden(root, base, plant)
  base.install(root)
}
