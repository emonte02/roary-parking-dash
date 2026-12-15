import { southeast } from '../../plan-ring.js'

// Local u runs southeast along the labs. Positive v faces the lawn.
export const origin = [1403.2, 265.4]
export const bay = 9.15
export const arcade = Array.from({ length: 6 }, (_, i) => 0.38 + (i + 1) * bay)
export const lecture = Array.from({ length: 11 }, (_, i) => {
  const angle = (i - 5) * 0.108
  return [18.6 + 23 * Math.sin(angle), 27 - 23 * Math.cos(angle)]
})
export const entrances = [11, 26.2, 50.7]
// At the green frontage the sloping tile cheek projects beyond the hall.
const toCheek = [
  [-4.35, 6.4],
  [4.71, 6.4],
  [4.71, 7.28],
  ...lecture,
  [36.9, 7.28],
  [36.9, 0.19],
  [55.45, 0.19],
  [55.45, 15.55],
  [55.7, 15.55],
  [55.7, 23.38],
  [46.15, 23.38],
  [46.15, 24.05],
  [41.6, 24.05],
]
const afterCheek = [
  [28.1, 24.05],
  // AHC4's diagonal continues under the gallery before turning south.
  [4.22, 24.05],
  [4.22, 21.35],
  [0, 21.35],
  [0, 16.25],
  [-4.35, 16.25],
]
export const hall = [...toCheek, ...afterCheek]
export const local = [
  [...toCheek, [41.6, 25.9], [28.1, 25.9], ...afterCheek],
  [
    [69.8, 15.55],
    [96.8, 15.55],
    [96.8, 20.2],
    [93.45, 20.2],
    [93.45, 27.9],
    [96.8, 27.9],
    [96.8, 34.88],
    [69.8, 34.88],
  ],
]
export const AHC3 = southeast(origin, local)
export const view = [1391, 3.2, 341, 1428, 10.2, 320]
