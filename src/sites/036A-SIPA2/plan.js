// Campus metres. Only the occupied base goes into the ground index.
// The west arcade, the north prow and the four south links all overhang it.
export const view = [929.6, 3.1, 518, 908.6, 12, 541.7]
export const decks = [0, 4.57, 8.84, 13.11, 17.38]
export const court = [921, 0, 548]
export const link = { x: 921.45, z: 581.8, width: 1.85 }

const fold = [
  [903.25, 537.6],
  [904.65, 540.35],
  [906.3, 537.87],
]
export const island = [
  [913.5, 561.5],
  [916.6, 561.5],
  [918, 563.9],
  [916.6, 566.3],
  [913.5, 566.3],
  [912.1, 563.9],
]

export const base = [
  [866.75, 536.5],
  [894.1, 538.89],
  [894.3, 536.82],
  ...fold,
  [908.6, 538.07],
  [908.6, 546.95],
  [902.3, 557.86],
  [912.8, 576.05],
  [915.2, 576.05],
  [918.85, 582.38],
  [916.25, 586.95],
  [868.15, 586.95],
  [866.75, 584.5],
]
// Include the sloping edge up to pedestrian head height in the footprint.
// The inclined wall above it projects over a walkable part of the apron.
export const SIPA2 = [
  [...base.slice(0, 6), [910.34, 538.06], [910.3, 538.5], [908.6, 538.33], ...base.slice(7)],
  island,
]

const tip = [
  [link.x, link.z - link.width / 2],
  [link.x, link.z + link.width / 2],
]
const bar = [[919, 576.65], ...tip, [919, 586.95], [865.2, 586.95]]
export const high = [[894.3, 536.82], ...fold, [913.55, 538.5], [891.52, 576.65], ...bar]
export const podium = [
  [864.5, 534.2],
  [894.3, 536.82],
  ...fold,
  [908.6, 538.07],
  [908.6, 547.07],
  [902.75, 557.2],
  [913.98, 576.65],
  ...bar,
  [869.74, 579.08],
  [864.5, 579.08],
]

// Two full turns. The west landing is shared with both galleries.
// A straight extension of the last run crosses the gap to the terrace.
export const turns = [
  [908.38, 563.82],
  [915, 563.82],
  [911.69, 558.09],
]
export const landingRadius = 1.47
export const halfWidth = 0.94
export const flights = Array.from({ length: 6 }, (_, i) => {
  const [x, z] = turns[i % 3],
    [u, v] = turns[(i + 1) % 3]
  const level = Math.floor(i / 3)
  const rise = (decks[level + 1] - decks[level]) / 3
  const length = Math.hypot(u - x, v - z)
  return {
    x,
    z,
    dx: (u - x) / length,
    dz: (v - z) / length,
    length,
    low: decks[level] + (i % 3) * rise,
    rise,
  }
})
export const trim = 1.12
export const steps = 11
export const supports = [
  [909.54, 563.13, 8.6],
  [913.84, 563.13, 5.76],
  [911.69, 559.44, 7.18],
]
export function westWingStairCamera(x, z) {
  return x >= 905 && x <= 916.8 && z >= 556.3 && z <= 568.2
}
export const crossing = { x: turns[0][0], z: turns[0][1], dx: -0.5, dz: Math.sqrt(0.75), length: 4.6 }

function local(f, x, z) {
  const a = x - f.x,
    b = z - f.z
  return [a * f.dx + b * f.dz, Math.abs(b * f.dx - a * f.dz)]
}

// Called ahead of the ordinary ground index. At grade, yield to that index
// below the high flights. From above, never snap through a landing to grass.
export function westWingFloor(x, z, previous, pad = 0.4) {
  if (x < 891 || x > 917 || z < 556 || z > 577) return
  if (
    Math.abs(previous - decks[2]) <= 0.28 &&
    z < 576.65 - pad - 0.1 &&
    (x - 891.52) * 0.866 + (z - 576.65) * 0.5 > pad + 0.1 &&
    (x - 902.75) * 0.866 - (z - 557.2) * 0.5 < -pad - 0.12
  )
    return decks[2]
  for (const [a, b, h] of supports) {
    if (previous < h && Math.hypot(x - a, z - b) < pad + 0.21) return null
  }
  if (previous > 4.25) {
    const [along, across] = local(crossing, x, z)
    if (along >= 0 && across < halfWidth - pad - 0.04) {
      if (along < crossing.length && Math.abs(previous - decks[2]) <= 0.28) return decks[2]
      if (along < 3.25 && Math.abs(previous - decks[1]) <= 0.28) return decks[1]
    }
  }
  for (const f of flights) {
    if (previous < f.low - 0.28 || previous > f.low + f.rise + 0.28) continue
    const [along, across] = local(f, x, z)
    if (along < 0 || along > f.length || across > halfWidth - pad - 0.05) continue
    const fraction = Math.max(0, Math.min(1, (along - trim) / (f.length - 2 * trim)))
    const y = f.low + fraction * f.rise
    if (Math.abs(previous - y) <= 0.28) return y
  }
  for (const [i, f] of flights.entries()) {
    const [a, b] = turns[(i + 1) % 3]
    if (Math.hypot(x - a, z - b) < landingRadius - pad - 0.05 && Math.abs(previous - f.low - f.rise) <= 0.28)
      return f.low + f.rise
  }
  if (previous > 0.28) return null
  // The stepped prisms aren't boxes in the shared index. Keep the first
  // flight solid even at grade, and allow passage under the high end.
  for (let i = 0; i < 2; i++) {
    const f = flights[i]
    const [along, across] = local(f, x, z)
    if (along < trim - pad || along > f.length - trim + pad || across > halfWidth + pad) continue
    if (f.low + ((along - trim) * f.rise) / (f.length - 2 * trim) < 2.45) return null
  }
}
