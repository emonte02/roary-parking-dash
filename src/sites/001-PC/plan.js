import { rect } from '../../plan-ring.js'

// PC is drawn with north to the left. Its two detached stairs flank
// the north forecourt. The first continuous wall is behind both.
export const PC = [
  [
    [1144.4, 649],
    [1144.4, 677.2],
    [1150.7, 677.2],
    [1150.7, 679.9],
    [1215.6, 679.9],
    [1215.6, 677.2],
    [1222.4, 677.2],
    [1222.4, 649],
  ],
  rect(1161.3, 632.8, 1167.6, 643.5),
  rect(1199.5, 633, 1205.9, 643.6),
  rect(1160, 682.8, 1206.1, 691.3),
  rect(1148.3, 685.2, 1154.6, 695.1),
  rect(1211.3, 685.2, 1217.5, 695.5),
  rect(1203.5, 693.6, 1209.1, 702.6),
]
export const casaColumns = [1143, 1152, 1161.2, 1170.2, 1179.3, 1188.4, 1197.5, 1206.6, 1215.7, 1223.5]

export const view = [1187, 3, 605, 1183.4, 9, 641]
