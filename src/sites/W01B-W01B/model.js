import { box, group } from '../../art.js'

// Standalone shade east of the sculpture yard. The long axis runs almost
// north-south, independently of the slight turn of the workshop.
export function artCanopy(root) {
  const frame = group(root, 368.4, 0, 984.87)
  frame.rotation.y = 0.0075

  // The walk wraps around the yard. Lap the west edge and close the
  // narrow notch at the north end without adding a step across the aisle.
  box(frame, 0xb8b6a9, -0.19, 0, 0, 6.58, 0.12, 10.5)
  box(frame, 0xa6a699, -0.19, 0, -5.95, 6.58, 0.12, 1.4)

  // Four open bays face the hall. Each pair of posts carries a crossbeam
  // below the longitudinal members visible from the walk underneath.
  for (let i = -2; i <= 2; i++) {
    const z = i * 2.44
    for (const x of [-2.74, 2.74]) box(frame, 0xaab1af, x, 1.87, z, 0.13, 3.74, 0.13)
    box(frame, 0x818c8d, 0, 3.845, z, 5.8, 0.21, 0.16)
  }
  for (let i = -2; i <= 2; i++) box(frame, 0x64747a, i * 1.37, 4.035, 0, 0.12, 0.17, 10.22)

  // Recess the underside and carry a thin shadow line around the pale cap.
  box(frame, 0xc6c8be, 0, 4.18, 0, 5.96, 0.12, 10.28)
  box(frame, 0x536168, 0, 4.26, 0, 6, 0.04, 10.32)
  box(frame, 0xc8d4e0, 0, 4.315, 0, 6.02, 0.07, 10.34)
}
