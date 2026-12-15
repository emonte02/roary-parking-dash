import { rect } from '../../plan-ring.js'

// Campus metres, with the gallery on the north and the two copper caps
// looking across the garden. The through route runs behind those caps.
// Allow for both shoulder lanes on the shared walk past the cantilever.
export const bay = 5.49
export const arcade = Array.from({ length: 5 }, (_, i) => 829.36 + bay * i)
export const pierWidth = 0.66
export const hall = [
  [831.1, 544.4],
  [836.6, 544.4],
  [836.6, 545.68],
  [859.72, 545.68],
  [859.72, 569.52],
  [851, 569.52],
  [851, 568.56],
  [845.5, 568.56],
  [845.5, 569.52],
  [838.6, 569.52],
  [838.6, 571.24],
  [830.6, 571.24],
  [830.6, 565],
  [831.94, 563.7],
  [831.94, 551.1],
  [831.1, 551.1],
]
export const tower = rect(856.05, 537.18, 860.65, 541.56)
export const shaft = rect(851.44, 539.2, 854.42, 541.83)
export const piers = arcade.map((x) => rect(x - pierWidth / 2, 541.25, x + pierWidth / 2, 541.91))
export const endPier = rect(arcade[0] - pierWidth / 2, 544, arcade[0] + pierWidth / 2, 544.6)
// Ground plans hold building masses. The walking index reads the small
// shaft and freestanding supports directly from their solid box meshes.
export const LC = [hall, tower]

// The 22 m walking stop looks into the recessed south doors. Both return
// flights rise over the plaza before reaching the Student Health loop.
export const view = [853, 3.8, 589.6, 848.3, 4.25, 569.3]
