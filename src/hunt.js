// Rules for Find Kat's Car. Keep this module free of rendering code
// so the tests can run it without a browser.
export const pingTime = 3
export const pingCooldown = 10
export const foundRadius = 8.5
export const huntTime = 300
const bands = [
  [60, 'Burning'],
  [150, 'Hot'],
  [300, 'Warm'],
  [500, 'Cool'],
  [800, 'Cold'],
]
// Kat parks in an open, unreserved surface space away from the start.
export function hideout(spaces, from, random = Math.random, minimum = 320) {
  const free = spaces.filter((bay) => bay.open && !bay.use)
  const far = free.filter((bay) => Math.hypot(bay.x - from.x, bay.z - from.z) >= minimum)
  const pool = far.length ? far : free
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]
}
export function warmth(distance) {
  const level = Math.max(0.04, Math.min(1, 1 - distance / 1000))
  const name = bands.find(([limit]) => distance < limit)?.[1] ?? 'Freezing'
  // The bells ring faster as the player gets nearer.
  return { level, name, interval: 2.6 - 2.3 * level ** 2 }
}
// Positive values put the target on the right of the heading.
export function bearing(from, heading, target) {
  const dx = target.x - from.x,
    dz = target.z - from.z
  const distance = Math.hypot(dx, dz) || 1
  return {
    distance,
    right: (-dx * Math.cos(heading) + dz * Math.sin(heading)) / distance,
    ahead: (dx * Math.sin(heading) + dz * Math.cos(heading)) / distance,
  }
}
