import { stops } from './shuttle-stops.js'
import { paths } from './court-site.js'
import { onStreet } from './streets.js'
import { garageAt, floorAt, fitsGarage } from './garages.js'

export { stops }

// The ring and a metre of clearance fit outside buildings and parked cars.
export const ringRadius = 5
export const pickups = [
  [1467, 568],
  [1458, 583],
  [1482, 607],
  [1467, 655],
  [1470, 457],
  [1356, 223],
  [1167, 229],
  [1368, 637],
  [1194, 562],
  [1182, 742],
  [1068, 550],
  [918, 406],
  [1266, 937],
  [1029, 997],
  [1239, 982],
  [1488, 490],
  [1431, 586],
  [1455, 706],
  [1359, 508],
  [1395, 370],
  [1335, 385],
  [1341, 295],
  [1200, 337],
  [1128, 388],
  [969, 370],
  [852, 322],
  [828, 526],
  [966, 487],
  [999, 601],
  [981, 694],
  [861, 700],
  [1050, 766],
  [1131, 841],
  [1200, 952],
  [1359, 898],
  [1449, 832],
  [1083, 937],
  [1101, 229],
  [984, 229],
  [840, 235],
  [1212, 595],
  [1125, 640],
  [1275, 760],
  [1332, 691],
  [1488, 313],
  [1416, 223],
  [897, 904],
  [924, 622],
  [1071, 469],
  [1254, 460],
  [1329, 790],
  [720, 229],
  [609, 280],
  [501, 319],
  [519, 466],
  [375, 496],
  [231, 601],
  [387, 751],
  [399, 826],
  [495, 856],
  [636, 940],
  [711, 925],
  [873, 1051],
  [966, 1129],
  [1077, 1141],
  [1206, 1129],
  [1395, 1105],
  [1488, 991],
  [1548, 901],
  [1620, 817],
  [1710, 796],
  [1557, 598],
  [1533, 385],
  [1557, 208],
  [1467, 121],
  [1167, 136],
  [933, 121],
  [750, 463],
  [732, 595],
  [768, 742],
  [552, 715],
  [519, 565],
  [669, 511],
  // Keep pickup coverage even where no building is a drop-off.
  [1395, 55],
  [405, 958],
  [267, 373],
  [153, 529],
  [225, 793],
  [312, 556],
  [168, 463],
  [321, 958],
  [426, 637],
  [1665, 370],
  [1644, 424],
  [1569, 454],
  [360, 433],
  [1488, 208],
  [504, 379],
  [381, 256],
  [1599, 664],
].map(([x, z], id) => ({ x, z, id }))

// A clear drop-off can also host a future pickup in less populated areas.
for (const { x, z } of stops) {
  if (!pickups.some((p) => Math.hypot(x - p.x, z - p.z) < 56)) pickups.push({ x, z, id: pickups.length })
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function rotation() {
  return { remaining: new Set(stops), recent: [] }
}

export function shift(random = Math.random, requests = rotation()) {
  const s = {
    point: { x: 1464, z: 520, y: 0, angle: 0.06 },
    yaw: 0.06,
    time: 90,
    rides: 0,
    late: 0,
    chain: 0,
    turn: 0,
    requests,
    waiting: [],
    target: null,
    requestTime: 0,
    ready: false,
    passenger: null,
    clean: true,
  }
  // Start with three separated choices along East Campus Circle.
  for (const p of [pickups[0], pickups[3], pickups[4]]) s.waiting.push(offer(p, random, requests, s.waiting))
  spawn(s, random)
  return s
}

// Index path bounds once. Keep holes such as planted courts off the pavement.
let walks
export function terrain(x, z) {
  if (garageAt(x, z)) return ['Garage', 20]
  if (onStreet(x, z)) return ['Road', 45]
  walks ??= paths.map((rings) => {
    const xs = rings[0].map((p) => p[0]),
      zs = rings[0].map((p) => p[1])
    return {
      rings,
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...zs),
      bottom: Math.max(...zs),
    }
  })
  for (const { rings, left, right, top, bottom } of walks) {
    if (x < left || x > right || z < top || z > bottom) continue
    let inside = false
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
        a = u
        b = v
      }
    }
    if (inside) return ['Path', 34]
  }
  return ['Grass', 25]
}

