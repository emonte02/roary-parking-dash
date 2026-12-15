import { westCourtArrivals } from './west-court-site.js'
import { yardArrivals } from './yards-site.js'
import { craftArrivals } from './crafts-site.js'
import { supportArrivals } from './support-site.js'
import { neighborArrivals } from './neighbors-site.js'
import { apartmentArrivals } from './apartments-site.js'
import { housingArrivals } from './housing-site.js'
import { residenceArrivals } from './residence-site.js'
import { arenaArrivals } from './arena-site.js'
import { southArrivals } from './south-site.js'
import { coreViews, groundPlans } from './core-plans.js'
import { cscPoint, site } from './csc-site.js'
import { areas, driveSegments, namedPlaces, onStreet } from './streets.js'
import buildings from '../data/buildings.json' with { type: 'json' }
import { garageAt } from './garages.js'
import { clamp, nearby, lotSpaces } from './route.js'

// In portrait the elevated camera sits up to 21 m behind Roary. A clear
// road can still put a wall between the camera and the convertible.
const footprints = buildings
  .map(([code, [roof]]) => [code, roof])
  .concat(Object.entries(groundPlans).flatMap(([code, rings]) => rings.map((ring) => [code, ring])))
  .map(([code, ring]) => {
    const xs = ring.map(([x]) => x),
      zs = ring.map(([, z]) => z)
    return {
      code,
      ring,
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...zs),
      bottom: Math.max(...zs),
    }
  })
function clearView(x, z, dx, dz, stop) {
  for (const { code, ring, left, right, top, bottom } of footprints) {
    if (x < left - 23 || x > right + 23 || z < top - 23 || z > bottom + 23) continue
    for (let i = -22; i <= 12; i += 2) {
      const u = x + i * dx,
        v = z + i * dz
      if (u < left || u > right || v < top || v > bottom) continue
      // Behind the fixed northbound SAAC stop the camera passes over
      // West 6. The full chase-to-overhead blend clears the low gable
      // in both orientations (site-W06). Keep free taps conservative.
      if (stop === 'SAAC' && code === 'W06' && i <= -12) continue
      let inside = false
      let [a, b] = ring.at(-1)
      for (const [c, d] of ring) {
        if (b > v !== d > v && u < a + ((c - a) * (v - b)) / (d - b)) inside = !inside
        a = c
        b = d
      }
      if (inside) return false
    }
  }
  return true
}

// An empty reserved bay must stay available even after map travel.
const reserved = lotSpaces.filter((b) => b.open && b.use)

// Leave the whole convertible on asphalt with room to roll forward after arrival.
function clearApproach(x, z, dx, dz, stop) {
  for (let i = -2; i <= 10; i++) {
    const u = x + i * 1.1 * dx,
      v = z + i * 1.1 * dz
    if (
      garageAt(u, v, 1.4) ||
      !onStreet(u, v) ||
      !onStreet(u - dz * 1.15, v + dx * 1.15) ||
      !onStreet(u + dz * 1.15, v - dx * 1.15) ||
      nearby(u, v, false, 3.65)
    )
      return false
  }
  for (const b of reserved) {
    const t = clamp((b.x - x) * dx + (b.z - z) * dz, -2.2, 11)
    if ((x + t * dx - b.x) ** 2 + (z + t * dz - b.z) ** 2 < 3.65 ** 2) return false
  }
  return clearView(x, z, dx, dz, stop)
}

const headings = Array.from({ length: 16 }, (_, i) => {
  const a = ((i % 4) * Math.PI) / 2 + (Math.floor(i / 4) * Math.PI) / 8
  return [Math.sin(a), Math.cos(a)]
})

// The Student Success service lane sits under the lip of the north wing.
// Keep both endpoints smooth and reach the same peak before crossing the roof.
export function revealLift(view, mix) {
  const arc = Math.sin(Math.PI * mix)
  // Rise above Tamiami's tall east return on the way from the
  // lakeside entrance to the parking apron on 17th Street.
  if (coreViews.TAM && view === coreViews.TAM) return 51 * (1 - (1 - arc) ** 4)
  return 32 * (view === coreViews.SASC ? 1 - (1 - arc) ** 5 : arc)
}

export function landingAt(x, z, name) {
  // Navigate's complex pin falls on the shops roof. Show the public
  // entrance for the named destination. Unlabelled map taps stay local.
  if (name === 'Campus Support Complex') {
    const stop = areas.find((a) => a.code === 'CSC')
    return { ...stop, name, view: coreViews.CSC ?? stop.view }
  }
  if (name === 'Campus Support Complex Shops') {
    const [x, z] = cscPoint(-45, 2.44)
    return { x, z, angle: Math.PI / 2 + site.angle, name, view: coreViews.CSCS }
  }
  // These place pins sit near a service wall or in a pedestrian court.
  // Named stops use the public forecourt. Free map taps still pick the
  // nearest clear lane, including in the same parking lots.
  const stop = name && namedPlaces.find(([, title]) => title === name)
  const pin =
    stop &&
    (westCourtArrivals[stop[0]] ??
      yardArrivals[stop[0]] ??
      craftArrivals[stop[0]] ??
      supportArrivals[stop[0]] ??
      neighborArrivals[stop[0]] ??
      apartmentArrivals[stop[0]] ??
      southArrivals[stop[0]] ??
      arenaArrivals[stop[0]] ??
      residenceArrivals[stop[0]] ??
      housingArrivals[stop[0]])
  if (pin) {
    const [u, v, angle] = pin
    if (clearApproach(u, v, Math.sin(angle), Math.cos(angle), stop[0]))
      return { x: u, z: v, angle, name, view: coreViews[stop[0]] }
  }
  const garage = garageAt(x, z)
  if (garage)
    return {
      x: garage.x,
      y: garage.y,
      z: garage.z,
      angle: garage.angle + Math.PI,
      name: name || garage.label,
    }

  let best = Infinity,
    result
  function consider(u, v, dx, dz, road) {
    const dist = (x - u) ** 2 + (z - v) ** 2
    if (dist >= best || !clearApproach(u, v, dx, dz)) return
    best = dist
    result = { x: u, z: v, angle: Math.atan2(dx, dz), name: name || road || 'Free Drive' }
  }

  // Project onto individual lanes, respecting one-way direction and right-hand traffic.
  for (const { name: road, x: a, z: b, dx, dz, length, offsets, oneway } of driveSegments) {
    const along = clamp((x - a) * dx + (z - b) * dz, 0, length)
    const u = a + along * dx,
      v = b + along * dz
    for (const offset of offsets) {
      const sign = oneway || offset > 0 ? 1 : -1
      consider(u - dz * offset, v + dx * offset, dx * sign, dz * sign, road)
    }
  }

  // Lots have usable aisles without tagged centerlines. Search only pavement
  // closer than the nearest good lane, keeping a small preference for lane centers.
  if (!result) return { ...areas[0], name: name || areas[0].name }
  const limit = Math.sqrt(best) - 3.5
  for (let i = -Math.floor(limit / 2); i <= limit / 2; i++) {
    for (let j = -Math.floor(limit / 2); j <= limit / 2; j++) {
      if (4 * (i * i + j * j) >= Math.min(best, limit * limit)) continue
      const u = x + 2 * i,
        v = z + 2 * j
      if (!onStreet(u, v) || nearby(u, v, false, 3.65)) continue
      for (const [dx, dz] of headings) {
        const prev = best
        consider(u, v, dx, dz)
        if (best < prev) break
      }
    }
  }
  if (stop && coreViews[stop[0]]) result.view = coreViews[stop[0]]
  return result
}
