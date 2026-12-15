import { box } from '../../art.js'
import { field } from './field.js'
import { stand } from './stand.js'
import { panels } from './panels.js'
import { sign } from './paint.js'
import { landing, SC } from './plan.js'

const shell = 0xf1efe9,
  metal = 0xc5cbca,
  navy = 0x233449

function clubhouse(root, s) {
  const [[x, z], , [u, v]] = SC[0]
  const h = 5.12
  box(root, shell, (x + u) / 2, h / 2, (v + z) / 2, u - x, h, v - z)
  for (const a of [x - 0.012, u + 0.012]) {
    s.panel(metal, [a, z], [a, v], h, h + 0.15)
    s.panel(0xbabbb9, [a, z], [a, v], 0, 0.36)
  }
  for (const b of [z - 0.012, v + 0.012]) {
    s.panel(metal, [x, b], [u, b], h, h + 0.15)
    s.panel(0x9c9fa1, [x, b], [u, b], 4.32, 4.36)
  }
  // Two louvred equipment screens break the otherwise flat parapet.
  for (const [a, b] of [
    [304.2, 419.8],
    [319, 423.4],
  ]) {
    s.flat(0x929996, a - 2.1, b - 2.2, a + 2.1, b + 2.2, h + 0.02)
    for (const k of [-1, 1]) {
      s.panel(sign.hvac, [a - 2.2, b + 2.2 * k], [a + 2.2, b + 2.2 * k], h, h + 1.31)
      s.panel(sign.hvac, [a + 2.2 * k, b - 2.2], [a + 2.2 * k, b + 2.2], h, h + 1.31)
    }
    box(root, 0xb0b5b6, a, 5.58, b, 2.5, 0.91, 2.35)
    s.flat(0x656e70, a - 0.85, b - 0.88, a + 0.85, b + 0.88, 6.06)
  }

  for (const a of [301, 302.5, 305, 306.5, 309.5]) {
    s.panel(sign.door, [a - 0.51, 428.025], [a + 0.51, 428.025], landing, 2.6)
    // Slim metal returns catch the low light under the hood.
    for (const x of [a - 0.51, a + 0.51]) s.panel(0xa8acad, [x, 428.02], [x, 428.115], landing, 2.6)
    s.flat(metal, a - 0.51, 428.02, a + 0.51, 428.115, 2.6)
    s.panel(0x303f55, [a + 0.56, 428.03], [a + 0.68, 428.03], 1.75, 1.92)
  }
  for (const b of [416.5, 418, 419.5, 424, 425.5, 426.7])
    s.panel(
      b === 424 ? sign.door : sign.glass,
      [297.47, b - 0.47],
      [297.47, b + 0.47],
      b === 424 ? landing : 1.2,
      2.6,
    )
  s.panel(sign.door, [327.53, 420.5], [327.53, 419.5], 0.06, 2.31)
  for (const [a, w] of [
    [307, 1.5],
    [311.5, 1.8],
    [316.5, 1.15],
    [318.5, 1.15],
    [323, 1.8],
    [325.5, 1.8],
  ])
    s.panel(
      a === 311.5 ? sign.double : sign.glass,
      [a + w / 2, 415.62],
      [a - w / 2, 415.62],
      a === 311.5 ? 0.06 : 1.14,
      2.6,
    )

  // Dark sign return above the tennis windscreen. The rest of the wall
  // stays white behind the lighter hanging canopy and its tension rods.
  box(root, 0x333c4c, 320, 2.5, 428.04, 14.94, 5, 0.1)
  s.panel(sign.club, [316, 428.12], [324, 428.12], 3, 4.66)
  for (const a of [298.6, 301.85, 305.1, 308.35, 311.6]) {
    s.panel(0xafb1af, [a, v + 0.018], [a + 0.032, v + 0.018], landing, h)
    s.quad(0x818991, [a, 4.16, v], [a + 0.042, 4.16, v], [a + 0.042, 3, 430.16], [a, 3, 430.16])
  }
  for (const x of [299.25, 303.25, 307.25, 310.7]) s.flat(0xfff7dc, x - 0.13, 429.06, x + 0.13, 429.32, 2.85)
  box(root, metal, 304.35, 2.94, 429.14, 14.2, 0.15, 2.28)
  box(root, shell, 295.65, 3.51, 427.33, 3.92, 0.2, 12.66)
  box(root, metal, 293.1, 3.51, 423.56, 2.73, 0.2, 5.05)
  for (const [a, b] of [
    [293.9, 421.25],
    [293.9, 427.5],
    [293.9, 433.37],
    [297.34, 433.37],
  ])
    box(root, shell, a, 1.72, b, 0.145, 3.44, 0.145)
  box(root, navy, 296, 1.56, 433.45, 2.36, 3.12, 0.18)
  s.panel(sign.club, [294.84, 433.57], [297.16, 433.57], 1.41, 2.28)
}

function terrace(root, s, plant) {
  const y = landing
  s.flat(0xc9c4bb, 291.55, 421, 297.5, 429.8, y)
  s.flat(0xc9c4bb, 297.5, 428, 311.5, 430.12, y)
  s.quad(0xd4cfc3, [291.55, y, 429.8], [291.55, 0.05, 435.8], [293.45, 0.05, 435.8], [293.45, y, 429.8])
  s.panel(0x9f9f9a, [311.5, 428], [311.5, 430.12], 0, y, true)
  s.panel(0x9f9f9a, [291.55, 421], [297.5, 421], 0, y, true)
  s.panel(0x9f9f9a, [291.55, 421], [291.55, 429.8], 0, y, true)
  s.panel(0x9f9f9a, [293.45, 429.8], [297.5, 429.8], 0, y, true)
  s.panel(0x9f9f9a, [297.5, 430.12], [311.5, 430.12], 0, y, true)
  for (const [a, b] of [
    [
      [291.55, 421],
      [291.55, 429.8],
    ],
    [
      [291.55, 421],
      [297.5, 421],
    ],
    [
      [293.45, 429.8],
      [311.5, 430.12],
    ],
    [
      [311.5, 430.12],
      [311.5, 428],
    ],
  ]) {
    for (const h of [0.45, 0.96]) s.panel(shell, a, b, y + h, y + h + 0.073, true)
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.8)
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n
      s.panel(shell, [x - 0.044, z - 0.044], [x + 0.044, z + 0.044], y, y + 1)
    }
  }
  for (const x of [291.55, 293.45]) {
    s.quad(0x93999a, [x, y, 429.8], [x, 0, 429.8], [x, 0, 435.8], [x, 0.05, 435.8])
    for (const h of [0.47, 0.96])
      s.quad(
        shell,
        [x, y + h, 429.8],
        [x, y + h + 0.065, 429.8],
        [x, h + 0.115, 435.55],
        [x, h + 0.05, 435.55],
      )
    for (const z of [431.5, 433.5, 435.5]) box(root, shell, x, 0.54 + (435.8 - z) * 0.05, z, 0.08, 1.08, 0.08)
  }
  s.flat(0x755d47, 298.4, 430.35, 312, 431.85, 0.061)
  for (const [x, h] of [
    [303.4, 6.5],
    [305.2, 7.65],
  ])
    plant(0, x, 431.16, h)
  for (let i = 0; i < 13; i++) plant(2, 299 + i, 431.4 + 0.19 * Math.sin(i), 0.61 + (i % 4) * 0.083)
}

export function softballPark(root, plant) {
  const s = panels(root)
  field(root, s)
  stand(root, s)
  clubhouse(root, s)
  terrace(root, s, plant)
  s.install()
}