// Walking samples already include 0.4 m clearance. Cover the 5.86 m
// chassis out to its bumpers and both sides, including the swept corners.
const outline = [
  [2.65, 0],
  [-2.65, 0],
  ...[-2.65, -1.8, -0.9, 0, 0.9, 1.8, 2.65].flatMap((d) => [
    [d, -0.75],
    [d, 0.75],
  ]),
]
export function cartFloor(map, x, z, angle, previous, pushCar) {
  const garage = garageAt(x, z)
  const y = garage ? floorAt(x, z, previous) : map.floor(x, z, previous, undefined, pushCar)
  if (y === null || (garage && !fitsGarage(x, z, angle, y))) return null
  const dx = Math.sin(angle),
    dz = Math.cos(angle)
  for (const [forward, side] of outline) {
    const u = x + dx * forward + dz * side,
      v = z + dz * forward - dx * side
    if (garage) {
      // Use the slab or ramp grade near each bumper as the height reference.
      const near = floorAt((x + u) / 2, (z + v) / 2, y)
      if (near === null || floorAt(u, v, near) === null) return null
    } else if (map.floor(u, v, y, undefined, pushCar) === null) return null
  }
  return y
}

// Back out on the approach side, preserving the current ride and clock.
// If the cart arrived at a dead end, aim along the wall on the way out.
function recover(s, map, steer) {
  const p = s.point
  const clear = (q) => cartFloor(map, q.x, q.z, q.angle, q.y) !== null
  let safe = s.trail.find((q) => distance(q, p) >= 2.8 && clear(q))
  if (!safe && !clear(p)) {
    // If a bumper is already embedded, find the nearest clear position.
    for (let d = 0.35; d <= 5 && !safe; d += 0.35) {
      for (const offset of [Math.PI, 0, Math.PI / 2, -Math.PI / 2, 2.35, -2.35, 0.79, -0.79]) {
        const x = p.x + d * Math.sin(p.angle + offset),
          z = p.z + d * Math.cos(p.angle + offset)
        const y = cartFloor(map, x, z, p.angle, p.y)
        if (y !== null) {
          safe = { x, z, y, angle: p.angle }
          break
        }
      }
    }
  } else if (!safe) {
    // Short approach: trace backwards in small steps, never jumping a wall.
    const sign = s.blockedDirection || 1
    for (let d = 0.35; d <= 3.2; d += 0.35) {
      const x = p.x - sign * d * Math.sin(p.angle),
        z = p.z - sign * d * Math.cos(p.angle)
      const y = cartFloor(map, x, z, p.angle, safe?.y ?? p.y)
      if (y === null) break
      safe = { x, z, y, angle: p.angle }
    }
  }
  if (safe) {
    // Give the player room to turn even if the throttle stays down.
    const side = steer ? -Math.sign(steer) : 1
    const dir = s.blockedDirection || 1
    // Pick a heading with a clear exit, checking the turn and the first
    // few metres. In a blind alley face back along the approach.
    const exits = [side * 1.2, -side * 1.2, side * 1.65, -side * 1.65, side * 2.25, -side * 2.25, Math.PI]
    // A slide into a recess can leave the first safe pose facing a dead
    // end. Follow the known approach farther back until a turn fits.
    const anchors = [safe, ...s.trail.filter((q) => distance(q, p) > distance(safe, p) + 1 && clear(q))]
    escape: for (const anchor of anchors) {
      Object.assign(p, anchor)
      for (const turn of exits) {
        const yaw = p.angle + turn
        const probe = { ...p, angle: yaw }
        if (!clear(probe)) continue
        let open = true
        for (let d = 0.5; d <= 4; d += 0.5) {
          probe.x = p.x + dir * d * Math.sin(yaw)
          probe.z = p.z + dir * d * Math.cos(yaw)
          if (!clear(probe)) {
            open = false
            break
          }
        }
        if (open) {
          p.angle = yaw
          break escape
        }
      }
    }
    s.trail = []
    s.heading = p.angle
    s.speed = 0
  }
  s.blocked = 0
}

