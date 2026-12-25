import * as T from 'three'
import { box, cyl, group, rounded, oval, combine, roary, navy, white, black, yellow, label } from './art.js'
import { destinationBeam, directionArrow } from './shuttle-navigation.js'
import { ringRadius } from './shuttle.js'
import { student, studentCount } from './students.js'

export function shuttleArt(scene) {
  const cart = group(scene),
    body = group(cart)
  const silver = 0xb8c9cf
  rounded(body, white, 0, 0.48, 0, 1.91, 0.32, 5.86)
  // A tinted centre keeps Roary and the passenger visible from the overhead camera.
  const canopy = new T.MeshPhongMaterial({
    color: 0xc1e7ff,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  })
  box(body, canopy, 0, 2.6, 0, 1.86, 0.04, 5.34)
  for (const side of [-1, 1]) {
    rounded(body, white, side * 0.99, 2.6, 0, 0.15, 0.15, 5.7, 0.06)
    rounded(body, navy, side * 0.99, 2.51, 0, 0.14, 0.06, 5.6, 0.025)
    rounded(body, white, 0, 2.6, side * 2.68, 2.1, 0.15, 0.43, 0.06)
  }
  rounded(body, white, 0, 0.89, 2.5, 1.91, 0.8, 0.88, 0.22)
  rounded(body, white, 0, 0.86, -2.56, 1.91, 0.72, 0.64)
  box(body, navy, 0, 0.79, -2.89, 1.9, 0.24, 0.04)
  label(body, 'FIU', 0, 0.81, -2.92, 0.68, 0.25, Math.PI, null)
  for (const z of [1.42, 0.06, -1.3]) {
    rounded(body, white, 0, 0.76, z, 1.75, 0.4, 0.72)
    rounded(body, 0xe6c790, 0, 1, z, 1.85, 0.15, 0.76)
    rounded(body, 0xe6c790, 0, 1.32, z - 0.36, 1.8, 0.57, 0.16)
    for (const side of [-1, 1]) cyl(body, silver, side * 0.71, 1.16, z - 0.44, 0.036, 0.71)
  }
  for (const side of [-1, 1]) {
    for (const z of [-2.57, -0.54, 2.38])
      cyl(body, silver, side * 0.91, 1.55, z, 0.044, 2).rotation.x = z > 2 ? -0.27 : 0
    for (const z of [-1.98, 1.98]) {
      cyl(body, black, side * 0.91, 0.42, z, 0.412, 0.29).rotation.z = Math.PI / 2
      cyl(body, silver, side * 1.067, 0.42, z, 0.255, 0.05).rotation.z = Math.PI / 2
      cyl(body, navy, side * 1.1, 0.42, z, 0.126, 0.05).rotation.z = Math.PI / 2
    }
    box(body, silver, side * 1.02, 0.34, 0, 0.26, 0.09, 3.1)
    box(body, yellow, side * 0.968, 0.56, 0, 0.04, 0.08, 5.55)
    rounded(body, black, side * 1.04, 1.78, 2.18, 0.22, 0.29, 0.13)
    oval(body, white, side * 0.61, 1, 2.93, 0.19, 0.12, 0.045)
    box(body, 0xb21a2e, side * 0.73, 0.96, -2.89, 0.3, 0.23, 0.05)
  }
  const glass = new T.MeshPhongMaterial({ color: 0x94d6fe, opacity: 0.26, transparent: true })
  box(body, glass, 0, 1.89, 2.29, 1.8, 1.26, 0.025).rotation.x = -0.27
  combine(body)
  cart.driver = group(cart, 0.41, 0.91, 1.39)
  cart.driver.scale.setScalar(0.74)
  roary(cart.driver, true)
  cart.brakeLamps = group(cart)
  const red = new T.MeshBasicMaterial({ color: 0xff3821 })
  for (const side of [-1, 1]) box(cart.brakeLamps, red, side * 0.73, 0.96, -2.93, 0.32, 0.24, 0.03)
  const markers = group(scene)
  const ring = new T.RingGeometry(ringRadius - 0.45, ringRadius, 48)
  function zone(color) {
    const root = group(markers)
    const mat = new T.MeshBasicMaterial({ color, side: T.DoubleSide })
    const circle = new T.Mesh(ring, mat)
    circle.rotation.x = -Math.PI / 2
    circle.position.y = 0.18
    root.add(circle)
    const pointer = new T.Mesh(new T.ConeGeometry(0.85, 1.5, 6), mat)
    pointer.rotation.x = Math.PI
    root.add(pointer)
    return { root, pointer, mat }
  }
  const goal = zone(0x25ffac)
  const updateBeam = destinationBeam(goal.root)
  const drawArrow = directionArrow()
  // Share the same student meshes across markers. Build each pose on first use.
  const standing = new Map(),
    seated = new Map()
  function passenger(id) {
    if (!seated.has(id)) {
      const guest = student(id, true)
      guest.position.set(-0.42, 1.075 - 0.82 * guest.scale.y, 0.12)
      cart.add(guest)
      seated.set(id, guest)
    }
    return seated.get(id)
  }
  // Reuse a small pool of signs and students even on long runs.
  const people = []
  function createMarker() {
    const marker = zone(0xffffff)
    const canvas = document.createElement('canvas')
    canvas.width = 384
    canvas.height = 96
    const ctx = canvas.getContext('2d')
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    const sign = new T.Sprite(new T.SpriteMaterial({ map: texture, depthWrite: false }))
    marker.root.add(sign)
    let current, person, arm
    return (offer, p, t) => {
      const { root, mat, pointer } = marker
      root.visible = !!offer
      if (!offer) return
      if (current !== offer) {
        current = offer
        if (person) root.remove(person)
        const id = offer.id % studentCount
        if (!standing.has(id)) standing.set(id, student(id, false))
        person = standing.get(id).clone()
        arm = person.getObjectByName('wave')
        root.add(person)
        root.position.set(offer.x, 0, offer.z)
        mat.color.setHex(offer.tier.color)
        ctx.clearRect(0, 0, 384, 96)
        ctx.beginPath()
        ctx.roundRect(4, 4, 376, 88, 32)
        ctx.fillStyle = '#061c40'
        ctx.fill()
        ctx.strokeStyle = mat.color.getStyle()
        ctx.lineWidth = 8
        ctx.stroke()
        ctx.font = 'bold 48px Arial'
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'center'
        ctx.fillStyle = 'white'
        ctx.fillText(offer.meters + ' m', 105, 50, 165)
        ctx.fillStyle = ctx.strokeStyle
        ctx.fillText('+' + offer.tier.bonus + 's', 282, 50)
        texture.needsUpdate = true
      }
      const d = Math.hypot(offer.x - p.x, offer.z - p.z)
      const size = T.MathUtils.clamp((d + 10) * 0.15, 3.2, 13)
      sign.visible = d < 110
      sign.scale.set(size, size / 4, 1)
      sign.position.y = 4.75 + size / 8
      pointer.position.y = 3.35 + Math.sin(t * 5) * 0.28
      arm.rotation.z = -0.13 + 0.33 * Math.sin(t * 5.6 + offer.id)
      person.rotation.y = Math.atan2(p.x - offer.x, p.z - offer.z)
    }
  }
  function update(s, camera) {
    const guest = s.passenger && passenger(s.passenger.id % studentCount)
    for (const model of seated.values()) model.visible = model === guest
    goal.root.visible = !!s.passenger
    if (s.target) {
      goal.root.position.set(s.target.x, 0, s.target.z)
      updateBeam(camera, s.t)
    }
    goal.pointer.position.y = 5 + Math.sin(s.t * 5) * 0.42
    let n = 0
    if (!s.passenger)
      for (const offer of s.waiting) {
        if (Math.hypot(offer.x - s.point.x, offer.z - s.point.z) >= 190) continue
        people[n] ??= createMarker()
        people[n++](offer, s.point, s.t)
      }
    for (; n < people.length; n++) people[n](null)
  }
  return { cart, markers, update, drawArrow }
}
