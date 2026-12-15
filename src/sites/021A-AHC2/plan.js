import { rect, southeast } from '../../plan-ring.js'

export const origin = [1422.55, 352.5]
export const local = [
  [
    [0, 0],
    [0, 13],
    [-5.6, 13],
    [-5.6, 23.4],
    [0, 23.4],
    [0, 26.6],
    [49, 26.6],
    [54.4, 21.2],
    [54.4, 13.3],
    [58.1, 13.3],
    [58.1, 1.6],
    [54.5, 1.6],
    [54.5, 0],
  ],
  rect(30.1, -11, 49.9, 0),
]
export const AHC2 = southeast(origin, local)

export const view = [1478, 3.1, 418, 1451, 11.7, 401]