export function driveCart(s, dt, steer, brake, gas, map, crash, pushCar) {
  const p = s.point
  s.trail ??= []
  const startX = p.x,
    startZ = p.z
  const [surface, limit] = terrain(p.x, p.z)
  s.ground = surface
  s.ready ||= !!(brake || gas || steer)
  s.scrape = Math.max(0, (s.scrape || 0) - dt)
  s.impactDelay = Math.max(0, (s.impactDelay || 0) - dt)
  const target = brake ? -11 : gas ? limit : 0
  const rate = brake && s.speed > 0 ? 65 : gas ? 32 : 13
  s.speed += Math.sign(target - s.speed) * Math.min(Math.abs(target - s.speed), rate * dt)
  s.turn += (steer - s.turn) * (1 - Math.exp(-13 * dt))
  const angle = p.angle - s.turn * dt * (2.65 - 0.023 * Math.abs(s.speed)) * (s.speed < -0.5 ? -1 : 1)
  // Carry the previous travel direction into fast turns. The nose turns first,
  // then the rear hooks up as the steering unwinds.
  const drift = Math.min(1, Math.abs(s.speed) / 35)
  const heading = s.heading ?? p.angle
  s.heading = heading + (angle - heading) * (1 - Math.exp(-dt * (22 - 14 * drift)))
  const x = p.x + Math.sin(s.heading) * s.speed * dt,
    z = p.z + Math.cos(s.heading) * s.speed * dt
  function move(x, z, yaw = angle) {
    const y = cartFloor(map, x, z, yaw, p.y, pushCar)
    if (y === null) return false
    Object.assign(p, { x, z, y, angle: yaw })
    return true
  }
  if (!move(x, z)) {
    // A protruding corner can start inside a wall after a geometry change.
    // Separate it sideways before trying to slide along the wall.
    if (!s.trail.length && !s.blocked && cartFloor(map, p.x, p.z, p.angle, p.y) === null) {
      for (const side of [-0.5, 0.5, -1, 1]) {
        if (move(p.x + side * Math.cos(p.angle), p.z - side * Math.sin(p.angle), p.angle)) break
      }
    }
    // A corner can block rotation while the previous orientation still
    // allows a straight reverse or forward exit.
    if (angle !== p.angle && (x !== p.x || z !== p.z) && move(x, z, p.angle)) {
      s.heading = p.angle
    } else {
      const u = x - p.x,
        v = z - p.z
      const slide = (a, b) => move(a, b) || (angle !== p.angle && move(a, b, p.angle))
      const slideX = Math.abs(u) > 0.001 && slide(x, p.z)
      const slideZ = !slideX && Math.abs(v) > 0.001 && slide(p.x, z)
      if (slideX || slideZ) {
        const along = slideX ? Math.abs(u) : Math.abs(v)
        const fraction = along / Math.hypot(u, v)
        if (!(s.scrape > 0)) s.speed *= 0.58 + 0.42 * fraction
        s.scrape = 0.12
        // Deflect the velocity along the wall without overriding the steering.
        const tangent = slideX ? (Math.sign(u * s.speed) * Math.PI) / 2 : v * s.speed < 0 ? Math.PI : 0
        s.heading += Math.atan2(Math.sin(tangent - s.heading), Math.cos(tangent - s.heading)) * 0.68
      } else {
        // Never commit a pivot that puts the nose or tail inside a solid.
        move(p.x, p.z)
        s.heading = p.angle
        if (Math.abs(s.speed) > 10) crash('Obstacle!')
        if (!s.blocked) s.blockedDirection = Math.sign(s.speed)
        s.speed = 0
      }
    }
  }
  const progress = Math.hypot(p.x - startX, p.z - startZ)
  if (progress > 0 && (!s.trail.length || distance(p, s.trail[0]) > 0.6)) {
    s.trail.unshift({ ...p })
    if (s.trail.length > 14) s.trail.pop()
  }
  if ((gas || brake) && progress < dt * 0.3) {
    s.blocked = (s.blocked || 0) + dt
    if (s.blocked >= 0.23) recover(s, map, steer)
  } else s.blocked = 0
}

// Decide the route when a student appears. The displayed offer is binding.
export const tiers = [
  { min: 400, bonus: 25, color: 0xffbf16 },
  { min: 500, bonus: 35, color: 0x38caff },
  { min: 600, bonus: 50, color: 0xff609c },
]
// Space out requests for neighbouring buildings.
function area({ code }) {
  if (code.startsWith('AHC')) return 'AHC'
  if (code.startsWith('SIPA')) return 'SIPA'
  return code
}

