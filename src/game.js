import { hitsShopFence } from './shop-yard.js'
import { shuttleImpacts, launch, contactDepth } from './shuttle-impact.js'
import { shift, driveCart, dispatch, rotation } from './shuttle.js'
import { shuttleArt } from './shuttle-art.js'
import { bridgeAim, techDriveHeight } from './sites/PG6-PG6/bridge-plan.js'
import { gateDriveHeight } from './sites/GATE-GATE/plan.js'
import { parkingPose } from './vehicle.js'
import { courtDriveHeight } from './west-court-site.js'
import { bridgeDriveHeight } from './sites/074-74/plan.js'
import { storageDriveZoom } from './sites/007A-7A/plan.js'
import { sipaDriveZoom } from './sites/036-SIPA1/plan.js'
import { showBayBanner } from './parking-art.js'
import { daylight } from './render-bounds.js'
import { sky, contact } from './landscape.js'
import { areas, corridors, traffic, coastAngle, streetAt, extent, scale } from './streets.js'
import {
  activeRamp,
  garageAt,
  openGarageBay,
  floorAt,
  fitsGarage,
  garageHeading,
  rampHeight,
} from './garages.js'
import { mapLayer, campusGuide, garageMap, parkedPin } from './map.js'
import { landingAt, revealLift } from './teleport.js'
import { flightFloor, flightCamera, flightHaze, campusView, takeoff, fly, flyTo } from './flight.js'
import { createFlyer } from './flyer.js'
import * as T from 'three'
import { campus } from './campus.js'
import { bridge, caseX, caseZ, caseStairAim } from './sites/008-CASE/plan.js'
import { garages, nearby, driveRoute, walkRoute, clamp, obstacles, route, lotSpaces } from './route.js'
import { rivian } from './rivian.js'
import { hideout, warmth, bearing, pingTime, pingCooldown, foundRadius, huntTime } from './hunt.js'
import { group, box, cyl, white, convertible, roary, sedan, label, combine } from './art.js'

