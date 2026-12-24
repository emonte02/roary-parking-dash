import * as T from 'three'
import { combine, sedan } from './art.js'
import { pickups, stops } from './shuttle.js'
import { garageAt } from './garages.js'

// Contact along the extended cart, measured in its local right/forward axes.
// The cart is heavy: most of the response goes into the struck object.
export function contactDepth(p, other, cone = false) {
  const dx = other.x - p.x,
    dz = other.z - p.z
  const side = dx * Math.cos(p.angle) - dz * Math.sin(p.angle)
  const ahead = dx * Math.sin(p.angle) + dz * Math.cos(p.angle)
  const skew = Math.abs(Math.sin(other.angle - p.angle))
  const width = cone ? 1.43 : 2.02 + skew * 1.02
  const length = cone ? 3.26 : 5.02 - skew * 0.92
  if (Math.abs(side) >= width || Math.abs(ahead) >= length) return null
  return { side, direct: 1 - Math.abs(side) / width }
}

export function launch(s, pos, contact, cone = false) {
  const p = s.point
  const speed = Math.abs(s.speed)
  const sign = contact.side < 0 ? -1 : 1
  const side = sign * (cone ? 10 + speed * 0.38 : 5 + speed * 0.28)
  const forward = s.speed * (cone ? 0.67 : 0.49)
  const dx = Math.sin(p.angle),
    dz = Math.cos(p.angle)
  // Chain impacts still clear a path, without compounding a whole row of penalties.
  if (!(s.impactDelay > 0)) {
    s.speed *= cone ? 0.985 : 0.98 - contact.direct * 0.13
    s.impactDelay = cone ? 0.07 : 0.23
  }
  return {
    x: pos.x,
    z: pos.z,
    y: 0,
    angle: pos.angle,
    vx: forward * dx + side * dz,
    vz: forward * dz - side * dx,
    vy: cone ? 6 + speed * 0.19 : 2.5 + speed * 0.16,
    spin: sign * (cone ? 10 : 2 + speed * 0.09),
    tilt: sign * (cone ? 9 : Math.min(1.1, speed * 0.027)),
    age: 0,
    cone,
  }
}

export function advance(body, dt) {
  body.age += dt
  const drag = Math.exp(-(body.y > 0 ? 0.75 : 4.8) * dt)
  body.vx *= drag
  body.vz *= drag
  body.spin *= drag
  body.x += body.vx * dt
  body.z += body.vz * dt
  body.angle += body.spin * dt
  body.vy -= 24 * dt
  body.y += body.vy * dt
  if (body.y < 0) {
    body.y = 0
    body.vy = body.vy < -3 ? -body.vy * 0.29 : 0
  }
}

function pose(obj, body) {
  const roll = body.cone
    ? body.tilt * Math.min(body.age, 0.87)
    : body.tilt * Math.sin(body.age * 6) * Math.min(1, body.y * 2)
  obj.position.set(body.x, body.y + (body.cone ? Math.abs(Math.sin(roll)) * 0.42 : 0), body.z)
  obj.rotation.set(0, body.angle, roll, 'YXZ')
}

