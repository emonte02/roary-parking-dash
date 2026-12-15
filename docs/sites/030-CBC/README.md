# 030 · College of Business Complex

[FIU Business](https://business.fiu.edu/about/locations/) distinguishes CBC from MANGO and Ryder. The [campus map](https://campusmaps.fiu.edu/) places CBC south of Ziff. [Navigate](https://navigate.fiu.edu/?id=2317#!m/1185507) has one stop for this complex. Call `businessComplex` once for both CBC survey entries.

## Exterior references

- [KPF’s Chapman Graduate School of Business](https://www.kpf.com/project/alvah-h-chapman-jr-graduate-school-of-business) shows the paired courts, cut corners, green arcade, precast panels and sloping glass entrance. [Esch and Uribe’s gallery](https://www.archdaily.com/115555/fiu-chapman-graduate-school-of-business-kpf) (2011) adds the east and south elevations and the reverse view over the stairs and basins. Some pictures appear in both sets.
- [FIU’s 2023 exterior photograph](https://www.flickr.com/photos/fiu/52718076796/) shows the Business lettering and blue, gold and white tiles on the stepped seating. [An earlier east view](https://commons.wikimedia.org/wiki/File:FIU_College_of_Business_Complex.jpg) shows the two blades above the portal before MANGO.
- The county aerial sets the walk directions and roof breaks. Heights, rear openings, joint patterns, rail details and planting are estimates. The historical south elevation is now partly hidden by MANGO. No recent Street View panorama was verified.

## Integration checks

- Remove the old CBC pool, diagonal strips and eight planters in `collegeDetails`. Reserve the forecourt and lawns from automatic road and ground planting, especially the south wall and east door. Preserve both parking walks on the west.
- In the shared walking map call `cbcFloor(x,z,previous,radius)` before the ordinary obstacle loop. Return its result when defined, including a blocked step. Both flights rise from grade to protected landings at 5.03 m. Walk from (851.478, 396.683) to (843.855, 388.166) and from (873.073, 394.991) to (883.617, 398.854), then reverse. The stairs have closed bases. Upper galleries are scenery beyond the landings.
- Cross beneath the bridge from west parking at (829.7, 374), then follow the arcade. The narrow walk between the basins reaches the red return at (891.4, 404.15). Keep the eastern approach clear from Ziff through to Ryder and the separate MANGO passage. [The three joins](../../../src/sites/030-CBC/edges.json) need paired checks on the combined campus.
- The two estimated service thresholds on the south side meet the curb at (835.3, 431.7) and the existing short path at (883.75, 430.9). Retain that path to the south of the cut. It is separate from the main MANGO walk at (909, 435).
