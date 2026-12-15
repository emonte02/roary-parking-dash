import { rect } from '../../plan-ring.js'

// Only the dark, screened house is enclosed. Leave the surrounding nursery,
// the strip along the outfield and the space between the two gardens walkable.
export const shade = { west: 554.55, east: 566.95, north: 809.65, south: 828.05 }
export const preservePlan = [rect(shade.west, shade.north, shade.east, shade.south)]

export const yard = { west: 553.15, east: 568.05, north: 792.15, south: 829.55, gate: 559.1 }
export const garden = { west: 553.1, east: 567.9, north: 836.15, south: 859.35, gate: 560.1 }