export function shuttleImpacts(scene, traffic, coneTemplate, map, collision) {
  const knocked = new Set()
  const parked = []
  const models = new Map()
  const cones = []
  // A single pooled draw for short streaks at the bumper, even in a pileup.
  const sparks = new T.InstancedMesh(
    new T.BoxGeometry(0.045, 0.045, 0.34),
    new T.MeshBasicMaterial({ color: 0xffcf53 }),
    14,
  )
  sparks.frustumCulled = false
  sparks.visible = false
  scene.add(sparks)
  const spark = new T.Object3D()
  let burst
  function scatter(s, dt) {
    if (s.impactDelay > 0.2 && !burst) {
      const { x, z, angle } = s.point
      const reach = Math.sign(s.speed) * 2.9
      burst = { x: x + Math.sin(angle) * reach, z: z + Math.cos(angle) * reach, t: 0 }
    }
    sparks.visible = !!burst
    if (!burst) return
    const t = (burst.t += dt)
    for (let i = 0; i < sparks.count; i++) {
      const a = i * 2.4,
        r = (6 + (i % 6)) * t
      spark.position.set(
        burst.x + Math.sin(a) * r,
        0.65 + (2 + (i % 7)) * t - 12 * t * t,
        burst.z + Math.cos(a) * r,
      )
      spark.rotation.set(0, a, 0)
      spark.scale.setScalar(Math.max(0, 1 - t / 0.31))
      spark.updateMatrix()
      sparks.setMatrixAt(i, spark.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
    if (t >= 0.31) burst = null
  }
  const paths = new Set(traffic.map((v) => v.path))
  const markers = [...pickups, ...stops]
  for (const path of paths) {
    for (let d = 69; d < path.length - 12; d += 117) {
      for (const shift of [0, 2.4]) {
        const pos = path.sample(d + shift, (Math.sin(d) > 0 ? 1 : -1) * (3.1 - shift * 0.3))
        if (
          garageAt(pos.x, pos.z) ||
          map.floor(pos.x, pos.z) !== 0 ||
          markers.some((p) => Math.hypot(pos.x - p.x, pos.z - p.z) < 13)
        )
          continue
        const obj = coneTemplate.clone()
        scene.add(obj)
        cones.push({ obj, pos })
      }
    }
  }
  function reset(active) {
    burst = null
    sparks.visible = false
    knocked.clear()
    for (const { obj } of parked) scene.remove(obj)
    parked.length = 0
    for (const v of traffic) {
      v.body = null
      v.obj.rotation.z = 0
    }
    for (const c of cones) {
      c.body = null
      c.obj.visible = false
      c.obj.position.set(c.pos.x, 0, c.pos.z)
      c.obj.rotation.set(0, c.pos.angle, 0)
    }
    scene.userData.displacedCars = active ? knocked : null
  }
  function parkedHit(s, bay) {
    if (knocked.has(bay)) return true
    if (Math.abs(s.speed) < 0.01) return false
    const seed = Math.floor(bay.x * 7 + bay.z * 17)
    const color = scene.userData.parkedPaint?.get(bay)
    if (color === undefined) return false
    if (!models.has(color)) {
      const model = sedan(new T.Group(), color)
      combine(model)
      models.set(color, model)
    }
    const obj = models.get(color).clone()
    scene.add(obj)
    knocked.add(bay)
    const pos = { x: bay.x, z: bay.z, angle: bay.angle + (seed % 2) * Math.PI }
    const body = launch(s, pos, contactDepth(s.point, pos) ?? { side: 1, direct: 0.5 })
    parked.push({ obj, body, bay })
    pose(obj, body)
    collision('Parked car!')
    return true
  }
  function tumble(body, obj, dt) {
    const { x, z } = body
    advance(body, dt)
    // The flying body can clear other cars, but it bounces off fixed scenery.
    if (body.age < 1.6 && map.floor(body.x, body.z, 0, undefined, ignoreParked) === null) {
      body.x = x
      body.z = z
      body.vx *= -0.32
      body.vz *= -0.32
      body.spin *= -0.55
    }
    pose(obj, body)
  }
  function ignoreParked() {
    return true
  }
  function step(s, dt) {
    scatter(s, dt)
    for (let i = parked.length - 1; i >= 0; i--) {
      const { obj, body, bay } = parked[i]
      tumble(body, obj, dt)
      if (body.age > 2 && Math.hypot(body.x - s.point.x, body.z - s.point.z) > 85) {
        knocked.delete(bay)
        scene.remove(obj)
        parked.splice(i, 1)
      }
    }
    for (const c of cones) {
      const { obj, pos } = c
      if (c.body) {
        tumble(c.body, obj, dt)
        if (Math.hypot(pos.x - s.point.x, pos.z - s.point.z) > 95) {
          c.body = null
          obj.position.set(pos.x, 0, pos.z)
          obj.rotation.set(0, pos.angle, 0)
        }
        continue
      }
      const d = Math.hypot(pos.x - s.point.x, pos.z - s.point.z)
      obj.visible = d < 125
      if (d > 4 || s.point.y > 1 || Math.abs(s.speed) < 1) continue
      const hit = contactDepth(s.point, pos, true)
      if (hit) c.body = launch(s, pos, hit, true)
    }
  }
  // The vehicle leaves its scripted lane until both locations are out of sight.
  function displaced(v, s, pos, dt) {
    const b = v.body
    if (!b) return false
    tumble(b, v.obj, dt)
    if (
      Math.hypot(b.x - s.point.x, b.z - s.point.z) > 85 &&
      Math.hypot(pos.x - s.point.x, pos.z - s.point.z) > 85
    ) {
      v.body = null
      v.obj.rotation.z = 0
      return false
    }
    return true
  }
  return { reset, step, parkedHit, displaced }
}