export function offer(pickup, random, requests = rotation(), nearbyOffers = []) {
  const { remaining, recent } = requests
  const routes = stops.flatMap((destination) => {
    if (recent.includes(destination)) return []
    const meters = Math.floor(distance(pickup, destination))
    const tier = tiers.findLast((t) => meters >= t.min)
    return tier ? [{ destination, tier, meters }] : []
  })
  // Draw without replacement. If all outstanding stops are too close,
  // offer a longer ride and leave those stops for a different pickup.
  let choices = routes
  function prefer(predicate) {
    const matches = choices.filter(predicate)
    if (matches.length) choices = matches
  }
  prefer((r) => remaining.has(r.destination))
  prefer((r) => !nearbyOffers.some((o) => o.destination === r.destination))
  // Save a distant option for the next trip when the remaining buildings
  // cluster together. Otherwise we may arrive surrounded by short routes.
  if (remaining.size > 1 && remaining.size < stops.length) {
    prefer(({ destination }) =>
      [...remaining].some((next) => distance(destination, next) >= tiers[0].min + 100),
    )
  }
  const nearbyAreas = new Set([...recent.slice(-3), ...nearbyOffers.map((o) => o.destination)].map(area))
  prefer((r) => !nearbyAreas.has(area(r.destination)))
  prefer((r) => !nearbyOffers.some((o) => o.tier === r.tier))
  return { ...pickup, ...choices[Math.floor(random() * choices.length)] }
}

// Refresh distant requests as the cart moves. Keep nearby students in place
// so a rider never disappears during an approach.
function spawn(s, random) {
  const range = (p) => distance(p, s.point)
  s.waiting = s.waiting.filter((p) => range(p) < 190)
  const options = pickups.filter((p) => !s.waiting.some((o) => o.id === p.id) && range(p) >= 60)
  function add(pool, count) {
    while (pool.length && count > 0) {
      const [p] = pool.splice(Math.floor(random() * pool.length), 1)
      if (s.waiting.some((other) => distance(other, p) < 85)) continue
      count--
      s.waiting.push(
        offer(
          p,
          random,
          s.requests,
          s.waiting.filter((o) => distance(o, p) < 190),
        ),
      )
    }
  }
  add(
    options.filter((p) => range(p) < 190),
    4 - s.waiting.length,
  )
  add(
    options.filter((p) => range(p) >= 190),
    15,
  )
  s.spawnAt = { x: s.point.x, z: s.point.z }
}
function resetPickups(s, random) {
  s.passenger = s.target = null
  s.requestTime = 0
  s.waiting = []
  spawn(s, random)
}

export function rideRequest(target, random) {
  const { code, lines } = target
  const variant = Math.floor(random() * lines.length)
  return { text: lines[variant], file: code + '-' + variant + '.mp3' }
}

export function dispatch(s, dt, toast, beep, random = Math.random) {
  if (!s.ready) return
  s.time -= dt
  if (s.time <= 0) return true
  if (s.passenger) {
    s.requestTime -= dt
    s.deadline -= dt
    if (s.deadline <= 0) {
      s.late++
      resetPickups(s, random)
      s.chain = 0
      toast('Class started · Find another ride', 1.6)
      beep(180, 0.3)
      return
    }
  }
  if (!s.passenger && distance(s.point, s.spawnAt) > 75) spawn(s, random)
  if (s.point.y > 1) return
  if (!s.passenger) {
    const rider = s.waiting.find((p) => distance(s.point, p) <= ringRadius)
    if (!rider) return
    s.passenger = rider
    s.target = rider.destination
    // Passing a waiting student never consumes a destination.
    const { recent, remaining } = s.requests
    remaining.delete(s.target)
    if (!remaining.size) s.requests.remaining = new Set(stops)
    recent.push(s.target)
    if (recent.length > 12) recent.shift()
    s.trip = rider.meters
    s.deadline = Math.ceil(16 + s.trip / 16)
    s.clean = true
    s.requestTime = 4
    s.request = rideRequest(s.target, random)
    beep(660)
    beep(880, 0.12, 0.1)
  } else {
    if (distance(s.point, s.target) > ringRadius) return
    s.rides++
    s.chain++
    const bonus = s.passenger.tier.bonus
    const points = Math.round(
      200 + s.trip + 5 * s.deadline + 50 * Math.min(5, s.chain - 1) + (s.clean ? 100 : 0),
    )
    s.score += points
    s.time += bonus
    toast((s.clean ? 'Clean ride' : 'On time') + ' · +' + points + ' pts · +' + bonus + 's', 2)
    ;[523, 659, 784, 1046].forEach((f, i) => beep(f, 0.17, i * 0.075))
    resetPickups(s, random)
  }
}
