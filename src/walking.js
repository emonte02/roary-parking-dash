import { bridgeFloor, bridgeEye } from './sites/PG6-PG6/bridge-plan.js'
import { walkCamera as techCanopy } from './sites/PG6-PG6/plan.js'
import { lobby as goldLobby } from './sites/PG1-PG1/plan.js'
import { innovationFloor } from './sites/048-INV1/plan.js'
import { jelkeFloor, jelkeEye } from './sites/GH2-SPE/plan.js'
import { greekHouseFloor, greekHouseEye } from './sites/GH1-GH1/plan.js'
import { bankHeight } from './support-site.js'
import { solarFloor } from './sites/SH-SH/plan.js'
import { bikeShopFloor } from './sites/M01-BS/plan.js'
import { empowermentFloor } from './sites/M06-SANE/plan.js'
import { gazeboEye } from './sites/GZ9-GZ9/plan.js'
import { systemsFloor } from './sites/W10C-W10C/plan.js'
import { annexFloor } from './sites/M05-M05/plan.js'
import { apartmentACamera } from './sites/THA-UAA/plan.js'
import { apartmentBFloor } from './sites/THB-UAB/plan.js'
import { apartmentCFloor } from './sites/THC-UAC/plan.js'
import { apartmentDFloor } from './sites/THD-UAD/plan.js'
import { apartmentEFloor } from './sites/THE-UAE/plan.js'
import { apartmentKFloor } from './sites/THK-UAK/plan.js'
import { apartmentLFloor } from './sites/THL-UAL/plan.js'
import { bbsFloor } from './sites/015-BBS/plan.js'
import { softballFloor, softballEye } from './sites/W06H-SC/plan.js'
import { northFieldEye, stair as fieldStair } from './sites/034A-34A/plan.js'
import { studioFloor } from './sites/047-AS/plan.js'
import { westWingFloor, westWingStairCamera } from './sites/036A-SIPA2/plan.js'
import { porchHeight } from './west-site.js'
import { marcFloor, walkView as walkViewMARC } from './sites/025-MARC/plan.js'
import { sascFloor } from './sites/045-SASC/plan.js'
import { towerFloor, towerStairCamera } from './sites/C01-TWR/plan.js'
import { link } from './sites/044-ACC/plan.js'
import { Matrix4 } from 'three'
import buildings from '../data/buildings.json' with { type: 'json' }
import { fountain, fountainView, islands, terraces, water } from './court-site.js'
import { terraceHeight as stockerHeight } from './sites/038-ASTRO/plan.js'
import { ahc4Floor } from './sites/042-AHC4/plan.js'
import { ahc5Floor } from './sites/043-AHC5/plan.js'
import { cbcFloor } from './sites/030-CBC/plan.js'
import { tenFloor } from './sites/010-BT/plan.js'
import { caseFloor, caseStairEye, lakeView } from './sites/008-CASE/plan.js'
import { pcFloor, walkView as pcWalkView } from './sites/001-PC/plan.js'
import { groundPlans, coreViews } from './core-plans.js'
import { extent, namedPlaces } from './streets.js'
import { clamp, lotSpaces } from './route.js'
import { garageAt, garageBays, floorAt, inOpening } from './garages.js'
import { carLength, carWidth } from './vehicle.js'

// Approaching on foot can use different public entrances from the street reveal.
const walkingViews = { ...coreViews, PC: pcWalkView, CASE: lakeView, MARC: walkViewMARC }
const exteriorFloors = [
  solarFloor,
  bikeShopFloor,
  empowermentFloor,
  systemsFloor,
  annexFloor,
  greekHouseFloor,
  jelkeFloor,
  innovationFloor,
  apartmentBFloor,
  apartmentCFloor,
  apartmentDFloor,
  apartmentEFloor,
  apartmentKFloor,
  apartmentLFloor,
  bbsFloor,
  softballFloor,
  studioFloor,
  westWingFloor,
  marcFloor,
  towerFloor,
  sascFloor,
  ahc4Floor,
  ahc5Floor,
  cbcFloor,
  tenFloor,
  pcFloor,
  caseFloor,
  bridgeFloor,
]
const radius = 0.4
const tile = (v) => Math.floor(v / 12)
const key = (x, z) => x * 1000 + z

