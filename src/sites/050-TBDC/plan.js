// East Loop is on the southwest, the terrace and the high curved wall face the lake.
// Sample the same bows for the walls, map and walking index.
export const mix = ([x, z], [u, v], t) => [x + (u - x) * t, z + (v - z) * t]
export const curve = (a, b, c, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    return mix(mix(a, b, t), mix(b, c, t), t)
  })

export const bow = curve([1478.9, 566.4], [1491.1, 581.28], [1510.3, 585.45], 14)
export const cedar = curve([1515.8, 593.8], [1536.8, 599.0], [1557.25, 588.05], 10)
export const lake = curve([1514.6, 562.1], [1533.6, 555.4], [1552.9, 571.9], 12)
export const inside = curve([1511.1, 581.95], [1529.8, 584.8], [1543.7, 576.15], 12)
export const portal = [inside[0], [1517.7, 584.05]]
export const tail = [
  [1513.65, 567.85],
  [1503.4, 566.2],
  [1501, 571.1],
  [1494.8, 565.9],
  [1488.9, 558.65],
]
export const east = [1551.1, 577.15]
export const notch = [1545.5, 580.5]

// A short polygonal projection sits in front of the recessed east glass.
const stations = [
  [0.1, 0],
  [0.17, 0.55],
  [0.34, 1.04],
  [0.68, 1.04],
  [0.81, 0.63],
  [0.93, 0],
]
function end(t, d) {
  const [x, z] = mix(inside.at(-1), lake.at(-1), t)
  return [x + 0.42 * d, z + 0.91 * d]
}
export const cove = stations.map(([t, d]) => end(t, d - 0.88))
export const coveTop = stations.map(([t, d]) => end(0.5 + (t - 0.5) * 0.88, d * 0.69 - 0.86))

export const tower = { x: 1517.17, z: 596.72, yaw: -1.037, width: 2.76, depth: 1.19 }
const c = Math.cos(tower.yaw),
  s = Math.sin(tower.yaw)
export const towerBase = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
].map(([i, j]) => {
  const u = (i * tower.width) / 2,
    v = (j * tower.depth) / 2
  return [tower.x + c * u + s * v, tower.z - s * u + c * v]
})
export const pier = [1509, 591.7]
// The detached tower and canopy pier are smaller than the campus polygon
// minimum. The walking map indexes their actual rotated box meshes directly.
export const SHC = [
  [...bow, ...portal, ...cedar, east, notch, inside.at(-1), ...cove, ...lake.toReversed(), ...tail],
]
export const view = [1488.5, 2.25, 611.8, 1513.4, 10.1, 594.5]
