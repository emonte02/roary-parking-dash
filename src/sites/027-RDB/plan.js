import { rect } from '../../plan-ring.js'

// Metres east and south. Only the public thresholds are connected through
// the building. The links between them are simplified for outdoor play.
export const east = 506.4
export const lake = 509.5
export const north = 795.45
export const gate = 768.5
export const rear = 795.2
export const portico = [474.1, 486.7, 499.3, 511.9]
export const fountain = [766.65, 553.05]
export const low = 10.1
export const high = 14.73

// Solid returns at grade. The upper floor reaches over the west entrance,
// three door groups at each end of the east passage, and two shaded walks.
export const RDB = [
  rect(737.75, 473, 791.75, 499.15),
  rect(791.75, 473, north - 1.92, east - 2.05),
  rect(north + 1.92, 473, 825.45, 499.15),
  rect(north + 1.92, 499.15, 817.2, east - 2.05),
  rect(791.75, east + 2.05, 817.2, 520),
  rect(785.25, 520, 817.2, 540.4),
  rect(737.75, 499.15, 749.5, lake - 1.65),
  rect(737.75, lake + 1.65, 749.5, 537.45),
  rect(749.5, 529.4, gate - 1.55, 537.45),
  rect(gate + 1.55, 529.4, 785.25, 537.45),
  rect(737.75, 537.45, 749.5, 568.85),
  rect(783.35, 537.45, 785.25, 568.85),
  rect(785.25, 540.4, 812.15, 568.85),
  rect(737.75, 568.85, 812.15, 573.65),
  rect(737.75, 573.65, 798.65, 580.25),
]

// The walking index reads individual pier boxes directly from the scene,
// as it does the round columns on the east terrace.
export const piers = [
  ...Array.from({ length: 6 }, (_, i) => rect(750.7 + i * 6.7, 526, 752.5 + i * 6.7, 526.65)),
  ...Array.from({ length: 5 }, (_, i) => rect(778.3, 539.1 + i * 6.7, 778.98, 540.8 + i * 6.7)),
]

// The east lawn frames the projecting cornice. The on-foot stop falls
// on the approach axis, 22 m back from the entrance.
export const view = [858, 3.6, east, 818, 7.6, east]