// Even-odd fill keeps courtyard holes open. Test the edge as well so a
// shoulder can't pass through a corner or a thin strip of shoreline.
function touches(rings, x, z, pad) {
  let inside = false
  for (const ring of rings) {
    let [a, b] = ring.at(-1)
    for (const [c, d] of ring) {
      const dx = c - a,
        dz = d - b
      if (b > z !== d > z && x < a + (dx * (z - b)) / dz) inside = !inside
      const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1), 0, 1)
      if ((x - a - dx * t) ** 2 + (z - b - dz * t) ** 2 < pad * pad) return true
      a = c
      b = d
    }
  }
  return inside
}

function inCar(x, z, car) {
  const dx = x - car.x,
    dz = z - car.z,
    s = Math.sin(car.angle),
    c = Math.cos(car.angle)
  return (
    Math.abs(dx * c - dz * s) < carWidth / 2 + radius && Math.abs(dx * s + dz * c) < carLength / 2 + radius
  )
}

// At parking level Roary can squeeze between sedans and cross empty bays.
// Keep the through lanes and the holes cut in the upper slab for ramps
// consistent with garage-art.js, even where one route crosses another.
function garageFloor(g, x, z, previous) {
  if (!garageAt(x, z, -0.85)) {
    // The northwest arcade reaches the Gold parking aisle on foot only.
    const lobby =
      g.number === 1 && x < g.left + 0.85 && Math.abs(z - goldLobby.z) <= goldLobby.width / 2 - radius
    if (previous > 0.48 || (!lobby && !inOpening(g, x, z))) return null
    if (!garageAt(x, z)) return 0
  }
  const lane = floorAt(x, z, previous)
  if (lane !== null) return lane
  if (Math.abs(previous - g.y) > 0.28) return null
  for (const r of g.ramps) {
    if ((x - r.x) * r.dx >= 15 && (r.end - x) * r.dx > 0 && Math.abs(z - r.z) < r.width / 2 + 0.32)
      return null
  }
  return garageBays(g).some((bay) => !bay.open && inCar(x, z, bay)) ? null : g.y
}

