import { rect } from '../../plan-ring.js'

// First base, facing north. The team walk continues behind the two benches
// and out to the clubhouse through the break in the back wall.
export const west = 293.3,
  east = 318.5,
  field = 410.25,
  rear = 414.25
export const returns = [rect(west, field, west + 0.18, 412.98), rect(east - 0.18, field, east, 412.98)]
export const backs = [rect(west + 0.18, 412.79, 304.95, 412.98), rect(306.85, 412.79, east - 0.18, 412.98)]
export const seats = [rect(295.5, 412.39, 304.65, 412.79), rect(307.15, 412.39, 316.3, 412.79)]
export const rail = rect(295.5, field - 0.09, 316.3, field + 0.09)
// A short padded return meets the south face of the W06H screen post.
export const corner = rect(west, 409.54, west + 0.18, field)

// No enclosed floor or pin. The walking index uses the actual boxes so
// neither the overhead shade nor the low rail can close off the aisle.
export const W06B = []
