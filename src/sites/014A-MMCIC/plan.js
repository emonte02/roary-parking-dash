// The rounded end faces the roundabout. The counter faces the narrow
// pull-off to the west. Keep the glass inside the parapet on both sides.
export const booth = { x: 915.05, z: 177.88, radius: 3.66, back: 5.86, angle: 0.026 }

export function roundEnd(r, back, steps = 20) {
  const points = [
    [-r, -back],
    [r, -back],
  ]
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps
    points.push([r * Math.cos(a), r * Math.sin(a)])
  }
  return points
}
export function toGate([u, v]) {
  const { x, z, angle } = booth
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [x + u * c + v * s, z + v * c - u * s]
}
export const MMCIC = [roundEnd(booth.radius, booth.back).map(toGate)]
export const entryApron = roundEnd(4.61, 7.49).map(toGate)
export const islandReserve = [906.1, 156, 16.4, 37.7]
export const palms = [
  [916.4, 184.85, 10.3],
  [915.6, 187.6, 9.7],
  [918.62, 168.55, 10.5],
  [915.34, 164.8, 10.1],
  [918.83, 161.1, 11.4],
]
