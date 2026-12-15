import { rect } from '../../plan-ring.js'

// The broad western roof ends one storey below the lecture wing. The
// covered walks meet beneath the tall east wing.
export const west = [
  [1077.5, 353.8],
  [1077.5, 359.9],
  [1071.5, 359.9],
  [1071.5, 378.2],
  [1077.5, 378.2],
  [1077.5, 384.3],
  [1068.4, 384.3],
  [1068.4, 421],
  [1066.6, 421],
  [1063.7, 421.75],
  [1063.7, 438.9],
  [1064.1, 439.3],
  [1077.3, 439.3],
  [1077.3, 445.4],
  [1094.4, 445.4],
  [1094.4, 382.1],
  [1097.9, 382.1],
  [1097.9, 372.1],
  [1094.4, 372.1],
  [1094.4, 353.8],
]
export const lecture = [
  [1105, 359.9],
  [1105, 378.2],
  [1122, 378.2],
  [1122, 353.8],
  [1118.5, 353.8],
  [1118.5, 359.9],
]
export const labs = [
  [1094.4, 402.6],
  [1094.4, 427.1],
  [1102.7, 427.1],
  [1102.7, 439.3],
  [1109.6, 439.3],
  [1109.6, 402.6],
]
// The fin and the blade join the lecture hall. Follow their outer
// perimeter so the minimap and the walker agree on both door recesses.
export const blade = rect(1110.2, 353.8, 1110.6, 359.9)
const lectureGround = [
  [1098.8, 353.8],
  [1098.58, 354.02],
  [1105, 360.34],
  ...lecture.slice(1),
  blade[2],
  blade[3],
  blade[0],
  blade[1],
  lecture[0],
]
export const VH = [west, lectureGround, labs]
export const bays = Array.from({ length: 11 }, (_, i) => 378.2 + 6.1 * i)
export const view = [1094, 1.7, 337, 1096.7, 3.6, 355.4]
