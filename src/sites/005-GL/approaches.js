import { box, group } from '../../art.js'
import { lamp } from '../../grounds.js'
import { paving } from '../../plazas.js'

// Keep all apron finishes below the step threshold. The shared walk mesh
// already carries both northern boundary sections and both covered paths.
function avenue(root, plant) {
  const g = group(root, 1171.9, 0, 509.6)
  box(g, 0xb7aa99, 0, 0.009, 0, 69.35, 0.065, 19.27)
  box(g, 0xb78f74, 0, 0.05, 0, 69.35, 0.03, 7.48)
  for (let j = -7; j <= 7; j++) box(g, 0xd7bfa3, 4.83 * j, 0.068, 0, 0.19, 0.015, 7.48)
  for (let i = -2; i <= 2; i++) box(g, 0x926451, 0, 0.068, i * 1.55, 69.3, 0.009, 0.034)
  for (const s of [-1, 1]) {
    const x = s < 0 ? 1130.62 : 1217.24
    paving(root, x, 509.6, s < 0 ? 13.24 : 21.52, 10.2)
    for (const f of [-1, 1]) {
      const z = 509.6 + f * 7.83
      const palms = s < 0 ? [1127.97, 1134.22] : [1211.7, 1218.4, 1226.43]
      for (const u of palms) {
        plant(0, u, z, 12.8 + (u % 2))
        for (let j = -2; j <= 2; j++) {
          const shrub = u + j * 0.73
          if (Math.abs(shrub - 1225) > 0.9) plant(f < 0 ? 2 : 3, shrub, z, 0.87)
        }
      }
      lamp(root, s < 0 ? 1130 : 1214.9, 509.6 + f * 5.76)
    }
  }
}

export function approaches(root, plant) {
  avenue(root, plant)
  // Front terrace and side returns. End the marble at the lake path,
  // the parking curb, and the lawn beyond the colonnade.
  box(root, 0xdfd7c7, 1176, 0, 438.49, 104, 0.046, 6.98)
  paving(root, 1171.85, 447.95, 38.35, 11.9)
  box(root, 0xc7bdab, 1225.66, 0, 473.25, 4.6, 0.046, 62.5)
  box(root, 0xcec3ae, 1126.96, 0, 467.9, 4.08, 0.046, 51.8)
  box(root, 0xe0d3bd, 1133.94, 0, 499.15, 17.88, 0.046, 10.66)
  box(root, 0xe0d3bd, 1212.23, 0, 499.91, 22.26, 0.046, 9.15)
  for (const s of [-1, 1]) {
    const x = 1171.9 + s * 7.88
    box(root, 0xddd2bd, x, 0.31, 438.28, 4.08, 0.62, 2.64)
    box(root, 0x614a38, x, 0.64, 438.28, 3.72, 0.08, 2.25)
    for (let j = -1; j <= 1; j++) plant(2, x + j * 1.08, 438.28, 1.1)
    plant(0, x, 438.28, 9.56)
    const u = 1171.9 + s * 19.22
    box(root, 0xc2b6a3, u, 0.007, 527.55, 19.65, 0.05, 17.02)
    box(root, 0xc2b6a3, 1171.9 + s * 16.45, 0.007, 541.69, 13.6, 0.05, 11.28)
    // Leave the first east corner clear where the Graham canopy turns.
    for (let j = s > 0 ? 1 : 0; j < 5; j++) plant(2, 1171.9 + s * 24.95, 542 + j * 2.7, 1.26)
  }
  paving(root, 1171.9, 552.66, 46.27, 10.68)
}
