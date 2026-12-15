import { MathUtils } from 'three'

// Match the sedan's overall footprint in metres, including mirrors and bumpers.
export const carWidth = 2.19
export const carLength = 4.36

// A surface bay has no authored approach. Project its long axis back
// into the aisle so we finish turning before crossing the stripe.
// Keep an already aligned or partially parked car on the direct path.
export function parkingPose(from, target, angle, t, aisle) {
  const { smoothstep, lerp } = MathUtils
  const sin = Math.sin(angle),
    cos = Math.cos(angle)
  const offset = (from.x - target.x) * sin + (from.z - target.z) * cos
  const swing = Math.atan2(Math.sin(angle - from.angle), Math.cos(angle - from.angle))
  const align = aisle || (Math.abs(offset) >= carLength && Math.abs(swing) > 0.16)
  const turn = smoothstep(t, 0, align ? 0.55 : 1)
  const pull = smoothstep(t, align ? 0.34 : 0, 1)
  const x = aisle?.x ?? (align ? target.x + sin * offset : from.x)
  const z = aisle?.z ?? (align ? target.z + cos * offset : from.z)
  return {
    x: lerp(lerp(from.x, x, turn), target.x, pull),
    y: target.y,
    z: lerp(lerp(from.z, z, turn), target.z, pull),
    angle: from.angle + swing * turn,
  }
}