const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos
const delta = (a, b) => Math.atan2(sin(b - a), cos(b - a))
function place(mesh, p) {
  const g = garageAt(p.x, p.z)
  const r = activeRamp(g, p)
  const pitch = r ? -Math.atan(((rampHeight(r, p.x + 1.5) - rampHeight(r, p.x - 1.5)) * sin(p.angle)) / 3) : 0
  mesh.position.set(p.x, (p.y ?? 0) + (g ? 0.055 : 0), p.z)
  mesh.rotation.set(pitch, p.angle, mesh.rotation.z, 'YXZ')
}
function token() {
  const p = new T.Group()
  cyl(p, 0xff9700, 0, 1.27, 0, 0.682, 0.24).rotation.x = PI / 2
  cyl(p, 0xffe02f, 0, 1.27, 0, 0.561, 0.274).rotation.x = PI / 2
  label(p, 'F', 0, 1.27, 0.15, 0.86, 0.97, 0, null, '#b96b00', 'Georgia')
  label(p, 'F', 0, 1.27, -0.15, 0.86, 0.97, PI, null, '#b96b00', 'Georgia')
  combine(p)
  return p
}
function cones(offsets = [-0.61, 0.61]) {
  const p = new T.Group()
  for (const s of offsets) {
    box(p, 0xde4e11, s, 0.093, 0, 0.91, 0.18, 0.91)
    for (let k = 0; k < 5; k++)
      cyl(p, k % 2 ? white : 0xff5005, s, k * 0.27 + 0.26, 0, 0.45 - k * 0.089, 0.28)
  }
  combine(p)
  return p
}
function bay(p) {
  const g = group(p)
  box(g, 0x1be386, 0, 0.09, 0, 5.95, 0.06, 3.49)
  for (const s of [-1, 1]) box(g, white, 0, 0.149, s * 1.63, 6, 0.04, 0.14)
  const paint = label(g, 'P', 0, 0.16, 0, 2.65, 2.6, 0, null)
  paint.rotation.set(-PI / 2, 0, 0, 'YXZ')
  const banner = group(g)
  label(banner, 'P', 0, 3.2, 0, 2.35, 2.35, 0, '#008755')
  return { g, banner, paint }
}
export function lighting(scene, renderer) {
  scene.background = sky
  scene.fog = new T.FogExp2(0xc9e6f0, 0.0037)
  const hemi = new T.HemisphereLight(0xf4faff, 0xbaaf9d, 1.66)
  const sun = new T.DirectionalLight(0xfff1d8, 2.31)
  scene.add(hemi, sun, sun.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 2, far: 180 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.065
  sun.shadow.bias = -0.00038
  return sun
}
export function createGame({ $, finish, beep, prefs, engine, audio }) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.18, 420)
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  $('world').append(renderer.domElement)
  const sun = lighting(scene, renderer),
    { roofs, cutaway, createWalkingMap } = campus(scene, renderer)
  const convertibleCar = convertible()
  let car = convertibleCar,
    shuttle
  const runner = group(scene)
  scene.add(car)
  const shadow = contact(scene, 0, 0, 4.3, 6.9, 0.126)
  const footShadow = contact(scene, 0, 0, 1.55, 1.2)
  const layer = mapLayer()
  const kat = rivian()
  kat.visible = false
  scene.add(kat)
  // A tall light marks the direction of Kat's car after a key fob ping.
  const beacon = new T.Mesh(
    new T.CylinderGeometry(1, 1, 1, 10, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffe36a,
      transparent: true,
      opacity: 0.6,
      fog: false,
      depthWrite: false,
      depthTest: false,
    }),
  )
  beacon.renderOrder = 5
  beacon.visible = false
  scene.add(beacon)
  for (const model of [car, kat])
    model.traverse((m) => {
      if (m.material?.isMeshPhongMaterial) {
        m.material.envMap = sky
        m.material.reflectivity = 0.16
        m.material.combine = T.MixOperation
      }
    })
  roary(runner, false)
  const spot = bay(scene),
    parked = group(scene)
  const student = group(scene)
  const goal = label(student, 'CLASS', 0, 3.9, 0, 5.1, 1.74, PI, '#007443')
  const pools = { coin: token(), cone: cones(), car: sedan(new T.Group(), 0xe64129) }
  combine(pools.car)
  const crossTraffic = traffic.flatMap((street, j) => {
    const path = route(street, true)
    return Array.from({ length: Math.ceil(path.length / 145) }, (_, i) => {
      const obj = sedan(scene, [0x2778bf, 0xe9dacf, 0x931b23, 0x2d4058][(i + j) % 4])
      combine(obj)
      return { obj, path, start: 37 + i * 143, side: i % 2 ? 1 : -1 }
    })
  })
  // The short lane fragments along East Campus Circle never qualify for Free Drive traffic.
  function circleTraffic() {
    return corridors
      .filter(([name, oneWay]) => name === 'East Campus Circle' && !oneWay)
      .flatMap(([, , points]) => {
        const path = route(points, true)
        const count = Math.ceil(path.length / 92)
        return Array.from({ length: count }, (_, i) => {
          const obj = sedan(scene, [0x3582ac, 0xffcb50, 0xc83440, 0xd9ecf3][i % 4])
          combine(obj)
          return { obj, path, start: ((i + 0.3) * path.length) / count, side: i % 2 ? 1 : -1, dashOnly: true }
        })
      })
  }
  const marks = Array.from({ length: 14 }, () => {
    const p = group(scene)
    for (let s of [-1, 1]) box(p, 0x67efff, s * 0.52, 0.146, 0, 1.34, 0.04, 0.29).rotation.y = s * 0.57
    combine(p)
    return p
  })
  const lotCars = garages.map((g) => sedan(parked, 0x98bad1, g.bayX, g.bayZ, g.lateral ? 0 : PI / 2))
  lotCars.forEach((car, i) => (car.position.y = garages[i].y + 0.05))
  const map = $('map').getContext('2d')
  // Keep the destination rotation through retries in this session.
  const rideRequests = rotation()
  let state,
    walkMap,
    floor,
    haze,
    flyer,
    active = false,
    hidden,
    then,
    raf,
    drag,
    pedal,
    gas,
    keys = new Set(),
    objects = []
  function resize() {
    const w = $('drive').clientWidth,
      h = $('drive').clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(2100000 / (w * h))))
    renderer.setSize(w, h)
    cam.aspect = w / h
    if (state?.previousView) state.point = campusView(cam.aspect)
    cam.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  function toast(msg, time = 1.2) {
    $('toast').textContent = msg
    state.toast = time
  }
  function hint(msg, time = 3) {
    $('hint').textContent = msg
    state.hint = time
  }
  function start(mode) {
    pause()
    cam.clearViewOffset()
    cam.near = 0.18
    cam.far = 420
    $('distance').style.color = ''
    $('hud').hidden = false
    resize()
    const flying = mode === 'flight'
    const hunt = mode === 'kat'
    const dash = mode === 'shuttle'
    car.visible = false
    if (dash) {
      walkMap ??= createWalkingMap()
      if (!shuttle) {
        shuttle = shuttleArt(scene)
        crossTraffic.push(...circleTraffic())
        shuttle.impacts = shuttleImpacts(scene, crossTraffic, cones([0]), walkMap, collision)
      }
    }
    if (shuttle) {
      shuttle.markers.visible = dash
      shuttle.impacts.reset(dash)
    }
    car = dash ? shuttle.cart : convertibleCar
    $('request').hidden = true
    $('hud').classList.toggle('shuttle', dash)
    const day = 1
    const index = mode === 'class' ? 2 : 0
    const garage = garages[index],
      path = driveRoute(garage, mode, day)
    state = {
      mode,
      day,
      index,
      garage,
      path,
      d: 0,
      t: 0,
      side: 2.5,
      aim: 2.5,
      score: 0,
      hit: 0,
      phase: flying ? 'flight' : 'drive',
      speed: 0,
      point: path.sample(0, 2.5),
      time: hunt ? huntTime : 50,
      view: +prefs.chase,
      yaw: path.sample(0).angle,
      passed: 0,
      coins: 0,
      stun: 0,
      boost: 0,
      parking: 0,
      near: false,
      dash,
      free: dash || mode === 'free' || flying || hunt,
      hunt,
    }
    const s = state
    s.destination = garage
    s.offer = null
    s.alternate = index > 0 && index < 3 && !s.free ? garages[index - 1] : null
    for (const o of objects) scene.remove(o.mesh)
    objects = s.free ? [] : obstacles(path.length, day, path.entry)
    for (const o of objects) {
      o.mesh = pools[o.kind].clone()
      o.center = o.d
      scene.add(o.mesh)
      place(o.mesh, path.sample(o.d, o.side))
    }
    if (flyer) flyer.root.visible = false
    if (haze) haze.visible = flying
    car.visible = !flying
    car.driver.visible = true
    runner.visible = false
    footShadow.visible = false
    student.visible = false
    lotCars.forEach((obj, i) => (obj.visible = i !== index && !s.free && garages[i] !== s.alternate))
    spot.g.scale.setScalar(1)
    spot.g.rotation.y = garage.lateral ? PI / 2 : 0
    spot.g.visible = !s.free
    spot.g.position.set(garage.bayX, garage.y, garage.bayZ)
    $('hud').classList.toggle('free', s.free && !hunt && !dash)
    setControls()
    $('park').hidden = true
    $('park').textContent = 'Park'
    $('flash').style.opacity = 0
    shadow.visible = !flying
    if (flying) {
      s.point = takeoff()
      s.yaw = s.point.angle
      s.view = s.bank = s.glide = 0
      s.overhead = false
      for (const m of marks) m.visible = false
      for (const { obj } of crossTraffic) obj.visible = false
      showGarages(s.point)
      cutaway(s.point, s.point)
      walkMap ??= createWalkingMap()
      floor ??= flightFloor(scene, renderer, walkMap)
      haze ??= flightHaze(scene)
      flyer ??= createFlyer(scene)
      $('score').textContent = 'Altitude'
    } else if (dash) {
      Object.assign(s, shift(Math.random, rideRequests))
      s.pushCar = (bay) => shuttle.impacts.parkedHit(s, bay)
    } else if (s.free) {
      s.point = { ...areas.find((a) => a.code === 'GATE') }
      s.yaw = s.point.angle
      s.reveal = 2.7
    }
    // Kat's car blocks its space during the search only.
    if (hidden) hidden.open = true
    hidden = hunt ? hideout(lotSpaces, s.point) : null
    kat.visible = beacon.visible = kat.lamps.visible = false
    $('fob').hidden = $('meter').hidden = !hunt
    if (hunt) {
      hidden.open = false
      s.kat = { x: hidden.x, y: 0, z: hidden.z, angle: hidden.angle }
      s.ping = s.recharge = 0
      s.bell = 1
      place(kat, s.kat)
      kat.visible = true
      $('fob').disabled = false
      $('fobLabel').textContent = 'Fob'
    }
    scene.traverse((o) => {
      if (o.isMesh && !o.material.map && !o.userData.ground && !o.userData.distant) {
        o.castShadow = o.scale.y > 0.19 || o.isInstancedMesh
        o.receiveShadow = true
      }
    })
    toast('', 0)
    if (flying) {
      hint(
        matchMedia('(pointer: coarse)').matches
          ? 'Drag to fly and turn · Hold Up or Down to change height'
          : 'W/S fly · A/D turn · Space up · Shift down · C camera',
        6,
      )
    } else
      hint(
        hunt
          ? matchMedia('(pointer: coarse)').matches
            ? 'Tap Fob to make her car honk · Follow the bells'
            : 'Press F to make her car honk · Follow the bells'
          : s.free
            ? 'Drag to turn · Hold Gas to accelerate'
            : 'Slide to dodge · Hold Gas to accelerate',
        hunt ? 6 : 3.6,
      )
    if (dash)
      hint(
        matchMedia('(pointer: coarse)').matches
          ? 'Hold Gas · Drag to steer · Choose a colored ring'
          : 'WASD or arrows · Choose a colored ring',
        5,
      )
    step(0)
    render(0)
    resume()
  }
  function clearControls() {
    drag = null
    pedal = gas = null
    keys.clear()
    showPedals(false, false)
    $('walk').classList.remove('pressed')
    $('run').classList.remove('pressed')
    $('climb').classList.remove('pressed')
    $('descend').classList.remove('pressed')
  }
  // Use the same unlocked Web Audio context as the engine and pickup chime.
  // A late download must never play over a different ride or the pause menu.
  let requestVoice
  function stopVoice() {
    if (requestVoice?.onended) requestVoice.stop()
    requestVoice = null
  }
  async function speakRequest(s) {
    if (!prefs.sound || !audio) return
    stopVoice()
    const source = audio.createBufferSource()
    requestVoice = source
    try {
      const response = await fetch(import.meta.env.BASE_URL + 'voices/' + s.request.file)
      if (!response.ok) throw new Error('Missing student recording')
      source.buffer = await audio.decodeAudioData(await response.arrayBuffer())
      if (requestVoice !== source || !prefs.sound || s.requestTime <= 0) return
      source.connect(audio.destination)
      source.onended = () => {
        if (requestVoice === source) requestVoice = null
      }
      source.start(audio.currentTime + 0.13)
    } catch (error) {
      console.warn('Student audio unavailable', error)
    } finally {
      if (requestVoice === source && !source.onended) requestVoice = null
    }
  }
  function pause() {
    stopVoice()
    engine(0, false)
    active = false
    cancelAnimationFrame(raf)
    clearControls()
  }
  function resume() {
    if (active) return
    active = true
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function camera() {
    if (state.phase === 'flight') {
      state.previousView = null
      state.overhead = !state.overhead
      toast(state.overhead ? 'Overhead view' : 'Follow Roary', 0.85)
      return
    }
    state.reveal = 0
    toast(prefs.chase ? 'Chase camera' : 'Elevated camera', 0.85)
  }
  function overview() {
    const s = state
    if (!active || s.phase !== 'flight') return
    clearControls()
    if (s.previousView) {
      Object.assign(s, s.previousView)
      s.previousView = null
    } else {
      s.previousView = { point: s.point, overhead: s.overhead }
      s.point = campusView(cam.aspect)
      s.overhead = true
    }
    s.view = +s.overhead
    s.yaw = s.point.angle
    s.clear = null
    hint('', 0)
    toast('', 0)
  }
  function setControls() {
    const onFoot = state.phase === 'walk'
    const flying = state.phase === 'flight'
    $('hud').classList.toggle('flying', flying)
    $('hud').classList.toggle('walking', onFoot)
    $('pedals').hidden = onFoot || flying
    $('flightControls').hidden = $('overview').hidden = !flying
    $('footControls').hidden = !onFoot
    $('explore').hidden = state.mode !== 'free'
    const label = onFoot ? 'Return to the car' : 'Get out of the car'
    $('explore').setAttribute('aria-label', label)
    $('explore').title = label + ' (E)'
  }
  function explore(keyboard = false) {
    const s = state
    if (!active || !s.free || !['drive', 'walk'].includes(s.phase)) return
    const onFoot = s.phase === 'drive'
    walkMap ??= createWalkingMap()
    if (onFoot) {
      const point = walkMap.exit(s.point)
      if (!point) return toast('No room here · Try another spot')
      s.carPoint = s.point
      s.point = point
      s.phase = 'walk'
      s.stride = 0
      s.cameraDistance = null
      s.surface = s.vacancy = null
      spot.g.visible = false
      $('park').hidden = true
      toast(keyboard ? 'On foot! Press E to return' : 'On foot! Tap Drive to return', 2.5)
      hint(keyboard ? 'W/S to walk · A/D to turn · Shift to run' : 'Drag to turn · Hold Walk or Run', 4)
    } else {
      s.point = s.carPoint
      s.carPoint = null
      s.phase = 'drive'
      s.hold = true
      toast('Back in the car')
      hint(keyboard ? 'Hold W to drive' : 'Hold Gas to drive', 2.5)
    }
    clearControls()
    setControls()
    car.visible = true
    car.driver.visible = !onFoot
    car.rotation.z = car.driver.rotation.y = 0
    runner.visible = onFoot
    s.yaw = s.point.angle
    s.speed = s.reveal = s.hit = s.stun = s.rush = 0
    s.braking = s.accelerating = s.near = false
    step(0)
    render(0)
  }
  function collision(msg) {
    const s = state
    if (s.hit > 0) return
    if (!s.dash) {
      s.stun = 0.63
      s.speed = 0
    }
    s.hit = s.dash ? 0.48 : 1.35
    const penalty = Math.min(50, s.score)
    s.score -= penalty
    if (s.dash) {
      s.chain = 0
      s.clean = false
    }
    if (!s.free || s.hunt) s.time -= 1.5
    beep(105, 0.21)
    navigator.vibrate?.(38)
    if (!s.dash) toast(msg, 1)
    else if (penalty && s.toast <= 0) toast('−' + penalty + ' pts', 0.5)
  }
  // The key fob makes Kat's car honk and flash, then it recharges.
  function fob() {
    const s = state
    if (!active || !s.hunt || s.recharge > 0 || s.phase !== 'drive') return
    s.ping = pingTime
    s.recharge = pingTime + pingCooldown
    const { distance, right } = bearing(s.point, s.yaw, s.kat)
    const level = clamp(0.24 - distance / 6000, 0.07, 0.24)
    for (const delay of [0, 0.34])
      for (const tone of [392, 494]) beep(tone, 0.3, delay, clamp(right * 1.2, -1, 1), level)
    navigator.vibrate?.(20)
    toast(distance < 150 ? 'She is very near!' : 'Honk! Look for the light', 1.6)
  }
  function huntStep(dt) {
    const s = state
    s.ping = Math.max(0, s.ping - dt)
    s.recharge = Math.max(0, s.recharge - dt)
    const distance = Math.hypot(s.kat.x - s.point.x, s.kat.z - s.point.z)
    const heat = warmth(distance)
    s.heat = heat
    s.bell -= dt
    if (s.bell <= 0 && !(s.reveal > 0)) {
      s.bell = heat.interval
      const level = 0.02 + 0.09 * heat.level ** 2
      beep(2637, 0.07, 0, 0, level)
      beep(3136, 0.09, 0.07, 0, level)
    }
    if (distance < foundRadius) end(true)
    return distance < foundRadius
  }
  function action() {
    if (!active) return
    const s = state
    if (s.phase === 'run') {
      s.boost = 0.74
      beep(820, 0.09)
      return
    }
    if (s.offer) {
      s.garage = s.offer
      s.index = garages.indexOf(s.garage)
      s.path = driveRoute(s.garage, s.mode, s.day)
      s.alternate = null
      s.offer = null
      spot.g.position.set(s.garage.bayX, s.garage.y, s.garage.bayZ)
      spot.g.rotation.y = s.garage.lateral ? PI / 2 : 0
      for (const o of objects) {
        if (o.d > Math.min(s.path.length - 58, s.path.entry - 30)) {
          o.hit = true
          o.mesh.visible = false
        }
      }
      $('park').hidden = true
      $('park').textContent = 'Park'
      toast(s.garage.name + ' · Longer sprint to ' + s.destination.dest, 1.7)
      return
    }
    if (!s.near || s.phase !== 'drive') return
    s.phase = 'parking'
    $('explore').hidden = true
    s.from = s.point
    s.parkingAngle = s.surface?.angle ?? s.vacancy?.angle ?? (s.garage.lateral ? 0 : PI / 2)
    s.parking = 0
    $('park').hidden = true
    $('pedals').hidden = true
    hint('', 0)
    beep(745, 0.24)
    beep(987, 0.22, 0.1)
  }
  function end(won) {
    const s = state
    if (won) {
      s.score += 300 + Math.ceil(s.time * 20)
      const walking = s.phase === 'run'
      const { x, y = 0, z } = s.point
      place(walking ? runner : car, s.point)
      student.visible = false
      spot.g.visible = false
      for (const m of marks) m.visible = false
      $('hud').hidden = true
      const height = walking ? 1.4 : 1.15
      if (s.hunt) {
        // Show the front and the decorated side of Kat's car.
        kat.lamps.visible = true
        beacon.visible = false
        const a = s.kat.angle
        cam.position.set(s.kat.x + sin(a) * 6.2 + cos(a) * 6.2, 4.6, s.kat.z + cos(a) * 6.2 - sin(a) * 6.2)
        cam.fov = cam.aspect < 0.8 ? 70 : 42
        cam.updateProjectionMatrix()
        sun.target.position.set(s.kat.x, 0, s.kat.z)
        sun.position.copy(sun.target.position).add(daylight)
        sun.target.updateMatrixWorld()
        for (const { obj } of crossTraffic) obj.visible = false
        cutaway(cam.position, s.kat, s.t)
      } else if (walking) {
        runner.rotation.y = PI
        cam.position.set(x + 0.58, 1.66, z - 4.7)
      } else {
        // Keep the car aligned with the painted bay in the victory shot.
        cam.position.set(x + 9.65, y + 4.15, z - 3.05)
      }
      if (s.hunt) cam.lookAt(s.kat.x, 0.95, s.kat.z)
      else cam.lookAt(x, y + height, z)
      cam.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        innerHeight > 560 ? innerHeight * 0.247 : 0,
        innerWidth,
        innerHeight,
      )
      renderer.render(scene, cam)
    }
    const detail = s.hunt
      ? won
        ? 'You found the reindeer Rivian with ' + s.time.toFixed(1) + 's left.'
        : 'Kat’s car stayed hidden. Use the key fob and follow the bells.'
      : won
        ? s.garage.name + ' · ' + s.coins + ' tokens · ' + s.time.toFixed(1) + 's left'
        : s.phase === 'run'
          ? 'Almost at ' + s.destination.dest + '! Tap Sprint to cover the last stretch.'
          : 'Dodge the cones and cars to save time. Tap Park at the green space.'
    finish(won, s.score, detail)
  }
  function parkStep(dt) {
    const s = state
    s.parking += dt * 1.38
    const aisle = s.surface
      ? null
      : {
          x: s.vacancy?.aimX ?? s.garage.x,
          z: s.vacancy?.aimZ ?? s.garage.z,
        }
    s.point = parkingPose(s.from, spot.g.position, s.parkingAngle, s.parking, aisle)
    if (s.parking < 1) return
    s.score += 200
    if (s.free) {
      s.phase = 'drive'
      s.d = 0
      s.point = !s.vacancy?.target
        ? s.from
        : { x: s.garage.x, y: s.garage.y, z: s.garage.z, angle: s.garage.angle + PI }
      s.speed = 0
      s.cooldown = 3
      s.near = false
      toast(s.surface ? 'Surface parking · +200' : 'Parked! +200')
      $('pedals').hidden = false
      $('explore').hidden = false
      return
    }
    s.phase = 'run'
    s.d = 0
    s.speed = 0
    s.path = walkRoute(s.garage, s.destination)
    student.position.set(s.destination.finish[0], 0, s.destination.finish[1])
    student.visible = true
    runner.visible = true
    s.point = s.path.sample(0)
    s.yaw = s.point.angle
    place(car, { x: spot.g.position.x, y: spot.g.position.y, z: spot.g.position.z, angle: s.parkingAngle })
    $('park').hidden = false
    $('park').textContent = 'Sprint'
    hint('', 0)
    toast('Tap Sprint to run to ' + s.destination.dest, 2.2)
  }
  function freeStep(dt, steer, braking, accelerating) {
    const s = state,
      p = s.point
    if (s.reveal > 0) {
      s.reveal = Math.max(0, s.reveal - dt)
      if (drag || steer || braking || accelerating) s.reveal = 0
      else return
    }
    if (drag || steer || braking || accelerating) s.arrival = s.hold = false
    const approach = garageAt(p.x, p.z, 9)
    const target = braking
      ? -6
      : s.hold || (s.arrival && s.t < 1.2)
        ? 0
        : approach
          ? accelerating
            ? 15
            : 7
          : accelerating
            ? 24
            : 12
    s.speed = T.MathUtils.damp(s.speed, target, 2.4, dt)
    let angle = p.angle
    if (!drag && !steer && !braking && s.speed > 1)
      angle = approach ? garageHeading(approach, p, dt) : coastAngle(p, dt)
    else angle -= steer * dt * 2.1 * (s.speed < 0 ? -1 : 1)
    const x = p.x + sin(angle) * s.speed * dt,
      z = p.z + cos(angle) * s.speed * dt
    const move = (x, z) => {
      const y = floorAt(x, z, p.y ?? 0)
      if (
        y === null ||
        hitsShopFence(x, z, angle) ||
        !fitsGarage(x, z, angle, y) ||
        nearby(x, z, false, 2.25)
      )
        return false
      Object.assign(p, { x, y, z, angle })
      return true
    }
    if (!move(x, z) && !move(x, p.z) && !move(p.x, z)) {
      s.speed = 0
      move(p.x, p.z)
    }
    if (target && s.t > 1 && Math.abs(s.speed) < 0.01 && !steer)
      hint('Drag to turn or hold Brake to reverse', 1.5)
    s.index = garages.reduce(
      (best, g, i) =>
        Math.hypot(g.x - p.x, g.z - p.z) < Math.hypot(garages[best].x - p.x, garages[best].z - p.z)
          ? i
          : best,
      0,
    )
    const inside = garageAt(p.x, p.z)
    if (inside) s.index = garages.indexOf(inside)
    s.garage = garages[s.index]
    s.cooldown = Math.max(0, (s.cooldown || 0) - dt)
    s.surface = !garageAt(p.x, p.z, 3) ? nearby(p.x, p.z, true, 12) : null
    s.vacancy = openGarageBay(inside, p)
    const space = s.surface || s.vacancy
    if (space) {
      // Keep the glowing target inside the surveyed pair of stripes.
      if (s.surface?.width) spot.g.scale.set(5.25 / 5.95, 1, (space.width - 0.12) / 3.49)
      else spot.g.scale.setScalar(1)
      spot.g.rotation.y = space.angle - PI / 2
      spot.g.position.set(space.x, s.surface ? 0 : inside.y, space.z)
    }
    spot.g.visible = !!space && !s.cooldown && !s.hunt
    s.near =
      spot.g.visible &&
      (s.surface
        ? Math.hypot(space.x - p.x, space.z - p.z) < 8
        : Math.hypot(space.aimX - p.x, space.aimZ - p.z) < 4.5)
  }
  function stride(swing) {
    runner.legs.forEach((leg, i) => {
      leg.rotation.x = i ? swing : -swing
      runner.arms[i].rotation.x = -leg.rotation.x * 0.86
    })
  }
  function walkStep(dt, steer) {
    const s = state,
      p = s.point
    const run = pedal !== null || keys.has('ShiftLeft') || keys.has('ShiftRight')
    const forward = gas !== null || pedal !== null || keys.has('ArrowUp') || keys.has('KeyW')
    const back = keys.has('ArrowDown') || keys.has('KeyS')
    const input = back ? -1 : forward ? 1 : drag?.forward || 0
    p.angle -= steer * 2.45 * dt
    const x = p.x,
      z = p.z
    if (input && dt) walkMap.move(p, s.carPoint, dt * input * (run ? 9 : 3.6))
    const distance = Math.hypot(p.x - x, p.z - z)
    s.stride += distance * Math.sign(input) * (run ? 2.1 : 3.3)
    s.speed = dt ? distance / dt : 0
    stride(sin(s.stride) * Math.min(0.86, s.speed * 0.16))
    $('walk').classList.toggle('pressed', !!input && !run)
    $('run').classList.toggle('pressed', !!input && run)
  }
  function flightStep(dt, steer) {
    const s = state
    const ahead = keys.has('ArrowUp') || keys.has('KeyW')
    const back = keys.has('ArrowDown') || keys.has('KeyS')
    const forward = ahead || back ? Number(ahead) - Number(back) : drag?.forward || 0
    const up = gas !== null || keys.has('Space') || keys.has('KeyE')
    const down = pedal !== null || keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyQ')
    const climb = Number(up) - Number(down)
    if (forward || steer || climb) s.previousView = null
    fly(s.point, dt, forward, steer, climb, floor, walkMap)
    const blocked = climb > 0 && s.point.grounded
    if (blocked && !s.blocked) toast('Move into the open to climb', 1.6)
    s.blocked = blocked
    s.bank = T.MathUtils.damp(s.bank, steer, 5, dt)
    s.glide = T.MathUtils.damp(s.glide, Math.abs(forward), 4, dt)
    $('climb').classList.toggle('pressed', up)
    $('descend').classList.toggle('pressed', down)
  }
  function guidedStep(dt, steer, braking, accelerating) {
    const s = state,
      left = s.path.length - s.d
    if (steer) s.aim = clamp(s.aim + steer * dt * 11, -5.8, 5.8)
    if (left < 49) s.aim = clamp(s.aim, -2.45, 2.45)
    s.side = T.MathUtils.damp(s.side, s.aim, 13, dt)
    const cruise = left < 55 ? 11 : (accelerating ? 29 : 20) + Math.min(4, s.day - 1) * 0.42
    s.speed = T.MathUtils.damp(s.speed, s.stun > 0 ? 0 : braking ? 0 : cruise, braking ? 7 : 2.9, dt)
    s.d = Math.min(s.path.length, s.d + dt * s.speed)
    s.point = s.path.sample(s.d, s.side)
    if (s.d < s.path.entry - 10) s.point.angle -= clamp((s.aim - s.side) * 0.22, -0.28, 0.28)
    for (const o of objects) {
      if (o.hit) continue
      if (o.kind === 'coin') o.mesh.rotation.y = s.t * 3 + o.d * 0.03
      if (o.kind === 'car') {
        o.d = o.center + clamp(8 - (o.center + 8 - s.d) * 0.19, -8, 8)
        place(o.mesh, s.path.sample(o.d, o.side))
        if (o.d > s.path.length - 45) {
          o.hit = true
          o.mesh.visible = false
          continue
        }
      }
      const forward = o.d - s.d
      if (forward < -4) {
        o.hit = true
        if (o.kind !== 'coin') {
          s.score += 50
          if (o.kind === 'car') {
            toast('Clean pass +50')
            s.passed++
          }
        }
      } else if (
        Math.abs(forward) < (o.kind === 'car' ? 3.9 : 2.1) &&
        Math.abs(o.side - s.side) < (o.kind === 'coin' ? 1.72 : 2)
      ) {
        o.hit = true
        o.mesh.visible = false
        if (o.kind === 'coin') {
          s.score += 25
          s.coins++
          beep(790 + (s.coins % 3) * 120)
        } else collision(o.kind === 'car' ? 'Fender bender! −1.5s' : 'Cone hit! −1.5s')
      }
    }
    s.near = s.path.length - s.d < 5
    if (s.alternate) {
      const gap = s.alternate.turn - s.point.x
      const choice = s.point.z > 160 * scale && gap < 84 && gap > 23 ? s.alternate : null
      if (choice !== s.offer) {
        s.offer = choice
        $('park').textContent = choice ? 'Enter ' + choice.name : 'Park'
        if (choice) hint('Open space · Longer run to ' + s.destination.dest, 2.6)
      }
    }
  }
  function step(dt) {
    const s = state
    s.t += dt
    s.hit -= dt
    s.stun -= dt
    s.boost -= dt
    if (s.toast > 0 && (s.toast -= dt) <= 0) $('toast').textContent = ''
    if (s.hint > 0 && (s.hint -= dt) <= 0) $('hint').textContent = ''
    if ((!s.free || (s.hunt && !(s.reveal > 0))) && s.phase !== 'parking') {
      s.time -= dt
      if (s.time <= 0) {
        end(false)
        return
      }
    }
    const steer =
      s.free && drag
        ? drag.turn
        : Number(keys.has('ArrowRight') || keys.has('KeyD')) -
          Number(keys.has('ArrowLeft') || keys.has('KeyA'))
    if (s.phase === 'flight') flightStep(dt, steer)
    else if (s.phase === 'walk') walkStep(dt, steer)
    else if (s.phase === 'drive') {
      const braking = pedal !== null || keys.has('ArrowDown') || keys.has('KeyS')
      const accelerating = !braking && (gas !== null || keys.has('ArrowUp') || keys.has('KeyW'))
      if (s.dash) {
        driveCart(s, dt, steer, braking, accelerating, walkMap, collision, s.pushCar)
        shuttle.impacts.step(s, dt)
        const before = s.passenger
        if (dispatch(s, dt, toast, beep)) {
          finish(s.rides > 0, s.score, s.rides + ' on time · ' + s.late + ' late')
          return
        }
        if (!before && s.passenger) {
          hint('', 0)
          speakRequest(s)
        } else if (before && !s.passenger) stopVoice()
        s.garage = garageAt(s.point.x, s.point.z) || garages[0]
      } else if (s.free) freeStep(dt, steer, braking, accelerating)
      else guidedStep(dt, steer, braking, accelerating)
      s.braking = braking
      s.accelerating = accelerating
      if (s.hunt) {
        if (huntStep(dt)) return
      }
      $('park').hidden = !(s.near || s.offer)
      if (s.near && s.hint > 0) hint('', 0)
    } else if (s.phase === 'parking') parkStep(dt)
    else {
      s.d += dt * (s.boost > 0 ? 20 : 8)
      s.point = s.path.sample(s.d)
      stride(sin(s.t * 17) * 0.8)
      if (s.d >= s.path.length) {
        end(true)
        return
      }
    }
    for (const vehicle of crossTraffic) {
      const { obj, path, start, side } = vehicle
      if (vehicle.dashOnly && !s.dash) {
        obj.visible = false
        continue
      }
      if (s.t === 0) {
        vehicle.wait = 0
        vehicle.close = false
      }
      const d = (start + (s.t - vehicle.wait) * 7.8) % path.length
      const pos = path.sample(side === 1 ? d : path.length - d, side * 1.66)
      const distance = Math.hypot(pos.x - s.point.x, pos.z - s.point.z)
      if (s.dash && shuttle.impacts.displaced(vehicle, s, pos, dt)) continue
      // Keep traffic already at the arrival point out of play until it clears.
      if (s.t === 0) vehicle.hiddenOnArrival = distance < 14
      if (distance > 16) vehicle.hiddenOnArrival = false
      obj.visible = !vehicle.hiddenOnArrival && distance < 196 && s.free && d > 4 && d < path.length - 4
      if (!obj.visible) continue
      if (side < 0) pos.angle += PI
      if (s.carPoint || s.hold || (s.dash && Math.abs(s.speed) < 2)) {
        // Yield to Roary and the stationary convertible while on foot.
        for (const point of [s.point, s.carPoint]) {
          if (!point) continue
          const dx = point.x - pos.x,
            dz = point.z - pos.z
          const ahead = dx * sin(pos.angle) + dz * cos(pos.angle)
          const across = dx * cos(pos.angle) - dz * sin(pos.angle)
          if (ahead > 0 && ahead < 6 && Math.abs(across) < 2.6) {
            vehicle.wait += dt
            break
          }
        }
      }
      place(obj, pos)
      if (s.dash) {
        if (s.point.y > 2 || !s.ready) continue
        const hit = distance < 6 && contactDepth(s.point, pos)
        if (hit) {
          vehicle.close = false
          vehicle.body = launch(s, pos, hit)
          collision('Traffic hit!')
        } else if (distance < 5.4 && s.speed > 17 && s.passenger && s.hit <= 0) vehicle.close = s.passenger
        else if (distance > 7 && vehicle.close) {
          if (vehicle.close === s.passenger && s.hit <= 0) {
            s.score += 40
            toast('Close pass · +40', 0.7)
            beep(960)
          }
          vehicle.close = false
        }
      }
      if (!s.dash && s.free && !s.hold && distance < 3.2 && s.phase === 'drive')
        collision('Watch the traffic!')
    }
  }
  function drawMap() {
    const s = state,
      p = s.point,
      m = map
    m.clearRect(0, 0, 360, 256)
    m.save()
    const flying = s.phase === 'flight'
    const center = flying ? 128 : s.carPoint ? 105 : 172
    m.translate(180, center)
    const zoom = flying ? clamp(180 / (p.y + 100), 0.18, 1.42) : s.carPoint ? 3.4 : 1.42
    m.scale(zoom, zoom)
    m.rotate(p.angle - PI)
    m.translate(-p.x, -p.z)
    m.drawImage(layer, 0, 0, ...extent)
    for (const [i, g] of garages.entries()) {
      if (flying) break
      if (Math.hypot(g.x - p.x, g.z - p.z) > 210) continue
      m.fillStyle = i === s.index && !s.surface && !s.carPoint ? '#21bd8a' : '#477598'
      m.fillRect(g.left, g.top, g.w, g.h)
      garageMap(m, g, garageAt(p.x, p.z) === g && p.y === g.y)
      m.save()
      m.translate(g.cx, g.cz)
      m.rotate(PI - p.angle)
      m.fillStyle = 'white'
      m.textAlign = 'center'
      m.font = 'bold 15px Arial'
      m.fillText(g.name, 0, 0)
      m.restore()
    }
    if (s.free && spot.g.visible) {
      m.fillStyle = '#36f5a1'
      m.beginPath()
      m.arc(spot.g.position.x, spot.g.position.z, 5, 0, 2 * PI)
      m.fill()
    }
    if (!s.free) {
      m.strokeStyle = '#ffcf18'
      m.lineWidth = 3.8
      m.beginPath()
      for (let d = s.d; d < s.path.length; d += 4) {
        const pt = s.path.sample(d)
        m.lineTo(pt.x, pt.z)
      }
      m.stroke()
    }
    m.restore()
    const pin = (target, gap, up = 70, down = up) => {
      const dx = (target.x - p.x) * zoom,
        dz = (target.z - p.z) * zoom
      const u = dz * sin(p.angle) - dx * cos(p.angle)
      const v = -dx * sin(p.angle) - dz * cos(p.angle)
      const scale = Math.max(
        Math.min(1, 150 / Math.abs(u), (v < 0 ? up : down) / Math.abs(v)),
        gap / Math.hypot(u, v),
      )
      return Number.isFinite(scale) ? [180 + u * scale, center + v * scale] : null
    }
    if (s.carPoint) {
      // Pin the car to the edge when it's off the map. Leave enough space
      // around the arrow to distinguish the two when standing at the door.
      const at = pin(s.carPoint, 48)
      if (at) parkedPin(m, ...at, 22)
    }
    if (!s.reveal && (s.phase === 'drive' || s.phase === 'walk')) {
      const garage = garageAt(p.x, p.z)
      const street = garage
        ? garage.name +
          ' · ' +
          (p.y === garage.y && garage.y ? 'Level 2' : activeRamp(garage, p) ? 'Ramp' : 'Level 1')
        : streetAt(p)
      if (street) {
        m.fillStyle = '#031c40ea'
        m.fillRect(0, 200, 360, 56)
        m.fillStyle = '#fff9df'
        m.textAlign = 'center'
        m.font = '600 39px Barlow'
        m.fillText(street, 180, 240, 318)
      }
    }
    if (s.dash && s.target) {
      const at = pin(s.target, 30, 150, 14)
      if (at) {
        m.fillStyle = '#25ffac'
        m.strokeStyle = '#082247'
        m.lineWidth = 4
        m.beginPath()
        m.arc(...at, 12, 0, 2 * PI)
        m.fill()
        m.stroke()
      }
    }
    if (s.ping > 0) {
      // A key fob ping shows the direction of Kat's car for a short time.
      const at = pin(s.kat, 0, center - 20, 36)
      if (at) {
        const pulse = (s.t * 2.2) % 1
        m.strokeStyle = 'rgba(255,255,255,' + (1 - pulse) + ')'
        m.lineWidth = 5
        m.beginPath()
        m.arc(...at, 12 + pulse * 26, 0, 2 * PI)
        m.stroke()
        m.fillStyle = '#e8262d'
        m.strokeStyle = 'white'
        m.lineWidth = 4
        m.beginPath()
        m.arc(...at, 12, 0, 2 * PI)
        m.fill()
        m.stroke()
      }
    }
    m.fillStyle = '#ffcf18'
    m.strokeStyle = '#071e40'
    m.lineWidth = 3
    m.save()
    m.translate(180, center)
    m.beginPath()
    m.moveTo(0, -23)
    m.lineTo(-17, 17)
    m.lineTo(0, 10)
    m.lineTo(17, 17)
    m.closePath()
    m.fill()
    m.stroke()
    m.restore()
  }
  function followDrive(s, run) {
    const p = s.point,
      a = s.yaw
    const inGarage = s.surface
      ? 0
      : clamp((s.garage.h / 2 + 8 - Math.abs(p.z - s.garage.cz)) / 14, 0, 1) *
        clamp((s.garage.w / 2 + 8 - Math.abs(p.x - s.garage.cx)) / 14, 0, 1)
    const v = (s.dash ? 0.74 + 0.26 * s.view : s.view) * (1 - inGarage)
    const baseZoom = (run ? 0.66 : 1) * (cam.aspect < 0.78 ? 1.62 - v * 0.39 : 1.08)
    const approachZoom = sipaDriveZoom(p.x, p.z, baseZoom, v)
    const zoom = storageDriveZoom(p.x, p.z, approachZoom, v, a)
    const dist = (13 - v * 3.4) * zoom
    const rise = courtDriveHeight(p.x, p.z, a, dist, (11.55 - v * 8.02) * zoom)
    const bridgeHeight = bridgeDriveHeight(p.x, p.z, a, dist, rise)
    const techHeight = techDriveHeight(p.x, p.z, a, dist, bridgeHeight)
    const height = gateDriveHeight(p.x, p.z, a, dist, techHeight)
    const y = p.y ?? 0
    const nearBay =
      run || s.free ? 0 : clamp((18 - Math.hypot(s.garage.x - p.x, s.garage.z - p.z)) / 12, 0, 1)
    const center = p.x + (spot.g.position.x - p.x) * nearBay * inGarage * 0.38
    const centerZ = p.z + (spot.g.position.z - p.z) * nearBay * inGarage * 0.38
    cam.position.set(center - dist * sin(a), y + height + inGarage * 4, centerZ - dist * cos(a))
    const ahead = ((s.dash ? 11 : 6.5) + v * 1.5 - inGarage * 3.7) * zoom
    cam.lookAt(center + sin(a) * ahead, y + 0.35 + v * 0.39, centerZ + cos(a) * ahead)
    if (s.reveal > 0) {
      const view = s.point.view
      const progress = clamp(s.reveal / 1.18, 0, 1)
      const mix = progress * progress * (3 - 2 * progress)
      const roadAim = new T.Vector3(center + sin(a) * ahead, y + 0.35 + v * 0.39, centerZ + cos(a) * ahead)
      cam.position.lerp(new T.Vector3(view[0] - s.reveal * 2, view[1] + s.reveal, view[2]), mix)
      cam.position.y += revealLift(view, mix)
      cam.lookAt(roadAim.lerp(new T.Vector3(...view.slice(3)), mix))
    }
  }
  function followOnFoot(s, dt, court) {
    const p = s.point,
      a = s.yaw
    // Ease down on the final flight so the lintels never cover Roary
    // when looking along the CASE bridge, even in the high camera view.
    const onBridge =
      Math.abs(p.x - caseX) <= bridge.halfWidth && p.z >= caseZ + bridge.back && p.z <= caseZ + bridge.landing
    const view = onBridge
      ? Math.max(s.view, T.MathUtils.smoothstep(p.y, bridge.height - 1.2, bridge.height))
      : s.view
    const distance = 8 - s.view * 2.35
    const height = 5.6 - view * 3.05
    const clear = walkMap.cameraDistance(p, a, distance, height)
    // Pull in immediately at a wall, then ease back out. In very tight
    // corners look out from eye level instead of through Roary's head.
    s.cameraDistance = Math.min(clear, T.MathUtils.damp(s.cameraDistance ?? clear, clear, 6, dt))
    // In portrait the mascot fills the width of the frame when a low
    // canopy pulls the high camera in to about 2.4 metres.
    runner.visible = s.cameraDistance > (cam.aspect < 0.78 ? 2.65 : 2.15)
    const d = runner.visible ? s.cameraDistance : 0
    const eye = runner.visible ? 1.3 + (height - 1.3) * (d / distance) : 1.72
    cam.position.set(p.x - d * sin(a), p.y + eye, p.z - d * cos(a))
    const ahead = runner.visible ? d * 0.3 : 4
    // Leave room above Roary for the bridge and both stair turns on phones.
    const aim = runner.visible
      ? 1.35 + d * court * (0.32 - view * 0.23)
      : 1.5 + caseStairAim(p, cos(a)) + bridgeAim(p, cos(a))
    cam.lookAt(p.x + sin(a) * ahead, p.y + aim, p.z + cos(a) * ahead)
  }
  function showGarages(p, current, incline, behind) {
    const y = p.y ?? 0
    roofs.forEach(({ roof, shell, deck, ramps }, i) => {
      const g = garages[i]
      const inside = current === g
      roof.visible = shell.visible = !inside && behind !== g
      deck.visible = !g.y || (inside && y > 1.05)
      for (const [j, ramp] of ramps.entries()) {
        const overpass = inside && !incline && y < 0.5 && Math.abs(g.ramps[j].z - p.z) < 14
        ramp.visible = !overpass
      }
    })
  }
  function renderFlight(s, dt) {
    const p = s.point
    s.yaw += delta(s.yaw, p.angle) * (1 - Math.exp(-9 * dt))
    s.view = T.MathUtils.damp(s.view, +s.overhead, 9, dt)
    const size = flightCamera(cam, s, dt, floor, walkMap)
    flyer.pose(s, size)
    footShadow.visible = !!p.grounded && size > 0
    if (footShadow.visible) footShadow.position.set(p.x, p.y + 0.115, p.z)
    scene.fog.density = 0.0037 / (1 + (p.y / 105) ** 1.5)
    sun.target.position.set(p.x, 0, p.z)
    sun.position.copy(sun.target.position).add(daylight)
    cutaway(cam.position, p, s.t)
    if (p.grounded) {
      const current = garageAt(p.x, p.z)
      showGarages(p, current, activeRamp(current, p), garageAt(cam.position.x, cam.position.z))
    } else showGarages(p)
    const altitude = (p.grounded ? Math.round(p.y) : Math.max(1, Math.round(p.y))) + ' m'
    if ($('time').textContent !== altitude) $('time').textContent = altitude
    const label = s.previousView ? 'Return' : 'Full campus'
    if ($('overviewLabel').textContent !== label) $('overviewLabel').textContent = label
    drawMap()
    renderer.render(scene, cam)
  }
  function showHunt(s) {
    const p = s.point
    const on = s.ping > 0
    kat.lamps.visible = on && (s.t * 5) % 1 < 0.55
    beacon.visible = on
    if (on) {
      // Keep the light inside the view distance when the car is far away.
      const { distance } = bearing(p, s.yaw, s.kat)
      const reach = Math.min(distance, 300) / distance
      const width = 1.2 + Math.min(distance, 300) * 0.012
      beacon.scale.set(width, 240, width)
      beacon.position.set(p.x + (s.kat.x - p.x) * reach, 120, p.z + (s.kat.z - p.z) * reach)
      beacon.material.opacity = 0.35 + 0.3 * Math.abs(sin(s.t * 9))
    }
    const wait = Math.ceil(s.recharge - s.ping)
    const text = s.ping > 0 ? 'Honk!' : s.recharge > 0 ? wait + 's' : 'Fob'
    if ($('fobLabel').textContent !== text) $('fobLabel').textContent = text
    $('fob').disabled = s.recharge > 0
    const heat = s.heat || warmth(Math.hypot(s.kat.x - p.x, s.kat.z - p.z))
    $('heat').style.width = Math.round(heat.level * 100) + '%'
    $('heat').style.background = 'hsl(' + Math.round(215 - 215 * heat.level ** 1.5) + ' 90% 55%)'
  }
  function render(dt) {
    const s = state,
      p = s.point,
      run = s.phase === 'run',
      onFoot = s.phase === 'walk'
    if (s.phase === 'flight') return renderFlight(s, dt)
    if (s.phase === 'drive') showPedals(s.braking, s.accelerating)
    $('park').classList.toggle('offer', !!s.offer)
    engine(s.speed, s.phase === 'drive')
    place(run || onFoot ? runner : car, p)
    if (onFoot) {
      place(car, s.carPoint)
      const garage = garageAt(s.carPoint.x, s.carPoint.z)
      car.visible = !(s.carPoint.y > 1.05) || (garageAt(p.x, p.z) === garage && p.y > 1.05)
      footShadow.position.set(p.x, p.y + 0.115, p.z)
      runner.position.y += 0.055 + Math.abs(sin(s.stride)) * Math.min(s.speed * 0.012, 0.105)
    }
    footShadow.visible = onFoot
    car.brakeLamps.visible = !!s.braking && s.phase === 'drive'
    const lean = onFoot ? 0 : clamp(delta(s.yaw, p.angle), -0.21, 0.21)
    car.rotation.z = T.MathUtils.damp(car.rotation.z, lean * Math.min(0.21, Math.abs(s.speed) * 0.014), 9, dt)
    car.driver.rotation.y = T.MathUtils.damp(car.driver.rotation.y, lean * 1.65, 9, dt)
    if (s.dash) {
      const slip = clamp(delta(s.heading ?? p.angle, p.angle), -0.35, 0.35)
      car.rotation.z += slip * 0.12 * dt * 10
    }
    const vehicle = s.carPoint || p
    shadow.visible = !run && car.visible
    shadow.position.set(vehicle.x, (vehicle.y ?? 0) + 0.128, vehicle.z)
    shadow.rotation.set(-PI / 2 + car.rotation.x, vehicle.angle, 0, 'YXZ')
    if (run) runner.position.y += Math.abs(Math.sin(s.t * 17)) * 0.16
    const desired = s.phase === 'parking' ? s.from.angle : !s.free ? s.path.sample(s.d + 2).angle : p.angle
    s.yaw += delta(s.yaw, desired) * (1 - Math.exp(-9 * dt))
    s.view = T.MathUtils.damp(s.view, +prefs.chase, 7, dt)
    const a = s.yaw
    const y = p.y ?? 0
    const court = onFoot
      ? (1 -
          Math.min(
            T.MathUtils.smoothstep(Math.hypot(p.x - caseX, p.z - caseZ - 35), 17, 31),
            T.MathUtils.smoothstep(Math.hypot(p.x - caseX, p.z - caseZ - 7), 8, 15),
          )) *
        clamp((1.16 - cam.aspect) * 1.6, 0, 1)
      : 0
    if (onFoot) followOnFoot(s, dt, court)
    else followDrive(s, run)
    const wide = s.reveal > 0 ? clamp(s.reveal / 0.95, 0, 1) : 0
    scene.fog.density = 0.0037 - wide * 0.0015
    // Widen the road view progressively when the player floors the gas.
    const rush = clamp((s.speed - (s.free ? 12 : 22)) / 10, 0, 1)
    s.rush = T.MathUtils.damp(s.rush || 0, rush, 4, dt)
    cam.fov = 52 + court * 30 + s.rush * 5 + wide * clamp((1.1 - cam.aspect) * 65, 0, 43)
    // Keep the roadside offers in view on a portrait phone.
    if (s.dash) cam.fov += 13 * clamp((0.8 - cam.aspect) / 0.35, 0, 1)
    // In portrait the normal chase view crops both gateposts on approach.
    // Ease out from the wide arrival shot as the car enters campus.
    if (s.free && !onFoot && cam.aspect < 0.8) {
      const north = 1 - T.MathUtils.smoothstep(Math.hypot(p.x - 941, p.z - 74), 15, 62)
      const east = 1 - T.MathUtils.smoothstep(Math.hypot(p.x - 1729, p.z - 810), 17, 58)
      const approach = Math.max(0, north * cos(a), -east * sin(a))
      cam.fov += (34 - s.rush * 5) * approach * (1 - wide) * clamp((0.8 - cam.aspect) * 3, 0, 1)
    }
    cam.updateProjectionMatrix()
    const focus = wide ? s.point.view : null
    const sx = Math.round(T.MathUtils.lerp(p.x + 7 * sin(a), focus?.[3] ?? p.x, wide) * 8) / 8
    const sz = Math.round(T.MathUtils.lerp(p.z + 7 * cos(a), focus?.[5] ?? p.z, wide) * 8) / 8
    sun.target.position.set(sx, 0, sz)
    sun.position.copy(sun.target.position).add(daylight)
    cutaway(cam.position, p, s.t)
    const current = garageAt(p.x, p.z)
    const incline = activeRamp(current, p)
    showGarages(p, current, incline, garageAt(cam.position.x, cam.position.z))
    if (s.hunt) showHunt(s)
    spot.paint.rotation.y = a - PI - spot.g.rotation.y
    spot.banner.visible = !s.free || showBayBanner(cam.position, vehicle, spot.g.position)
    spot.banner.quaternion.copy(spot.g.quaternion).invert().multiply(cam.quaternion)
    spot.banner.position.y = 0.23 * sin(s.t * 4)
    goal.quaternion.copy(cam.quaternion)
    marks.forEach((obj, i) => {
      const d = Math.floor(s.d / 6) * 6 + 6 * (i + 1)
      obj.visible = !s.free && d < s.path.length && d - s.d > 3
      if (obj.visible) place(obj, s.path.sample(d))
      // After a key fob ping, three arrows on the ground point to Kat's car.
      if (s.ping > 0 && i < 3) {
        const angle = Math.atan2(s.kat.x - p.x, s.kat.z - p.z)
        const reach = 6 + i * 3 + ((s.t * 3) % 1) * 3
        obj.visible = true
        place(obj, { x: p.x + sin(angle) * reach, y: y + 0.05, z: p.z + cos(angle) * reach, angle })
      }
    })
    $('flash').style.opacity = s.dash ? clamp((s.hit - 0.34) * 1.4, 0, 0.2) : clamp((s.hit - 0.92) * 2, 0, 1)
    const seconds = Math.ceil(s.time)
    $('time').textContent = onFoot
      ? 'Drive'
      : s.free && !s.hunt && !s.dash
        ? '∞'
        : Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    $('time').style.color = (!s.free || s.hunt || s.dash) && s.time < (s.hunt ? 20 : 8) ? '#ff856c' : 'white'
    $('target').textContent = onFoot
      ? 'On foot'
      : s.hunt
        ? 'Kat’s car'
        : s.free
          ? current?.name || 'Explore'
          : run
            ? s.destination.dest
            : s.garage.name
    $('score').textContent = s.score + ' PTS'
    $('distance').textContent = onFoot
      ? 'Car ' + Math.round(Math.hypot(p.x - s.carPoint.x, p.z - s.carPoint.z)) + ' m'
      : s.hunt
        ? s.heat?.name || ''
        : s.free
          ? current
            ? incline
              ? 'Ramp'
              : y === current.y && y
                ? 'L2'
                : 'L1'
            : 'MMC'
          : s.near && !run
            ? 'Park!'
            : Math.ceil(s.path.length - s.d) + ' m'
    if (s.dash) {
      shuttle.update(s, cam)
      $('request').hidden = !(s.requestTime > 0)
      if (s.requestTime > 0) $('request').textContent = s.request.text
      $('bearing').hidden = !s.target
      if (s.target) {
        const gap = Math.ceil(Math.hypot(s.target.x - p.x, s.target.z - p.z))
        $('target').textContent = s.target.name
        $('distance').textContent =
          gap + ' m · ' + Math.ceil(s.deadline) + 's · +' + s.passenger.tier.bonus + 's'
      } else {
        $('target').textContent = 'Look for riders'
        $('distance').textContent = s.rides + ' on time'
      }
      $('distance').style.color = s.passenger && s.deadline < 7 ? '#ff856c' : ''
      $('pace').textContent = s.ground + ' · ' + Math.round(Math.abs(s.speed) * 3.6) + ' km/h'
    }
    drawMap()
    renderer.render(scene, cam)
    if (s.dash) shuttle.drawArrow(renderer, $('bearing'), s)
  }
  function frame(now) {
    if (!active) return
    const dt = Math.min(0.25, (now - then) / 1000)
    then = now
    for (let t = 0; t < dt && active; t += 1 / 60) step(Math.min(1 / 60, dt - t))
    if (!active) return
    render(dt)
    raf = requestAnimationFrame(frame)
  }
  const world = $('world')
  world.addEventListener('pointerdown', (e) => {
    if (!active || drag) return
    world.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, aim: state.aim, turn: 0, forward: 0 }
  })
  world.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    const diff = e.clientX - drag.x
    drag.turn = clamp(diff / 56, -1, 1)
    if (state.phase === 'walk' || state.phase === 'flight') {
      const vertical = drag.y - e.clientY
      drag.forward = Math.sign(vertical) * clamp((Math.abs(vertical) - 12) / 52, 0, 1)
      return
    }
    state.aim = clamp(drag.aim + diff / Math.min(22, innerWidth / 21), -5.8, 5.8)
  })
  function showPedals(braking, accelerating) {
    $('pedal').classList.toggle('pressed', braking)
    $('gas').classList.toggle('pressed', accelerating)
    const label = accelerating ? Math.round(Math.abs(state.speed) * 2.23694) + ' mph' : 'Gas'
    if ($('speed').textContent !== label) $('speed').textContent = label
  }
  for (const id of ['gas', 'walk', 'pedal', 'run', 'climb', 'descend']) {
    $(id).addEventListener('pointerdown', (e) => {
      if (!active) return
      if (id === 'gas' || id === 'walk' || id === 'climb') gas = e.pointerId
      else pedal = e.pointerId
      $(id).setPointerCapture(e.pointerId)
    })
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    window.addEventListener(name, (e) => {
      if (drag?.id === e.pointerId) drag = null
      if (pedal === e.pointerId) pedal = null
      if (gas === e.pointerId) gas = null
    })
  window.addEventListener('keydown', (e) => {
    if (active) keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  function travel(destination) {
    const s = state
    if (!s.free || s.hunt || s.dash) return
    if (s.phase === 'flight') {
      s.previousView = null
      flyTo(s.point, destination, floor, walkMap)
      s.yaw = s.point.angle
      s.clear = null
      hint('', 0)
      toast(destination.name || 'Free Flight', 2)
      render(0)
      return
    }
    if (s.phase === 'walk') {
      const { x, z, name, view } = destination
      const point = walkMap.landing(x, z, s.carPoint, name, view)
      if (!point) return toast('No clear ground here')
      s.point = point
      s.cameraDistance = null
      s.yaw = point.angle
      s.t = 0
      hint('', 0)
      toast(name || 'On foot', 2)
      step(0)
      render(0)
      return
    }
    s.point = { ...destination }
    s.reveal = destination.view ? 2.8 : 0
    s.arrival = !destination.view
    s.hold = false
    s.rush = 0
    s.t = 0
    s.yaw = s.point.angle
    s.speed = 0
    s.hit = 0
    s.stun = 0
    s.cooldown = 0
    s.near = false
    s.surface = false
    s.vacancy = null
    s.phase = 'drive'
    spot.g.visible = false
    setControls()
    $('park').hidden = true
    hint('', 0)
    toast(destination.name, 2.15)
    step(0)
    render(0)
  }
  return {
    start,
    pause,
    resume,
    camera,
    overview,
    explore,
    get walking() {
      return state.phase === 'walk'
    },
    action,
    fob,
    travel,
    areas,
    guide(sheet, close) {
      const teleport = (x, z, name) => {
        travel(state.phase === 'drive' || state.phase === 'parking' ? landingAt(x, z, name) : { x, z, name })
        close()
      }
      campusGuide(
        sheet,
        layer,
        state.point,
        state.free && !state.hunt && !state.dash ? teleport : null,
        state.carPoint,
        state.phase === 'flight',
      )
    },
  }
}