// Built lazily on the first exit. The driving mask is deliberately absent
// outdoors. Grass, pedestrian paving, courts and streets are all continuous.
export function walkingMap(architecture, foliage) {
  const cells = new Map()
  function add(x, z, rx, rz, obstacle) {
    for (let i = tile(x - rx - radius); i <= tile(x + rx + radius); i++)
      for (let j = tile(z - rz - radius); j <= tile(z + rz + radius); j++) {
        const id = key(i, j)
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id).push(obstacle)
      }
  }
  function polygon(rings, top, step = false) {
    const xs = rings[0].map(([x]) => x),
      zs = rings[0].map(([, z]) => z)
    const left = Math.min(...xs),
      right = Math.max(...xs),
      north = Math.min(...zs),
      south = Math.max(...zs)
    add((left + right) / 2, (north + south) / 2, (right - left) / 2, (south - north) / 2, {
      low: -1,
      top,
      step,
      hit: (x, z, pad) => touches(rings, x, z, pad),
    })
  }
  for (const rings of water) polygon(rings, 0.35)
  for (const ring of islands) polygon([ring], 0.56)
  for (const { ring, y } of terraces) polygon([ring], y, true)
  // A custom ground plan already contains every wing of the complex.
  for (const [code, rings] of buildings) if (!groundPlans[code]) polygon(rings, Infinity)
  for (const floors of Object.values(groundPlans)) for (const ring of floors) polygon([ring], Infinity)
  function box(x, z, width, depth, angle, low, top, step = false, bay) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const rx = Math.abs(c * width) + Math.abs(s * depth),
      rz = Math.abs(s * width) + Math.abs(c * depth)
    add(x, z, rx, rz, {
      low,
      top,
      step,
      bay,
      hit: (u, v, pad) =>
        Math.abs((u - x) * c - (v - z) * s) < width + pad &&
        Math.abs((u - x) * s + (v - z) * c) < depth + pad,
    })
  }
  for (const bay of lotSpaces) {
    if (!bay.open)
      box(
        bay.x,
        bay.z,
        carWidth / 2,
        bay.use === 'fleet' ? 2.35 : carLength / 2,
        bay.angle,
        0,
        1.62,
        false,
        bay,
      )
  }

  // Use the same placed piers, columns, stairs, benches and trunks as the
  // renderer. Keep the vertical limits for the camera under covered walks.
  const world = new Matrix4()
  function indexMesh(obj) {
    if (!obj.isMesh) return
    // Thin screens and solid masonry share panel batches. Preserve the
    // actual depth of returns and piers for the shoulder and camera tests.
    if (obj.userData.barriers)
      for (const [x, z, length, angle, low, top, depth = 0.072] of obj.userData.barriers)
        box(x, z, length / 2, depth / 2, angle, low, top)
    const trunk = obj.userData.trunk
    const cylinder = obj.geometry.type === 'CylinderGeometry'
    if (!trunk && !cylinder && obj.geometry.type !== 'BoxGeometry') return
    for (let i = 0; i < (obj.isInstancedMesh ? obj.count : 1); i++) {
      if (obj.isInstancedMesh) {
        obj.getMatrixAt(i, world)
        world.premultiply(obj.matrixWorld)
      } else world.copy(obj.matrixWorld)
      const m = world.elements
      const x = m[12],
        z = m[14],
        half = (Math.abs(m[5]) * (obj.geometry.parameters.height ?? 1)) / 2
      const low = m[13] - half,
        top = m[13] + half
      if (top < 0.15 || low > 6 || Math.abs(m[5]) < 0.05) continue
      const width = Math.hypot(m[0], m[2]),
        depth = Math.hypot(m[8], m[10])
      if (cylinder || trunk) {
        const r = Array.isArray(trunk)
          ? trunk[obj.geometry.attributes.useOther.getX(i)]
          : trunk || width * obj.geometry.parameters.radiusBottom
        add(x, z, r, r, { low, top, hit: (u, v, pad) => (x - u) ** 2 + (z - v) ** 2 < (r + pad) ** 2 })
      } else {
        const step = low < 0.1 && top <= 1.2 && width > 5 && depth > 0.3
        // A float32 instance at x=1222.3 shifts by 0.049 mm. Keep
        // exact tangencies open after batching, as on the source boxes.
        const rounding = obj.isInstancedMesh && !step ? 0.0001 : 0
        box(x, z, width / 2 - rounding, depth / 2 - rounding, Math.atan2(m[8], m[10]), low, top, step)
      }
    }
  }
  architecture?.traverse(indexMesh)
  foliage?.traverse(indexMesh)

  function floor(x, z, previous = 0, car, pushCar) {
    if (x < radius || z < radius || x > extent[0] - radius || z > extent[1] - radius) return null
    if (car && Math.abs((car.y ?? 0) - previous) < 1.8 && inCar(x, z, car)) return null
    // The clinic connector ends at an upper door. Keep the ground
    // path beneath it and never lift a pedestrian through the floor.
    if (
      Math.abs(previous - link.y) < 0.24 &&
      z >= 98 + radius &&
      z < link.z + 1 &&
      Math.abs(x - link.x) <= link.width / 2 - radius
    )
      return link.y
    const garage = garageAt(x, z, radius)
    if (garage) return garageFloor(garage, x, z, previous)
    // A gallery can be directly above a walkable arcade. Preserve the
    // previous floor through the crossing, including an explicit blocked step.
    for (const sample of exteriorFloors) {
      const level = sample(x, z, previous, radius)
      if (level !== undefined) return level
    }
    let y = Math.max(stockerHeight(x, z), porchHeight(x, z), bankHeight(x, z))
    const nearby = cells.get(key(tile(x), tile(z)))
    if (nearby)
      for (const o of nearby) {
        if (o.step) {
          if (o.hit(x, z, 0)) y = Math.max(y, o.top)
        } else if (o.low < previous + 2.1 && o.top > previous + 0.12 && o.hit(x, z, radius)) {
          if (o.bay && pushCar?.(o.bay)) continue
          return null
        }
      }
    if (Math.abs(y - previous) > 0.28) return null
    return y
  }

  function exit(car) {
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle)
    // Try the driver's door first, then the passenger side or a bumper.
    // Check the short path out too, so an exit can't cross a thin wall.
    for (const [side, forward] of [
      [1.95, 0],
      [-1.95, 0],
      [1.7, -1.4],
      [-1.7, -1.4],
      [0, 3],
      [0, -3],
    ]) {
      const dx = side * c + forward * s,
        dz = -side * s + forward * c
      let y = car.y ?? 0
      for (let i = 1; i <= 10 && y !== null; i++) {
        y = floor(car.x + (dx * i) / 10, car.z + (dz * i) / 10, y)
      }
      if (y !== null) return { x: car.x + dx, y, z: car.z + dz, angle: car.angle }
    }
    return null
  }

  function move(p, car, distance) {
    const x = p.x + Math.sin(p.angle) * distance,
      z = p.z + Math.cos(p.angle) * distance
    function attempt(u, v) {
      const y = floor(u, v, p.y, car)
      if (y === null) return false
      p.x = u
      p.y = y
      p.z = v
      return true
    }
    if (!attempt(x, z) && !attempt(x, p.z)) attempt(p.x, z)
  }

  function landing(x, z, car, name, view) {
    const code = name && namedPlaces.find(([, title]) => title === name)?.[0]
    const stop = name === fountain.name ? fountainView : walkingViews[code] || view
    if (stop) {
      // Start at the public approach for named stops, facing the landmark.
      const [a, , b, u, , v] = stop
      const t = Math.min(1, 22 / Math.hypot(a - u, b - v))
      x = u + (a - u) * t
      z = v + (b - v) * t
    }
    const garage = garageAt(x, z)
    if (garage) {
      x = garage.x
      z = garage.z
    }
    let fallback
    for (let r = 0; r <= 120; r++) {
      const n = Math.max(1, Math.ceil(r * Math.PI))
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n
        const u = x + Math.sin(a) * r,
          v = z + Math.cos(a) * r
        // The two ends of the north field pass are at grade, with
        // three steps up to the sheltered walk in the middle.
        const seed = northFieldEye(u, v) ? (fieldStair.rise * fieldStair.count) / 2 : 0
        const y = floor(u, v, garage?.y ?? seed, car)
        if (y === null) continue
        const angle = stop
          ? Math.atan2(stop[3] - u, stop[5] - v)
          : garage
            ? garage.angle + Math.PI
            : r
              ? a + Math.PI
              : Math.PI
        const point = { x: u, z: v, y, angle }
        if (!r && !name) return point
        // A building pin often falls inside a wall. Favor a nearby approach
        // with a few metres of space both for walking and for the camera.
        fallback ??= { point, r }
        if (r > fallback.r + 8) return fallback.point
        if (cameraDistance(point, angle, 4, 2.6) < 4) continue
        if (cameraDistance(point, angle + Math.PI, 3, 1.3) < 3) continue
        return point
      }
    }
    return fallback?.point ?? null
  }

  function cameraDistance(p, angle, distance, height) {
    // Narrow stairs and the folded shades leave no room behind Roary.
    if (
      caseStairEye(p.x, p.z, p.y) ||
      bridgeEye(p.x, p.z, p.y) ||
      techCanopy(p.x, p.z) ||
      gazeboEye(p.x, p.z) ||
      softballEye(p.x, p.z) ||
      greekHouseEye(p.x, p.z) ||
      jelkeEye(p.x, p.z) ||
      apartmentACamera(p.x, p.z) ||
      northFieldEye(p.x, p.z) ||
      towerStairCamera(p.x, p.z) ||
      westWingStairCamera(p.x, p.z)
    )
      return 0
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    for (let d = 0.25; d <= distance; d += 0.2) {
      const x = p.x - d * dx,
        z = p.z - d * dz
      const y = p.y + 1.3 + ((height - 1.3) * d) / distance
      const nearby = cells.get(key(tile(x), tile(z)))
      if (nearby?.some((o) => o.low < y + 0.24 && o.top > y - 0.24 && o.hit(x, z, 0.24))) return d - 0.25
    }
    return distance
  }
  return { floor, exit, move, landing, cameraDistance }
}
