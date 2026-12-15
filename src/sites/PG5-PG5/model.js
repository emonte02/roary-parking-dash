import { box, label, white } from '../../art.js'
import { glazing } from '../../materials.js'

const stone = 0xe7d4b0

// Each panel faces local +Z. The anchor is the top of the ground storey.
// Ends run west/east. The long sides with the ramp portals run north/south.
export function market(p, length, H, shops, side, g) {
  facade(p, length, H, shops)
  if (!shops) label(p, g.name, side * length * 0.26, H - 2.56, 1.19, 7.58, 2.57, 0, '#0b2648', '#ffd25d')
}

function facade(p, length, H, shops) {
  box(p, 0xdcd4bf, 0, H / 2, 0.21, length, H, 0.52)
  const n = Math.floor(length / 3.64)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * 3.64
    const blue = shops || Math.abs(x) > 0.34 * length
    if (blue) box(p, 0x344763, x, 3.85, 0.5, 3.63, 7.7, 0.35)
    for (let j = 0; j < 5; j++) {
      const office = j < 2 && blue
      const opening = office ? 3.46 : j >= 3 && i % 9 < 5 ? 3.66 : 1.65
      box(p, office ? glazing : 0x272e34, x, 2.13 + j * 3.45, 0.66, opening, office ? 1.62 : 1.31, 0.09)
      if (office && j === 0) box(p, white, x, 3.04, 0.99, 3.68, 0.14, 1.29)
    }
    box(p, 0xbdb8ab, x + 1.82, H * 0.71, 0.51, 0.032, H * 0.57, 0.08)
  }
  for (let j = 1; j < 5; j++) box(p, 0xb4aea0, 0, 0.51 + j * 3.45, 0.51, length, 0.065, 0.085)
  box(p, white, 0, H, 0.47, length, 0.36, 1.21)
  if (shops) {
    box(p, glazing, 0, -1.91, 0.22, length - 1, 3.71, 0.67)
    box(p, white, 0, 0.36, 1.27, length, 1.13, 3.31)
    for (let i = -8; i <= 8; i++) box(p, stone, i * 6.5, -1.9, 2.09, 0.78, 3.8, 0.76)
    label(p, 'PG5   ·   MARKET STATION', 0, 0.44, 2.94, 16, 0.86, 0, null, '#1b334a')
  }
}
