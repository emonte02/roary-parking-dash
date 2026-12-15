import { rect } from '../../plan-ring.js'

// North is -Z. The two short arms shelter the quad, while the longer
// southeast arm meets the pond drive. Only ground obstructions go in EH.
export const view = [995, 3, 837, 1015.6, 8.65, 857.6]
export const pitch = 4.64
export const pier = 0.56
export const lowRoof = 13.96
export const highRoof = 20.11
export const stairRoof = 23.33
export const quad = [1015.6, 857.6]
export const west = [966.15, 859.62]
export const north = [1017.64, 806.48]

export function diagonal(u, v) {
  return [1022 + (u - v) * Math.SQRT1_2, 864 + (u + v) * Math.SQRT1_2]
}

export const towers = [rect(963.15, 866.95, 966, 875.3), rect(1025, 803.3, 1033.75, 806.35)]
export const bars = [rect(965.8, 863.65, 1017.3, 876), rect(1021.75, 806.15, 1034, 857.7)]
export const lake = [
  [5, 3.22],
  [67.8, 3.22],
  [67.8, -7.2],
  [67, -7.2],
  [67, -9.6],
  [60.6, -9.6],
  [60.6, -13.5],
  [11.55, -13.5],
  [11.55, -9.1],
  [7.65, -9.1],
  [7.65, -6.85],
  [5, -6.85],
].map(([u, v]) => diagonal(u, v))

// Splayed, double-height foyer at the inside corner and two service
// recesses at the back. Don't bridge the cutbacks with a roof footprint.
export const lobby = [
  [1013.7, 863.65],
  [1013.7, 859.8],
  [1017.8, 855.7],
  [1021.75, 855.7],
  [1021.75, 857.7],
  [1032.1, 857.7],
  [1032.1, 862.7],
  [1034, 863.05],
  [1036.6, 866.2],
  [1026.3, 875.85],
  [1024.6, 874.95],
  [1017.3, 874.95],
  [1017.3, 863.65],
]

export const columns = Array.from({ length: 11 }, (_, i) => [
  [west[0] + i * pitch, west[1]],
  [north[0], north[1] + i * pitch],
]).flat()
// The walking map indexes the individual pier boxes during batching.
// Keep those small obstacles out of the cartographic building polygons.
export const EH = [...bars, ...towers, lobby, lake]
