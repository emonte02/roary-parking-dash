import { box } from '../../art.js'
import { mass } from '../../core-art.js'
import { courtX, rocks, west } from './plan.js'

const silver = 0xb8b9b6
function stairs(root, { quad }) {
  // Treads and landing use walkingMap's wide step support. At the
  // east end there's also a straight, step-free way off the forecourt.
  box(root, 0xbdae9c, 947, 0.24, 546.6, 12, 0.48, 9.2)
  for (let i = 0; i < 4; i++) {
    const h = 0.12 * (4 - i)
    box(root, 0xc0ab96, 947, h / 2, 541.8 - i * 0.42, 12, h, 0.43)
    for (const x of [943, 947.8, 951.1])
      quad(
        0xfbf7c3,
        [x + 0.1, h - 0.075, 541.58 - i * 0.42],
        [x - 0.1, h - 0.075, 541.58 - i * 0.42],
        [x - 0.1, h - 0.03, 541.58 - i * 0.42],
        [x + 0.1, h - 0.03, 541.58 - i * 0.42],
      )
  }
  for (const x of [941.4, 948.35, 952.6]) {
    for (const z of [540.2, 542.25]) box(root, silver, x, z < 541 ? 0.47 : 0.91, z, 0.065, 0.95, 0.065)
    box(root, silver, x, 1.16, 541.22, 0.08, 0.072, 2.25).rotation.x = -0.22
  }
  for (let i = 0; i < 6; i++) {
    const h = 0.42 - i * 0.065
    box(root, 0xb4aa9a, 953.5 + i, h / 2, 544.75, 5.5, h, 1.01).rotation.y = Math.PI / 2
  }
  quad(0xc5b7a5, [953, 0.49, 542], [953, 0.49, 547.5], [959, 0.1, 547.5], [959, 0.1, 542])
  for (const z of [542, 547.5]) {
    for (const x of [953.15, 956, 958.85])
      box(root, silver, x, 0.92 - (x - 953) * 0.065, z, 0.055, 0.93, 0.055)
    box(root, silver, 956, 1.18, z, 5.84, 0.065, 0.065).rotation.z = -0.065
  }
}

function planting(root, plant, { quad }) {
  const gardens = [
    [
      [925, 537.3],
      [925.5, 540.05],
      [941.25, 541.49],
      [939.7, 538.7],
    ],
    [
      [960, 542.65],
      [955.7, 540.1],
      [971.6, 538.9],
      [970.8, 541.3],
    ],
  ]
  // Keep the long edge of the eastern bed alongside the ramp.
  for (const [i, ring] of gardens.entries()) {
    mass(root, ring, 0, 0.126, 0x655f39)
    const [start, end] = i ? [957, 970] : [926, 940]
    for (let k = 0; k < 17; k++) {
      const x = start + ((end - start) * k) / 16
      const z = i ? 540.95 - 0.07 * (x - start) : 538.95 + 0.086 * (x - start)
      plant(k % 4 === 2 ? 3 : 2, x, z + Math.sin(k * 2) * 0.37, 0.53 + 0.23 * Math.sin(k * 4.3))
    }
  }
  // A dense fan of angular stone beneath the falling soffit. Flat
  // triangles share the wall mesh, with no separate draw per boulder.
  mass(root, rocks, 0, 0.12, 0x77726a)
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 11; j++) {
      const k = i * 11 + j
      const x = 969.9 + i * 1.06 + 0.29 * Math.cos(k * 43)
      const z = 547.8 + j * 2.04 + 0.4 * Math.sin(k * 11)
      const y = 0.23 + 0.29 * (1 + Math.sin(k * 32)) * 0.5
      const a = [x - 0.6, 0.115, z - 0.26],
        b = [x + 0.01, 0.115, z + 0.99],
        c = [x + 0.69, 0.115, z - 0.12],
        d = [x - 0.17, 0.115, z - 0.98]
      const top = [x + 0.18, y, z]
      quad(0x978f81, a, b, top)
      quad(0xb3a99a, b, c, top)
      quad(0x817c6e, c, d, top)
      quad(0xaaa192, d, a, top)
    }
  }
}

export function grounds(root, plant, skin) {
  box(root, 0xd9cfc2, (courtX + west) / 2, 0.044, 563.6, west - courtX, 0.076, 46.6)
  box(root, 0xdcd6c9, 931.85, 0.025, 588.75, 21.7, 0.046, 4)
  // Meet the light-paved turnaround at its diagonal curb return.
  mass(
    root,
    [
      [941.5, 574.55],
      [952, 566.65],
      [963, 568.45],
      [963, 569.1],
      [957.4, 568.46],
      [951.6, 568.13],
      [942.84, 575.82],
      [942.74, 587.4],
      [941.45, 587.4],
    ],
    0,
    0.04,
    0xc9bbaa,
  )
  mass(
    root,
    [
      [921, 537.1],
      [983, 537.1],
      [983, 544.8],
      [968, 548.5],
      [952, 550.5],
      [941.5, 542.8],
      [921, 540.6],
    ],
    0,
    0.075,
    0xcec1b0,
  )
  mass(
    root,
    [
      [968, 548],
      [979, 544.4],
      [982.95, 544.4],
      [983.2, 571.24],
      [962, 568.98],
      [962, 568],
    ],
    0,
    0.045,
    0xd7cec0,
  )
  stairs(root, skin)
  planting(root, plant, skin)
}
