"""Replace the painted street outlines in the plan with continuous lane corridors."""

import json
import math
import os
from pathlib import Path

import arena
import surfaces as ground
import fields
import diamonds
import housing
import apartments
import neighbors
import support
import utilities
import residence
import csc
import crafts
import yards
import campus_edges
import west_court
import south
import numpy as np
import shapely as sh
from parking_curbs import parking_curbs
from road_curves import smooth_roads
from parking_access import align_spaces, access_curbs
from east_avenue import divided_avenue, reservation
from bay_paint import stripe_limits
from campus_alignment import align_edges, align_parking, align_traffic
from corridors import align_lanes, build, join_approaches, north_approaches, painted_medians
from look import mpp, sc
from shapely.geometry import LineString, Point, Polygon

source = Path(os.environ.get("FIU_SOURCE", "artifacts/survey"))
data = Path("data")
scale = mpp * sc


def read(name):
    return json.loads((source / f"{name}.json").read_text())


def save(name, records):
    (data / f"{name}.json").write_text(
        json.dumps(records, separators=(",", ":"), ensure_ascii=False) + "\n"
    )


def polygons(shape, minimum=1):
    for part in sh.get_parts(shape):
        if part.geom_type == "Polygon" and part.area > minimum:
            yield part


def rings(poly):
    # Normalize the winding so the wall normals face out into the street.
    poly = sh.orient_polygons(poly, exterior_cw=True)
    return [
        np.round(r.coords[:-1], 2).tolist() for r in [poly.exterior, *poly.interiors]
    ]


def area(rings):
    return Polygon(rings[0], rings[1:]).buffer(0)


def centerline(points):
    # Remove sub-metre survey noise on straightaways. Blend only the corners,
    # keeping long tangents and shared junction endpoints in place.
    line = LineString(points).simplify(0.32)
    if len(line.coords) < 3:
        return line
    coords = np.array(line.coords)
    loop = line.is_ring
    if loop:
        prev = np.roll(coords[:-1], 1, axis=0)
        after = np.roll(coords[:-1], -1, axis=0)
        corners = coords[:-1]
    else:
        prev, after, corners = coords[:-2], coords[2:], coords[1:-1]
    samples = [] if loop else [coords[0]]
    for a, b, c in zip(prev, corners, after):
        u, v = a - b, c - b
        x, y = np.linalg.norm(u), np.linalg.norm(v)
        if min(x, y) < 0.01:
            continue
        u, v = u / x, v / y
        bend = min(14, x * 0.49, y * 0.49, 1.3 / max(0.01, np.linalg.norm(u + v)))
        start, end = b + bend * u, b + bend * v
        for t in np.linspace(0, 1, 7):
            samples.append((1 - t) ** 2 * start + 2 * t * (1 - t) * b + t * t * end)
    samples.append(samples[0] if loop else coords[-1])
    return LineString(samples).simplify(0.025)


def lanes():
    for name, count, oneway, turns, points, kind, osm in json.loads(
        (data / "ways.json").read_text()
    ):
        # Only connect the service drives that carry through traffic. Parking
        # aisles sometimes have lane tags even when the two rows are offset.
        if kind == "service":
            if osm not in {
                112682387,
                112762983,
                299565598,
                417059815,
                501242353,
                417064417,
                575273553,
                112781049,
                575354152,
                593897796,
                593897833,
                593897834,
                593897850,
                593897852,
                660332596,
                660332597,
                1357913931,
                1357913932,
                1424981062,
                1563871822,
                1563871837,
                1563871855,
            }:
                continue
        elif kind not in {
            "tertiary",
            "unclassified",
            "residential",
            "trunk",
            "tertiary_link",
            "roundabout",
        }:
            continue
        # Western continuation of SW 8th St lies beyond the campus plan.
        if max(p[0] for p in points) < 328 and name == "Southwest 8th Street":
            continue
        if name == "Southwest 8th Street" and min(p[0] for p in points) < 328:
            points = [[max(328, x), z] for x, z in points]
        if osm == 660332596:
            points[-1] = [1320, 815]  # PG2 north threshold
        if osm == 112762983:
            # Rejoin the CAD driveway curves at the unchanged SW 16th crossing.
            points = points[
                points.index([1433.7, 842.9]) : points.index([1427.4, 747.5]) + 1
            ]
        if kind == "roundabout":
            oneway = True
        count = count or (1 if oneway else 2)
        width = count * 1.59 + (1.25 if count == 1 else 1.06)
        if not name and kind == "service" and not turns:
            width = min(width, 3.6)
        if kind == "roundabout":
            width = 4.25
        line = centerline(points)
        if line.length > 0.5:
            yield name, count, oneway, turns, line, width

    # The eastern perimeter lies outside the OSM extract.
    for name, points in [
        (
            "SW 107th Ave",
            [(1446, 20), (1452, 228), (1463, 630), (1465, 706), (1475, 1160)],
        ),
    ]:
        n = 4
        yield name, n, False, "", centerline(np.array(points) * scale), n * 1.59 + 1.06


def pavement(traced, network):
    # Discard the noisy road silhouette on BOTH sides. Keep parking fields
    # and driveways beyond this strip. Rejoin each driveway at its full width.
    reserve = network.buffer(4.4, quad_segs=4)
    outer = sh.union_all(list(polygons(traced.difference(reserve), 65)))
    sh.prepare(outer)
    portals = []
    for section in sh.get_parts(reserve.boundary.intersection(traced)):
        if section.length < 2.6 or not sh.dwithin(
            outer, section.interpolate(0.5, normalized=True), 0.05
        ):
            continue
        for edge in sh.get_parts(section.simplify(0.24)):
            if not isinstance(edge, LineString):
                continue
            # Project the two sides of each driveway onto the road edge.
            pts = list(edge.segmentize(4).coords)
            targets = []
            for p in pts:
                seg = sh.shortest_line(Point(p), network)
                end = np.array(seg.coords[-1])
                targets.append(end + (end - p) * 0.2)
            for a, b, c, d in zip(pts, pts[1:], targets, targets[1:]):
                portals.append(Polygon([a, b, d, c]).convex_hull)
    base = sh.union_all([network, outer, *portals], grid_size=0.01)
    # Fillets at entrances, then a small opening removes residual paint spikes.
    base = (
        base.buffer(1.6, quad_segs=4)
        .buffer(-2.25, quad_segs=4)
        .buffer(0.65, quad_segs=3)
    )
    return sh.union_all([base, network]).simplify(0.085)


def clear_stalls(network, roads, traced):
    sh.prepare(roads)
    pads = []
    sh.prepare(network)
    result = []
    for x, z, a, deck in read("stalls"):
        if deck == 5:
            # Register the independent roof stripes to Market Station.
            # Retain each centre and heading, fitting the row extents to the slab.
            x = round(x + 1.1, 2)
            z = round(108.6 + (z - 90.35) * 0.86, 2)
        if not deck:
            # Test the entire stall including both stripes, not just its centre.
            u = np.array([math.sin(a), math.cos(a)]) * 2.72
            v = np.array([math.cos(a), -math.sin(a)]) * 1.4
            p = np.array([x, z])
            pad = Polygon([p + u + v, p + u - v, p - u - v, p - u + v])
            if network.intersects(pad):
                continue
            if not roads.contains(pad):
                # A little clipped asphalt at the end of a genuine parking row
                # is common under trees. Reject unsupported stripes, then fit
                # the remaining curb to the complete footprint of each bay.
                if traced.intersection(pad).area < 0.47 * pad.area:
                    continue
                pads.append(pad.buffer(0.22, quad_segs=2))
        result.append([x, z, a, deck])
    return result, pads


def garage_drives():
    # All coordinates are north-up game metres. Match each jamb pair to the
    # adjacent lane, leaving the floors themselves to the 3D garage renderer.
    drives, footprints = [], []
    for spec in json.loads((data / "garage-access.json").read_text()).values():
        west, north, east, south = spec["bounds"]
        footprints.append(sh.box(west, north, east, south))
        for face, pos, span, _, path in spec["ports"]:
            mouth = {
                "E": (east, pos),
                "W": (west, pos),
                "N": (pos, north),
                "S": (pos, south),
            }[face]
            approach = centerline([mouth, *path])
            drives.append(approach.buffer(span / 2, quad_segs=8))
        for radius, path in spec.get("feeders", []):
            drives.append(centerline(path).buffer(radius, quad_segs=8))
    return sh.union_all(drives), sh.union_all(footprints)


def health_parking(stalls):
    # The AHC1 apron has a single blue bay with an access aisle beside it.
    # Across the drive are a service bay and three pairs of blue bays. Reuse
    # both obsolete indices so occupancy elsewhere on campus stays stable.
    new = [
        [1412.82, 454.52, 0, 0, 3.65, "accessible"],
        [1415.16, 468.04, 0, 0, 2.86, "service"],
    ]
    for x in [1418.5, 1423.7, 1429.0, 1434.2, 1439.5, 1444.7]:
        new.append([x, 468.04, 0, 0, 3.7, "accessible"])
    old = [
        i for i, (x, z, _, deck, *_) in enumerate(stalls)
        if not deck and 1410.5 < x < 1417 and 451 < z < 457.5
    ]
    if len(old) != 2:
        raise ValueError("Recheck the AHC1 loading apron against the source rows")
    for i, bay in zip(old, new):
        stalls[i] = bay
    stalls.extend(new[len(old):])


def student_health(stalls):
    # The blue rectangles are paired with a striped access aisle. The
    # old automatic pass read the zebra at the east exit as a parked car.
    # Match old indices first so unrelated parked cars keep their positions.
    pads = []

    def row(x, z, angle, offsets, blue=()):
        bays = []
        u, v = math.sin(angle), math.cos(angle)
        for i, offset in enumerate(offsets):
            a, b = round(x - v * offset, 2), round(z + u * offset, 2)
            bays.append([a, b, round(angle, 5), 0] + ([3.58, "accessible"] if i in blue else []))
        corners = []
        for a, b, _, _, *info in (bays[0], bays[-1]):
            for depth in (-2.85, 2.85):
                for w in (-1, 1):
                    t = (1.93 if info else 1.45) * w
                    corners.append((a + u * depth - v * t, b + v * depth + u * t))
        pads.append(sh.MultiPoint(corners).convex_hull)
        return bays

    diagonal = 2.296
    northeast = row(876.75, 650.1, diagonal, [0, 5.24, 8.41, 11.11, 13.81, 16.51, 19.21], (0, 1))
    southwest = row(864.75, 657.65, diagonal, [2.72 * i for i in range(9)])
    west = row(908.95, 619, 1.594, [0, 5.23, 8.81, 14.04, 17.16, 19.86, 22.56, 25.26, 27.96, 30.66, 33.36], range(4))
    east = row(922.08, 630.95, 1.583, [2.71 * i for i in range(9)])
    old = [
        (i, x, z)
        for i, (x, z, _, deck, *_) in enumerate(stalls)
        if not deck and (905 < x < 925 and 617 < z < 660 or 873 < x < 892 and 646 < z < 666)
    ]
    if len(old) != 24:
        raise ValueError("Recheck Student Health parking against the source rows")
    available = northeast + southwest + west + east
    for i, x, z in old:
        nearest = min(available, key=lambda b: math.hypot(b[0]-x, b[1]-z))
        stalls[i] = nearest
        available.remove(nearest)
    stalls.extend(available)
    # The entire drive between the two diagonal curbs is asphalt.
    return sh.union_all([sh.union_all(pads[:2]).convex_hull, *pads[2:]])


def main():
    # Keep the original road envelope used by the curb corrections. Rebuild
    # the traffic and paint together inside it, including their tapers.
    lines = list(lanes())
    _, tapers = build(lines)
    aligned = align_lanes(lines, json.loads(Path(__file__).with_name("lane-offsets.json").read_text()))
    aligned, north_patches = north_approaches(join_approaches(aligned))
    lane_records = [
        [n, c, o, t, np.round(l.coords, 2).tolist(), w] for n, c, o, t, l, w in aligned
    ]
    corridors, _ = build(aligned, include_unmarked=True)
    median_patches = painted_medians(corridors) + north_patches
    divided_avenue(lane_records, corridors)
    align_traffic(lane_records, corridors)
    save("lanes", lane_records)
    save("corridors", corridors)
    network = sh.union_all(
        [line.buffer(width, quad_segs=6) for *_, line, width in lines] + tapers
    )
    drives, garages = garage_drives()
    # Strip the old stubs around the facades, including the phantom PG3
    # entrance into the parking row. Keep the last metre under each portal.
    network = sh.union_all([network, drives]).difference(garages.buffer(-1.3))
    traced = sh.union_all([area(p) for p in read("roads")]).difference(
        garages.buffer(4)
    )
    roads = pavement(traced, network)

    # Even minor one-car access aisles need a clear path between rows.
    aisles = [
        LineString(p).buffer(1.45)
        for _, _, _, _, p, kind, _ in json.loads((data / "ways.json").read_text())
        if kind in {"service", "parking_aisle"}
    ]
    stalls, pads = clear_stalls(
        sh.union_all([network.buffer(0.28), garages, *aisles]), roads, traced
    )
    roads = sh.union_all([roads, *pads], grid_size=0.01).simplify(0.07)
    # Navigate groups both main buildings and the north annex as CSC.
    # The annex is the only footprint north of the Shops loading apron.
    source_buildings = [(name, area(r)) for name, r in read("buildings")]
    annex = next(
        poly
        for name, poly in source_buildings
        if name == "CSC" and poly.centroid.y < 735
    )
    # Use the surveyed canopy and its west bay for the driving limit.
    # Keep the old annex only to identify the source parking detections.
    roads = csc.pavement(roads, network)
    # The old garage erased the clinic motor court and left approach
    # fragments in the lawn. Fit the new curb, subtract the round tree bed
    # and keep the west service drive separate from the garage portals.
    drives = sh.union_all([
        sh.box(1437.7, 78.5, 1459.8, 100.6).buffer(1.25, quad_segs=5),
        sh.box(1454, 94.4, 1472.8, 102.2),
        LineString([(1466.9, 84.3), (1471.3, 89), (1471.5, 115.6)]).buffer(3.72),
        sh.box(1330, 83.75, 1370.9, 95.0),
    ]).difference(sh.union_all([
        Point(1449.4, 87.6).buffer(3.22, quad_segs=12),
        Point(1438.85, 73.4).buffer(5.30, quad_segs=10),
    ]))
    roads = roads.difference(sh.union_all([
        sh.box(1434.2, 72.5, 1462.0, 104.5),
        sh.box(1338, 78, 1372.8, 104.9),
    ])).union(drives)
    # The AHC2 ground-floor extension occupies part of the old loading
    # apron on Navigate. Keep a metre for the sidewalk along its north wall.
    # Clip only that dead end, preserving the through road and all parking.
    service_wing = Polygon(
        [(1451.67, 366.01), (1465.67, 380.01), (1457.89, 387.79), (1443.89, 373.79)]
    ).buffer(1, join_style="mitre")
    # The CU1 loading bay projects into the blind end of the east court.
    # Preserve the stripe pair of the first space and its full aisle.
    utility_bay = sh.box(1049.5, 373.2, 1057.18, 384.66)
    # The six spaces beside the Cejas workshop lead straight onto the
    # curved aisle. Bridge just their open ends, retaining both grass tips.
    mouths = sh.box(1116.5, 264.88, 1118.3, 281.63)
    # Carry the service court across the grass sliver, and include the
    # southern row. Do not join it to the separate lot beyond the hedge.
    apron = sh.box(1410.6, 456.9, 1416.81, 458.1)
    south_row = Polygon([
        (1412.7, 464.4), (1413.68, 465.85), (1413.68, 471.05),
        (1446.62, 471.05), (1446.62, 466.05), (1447.6, 464.65),
    ])
    # The service motor court terminates before the pedestrian slot
    # between the wings of Student Academic Success.
    sasc_entry = Polygon([
        (1403, 599), (1414.5, 604.5), (1394, 622), (1382, 610),
    ])
    stalls = csc.parking(stalls, annex)
    health_parking(stalls)
    student_lot = student_health(stalls)
    surfaces = []
    touching = []
    for surface in polygons(roads, 22):
        for wing in (service_wing, utility_bay, sasc_entry):
            if surface.intersects(wing):
                surface = surface.difference(wing)
        if surface.intersects(mouths) or surface.intersects(apron) or surface.intersects(student_lot):
            touching.append(surface)
        else:
            surfaces.extend(polygons(surface, 22))
    surfaces[:0] = polygons(sh.union_all([*touching, mouths, apron, south_row, student_lot]), 22)
    roads = south.approaches(sh.union_all(surfaces), stalls, network)
    roads = arena.approaches(roads, stalls, network)
    roads = fields.approaches(roads, stalls, network)
    roads = diamonds.approaches(roads, stalls)
    roads = residence.approaches(roads, stalls)
    roads = housing.approaches(roads, stalls)
    roads = apartments.approaches(roads, stalls)
    roads = neighbors.approaches(roads, stalls)
    roads = support.approaches(roads, stalls)
    gravel = list(polygons(support.gravel(roads)))
    roads = utilities.approaches(roads)
    roads = crafts.approaches(roads)
    roads = yards.approaches(roads, stalls)
    roads = west_court.approaches(roads, stalls)
    roads = campus_edges.approaches(roads)
    surfaces = list(polygons(roads, 22))
    sh.prepare(roads)
    stalls = [b for b in stalls if b[3] or sh.contains_xy(roads, b[0], b[1])]
    road_rings = ground.drives([rings(p) for p in surfaces], stalls)
    # Use the same adjusted curbs for water and exterior clearance below.
    roads = sh.union_all([area(r) for r in road_rings])
    save("gravel", [rings(p) for p in gravel])

    print("Lane segments", len(lines), "Surface bays", sum(b[3] == 0 for b in stalls))
    # Smooth footpaths and fit a continuous sidewalk to the main curbs.
    # Interior paths retain the original plaza shapes from Navigate.
    walks = sh.union_all([area(p) for p in read("walks")])
    avenues = sh.union_all(
        [
            line.buffer(width, quad_segs=4)
            for name, _, _, _, line, width in lines
            if name and not name.startswith("PG")
        ]
    )
    avenues = sh.union_all([avenues, *tapers])
    narrow = avenues.buffer(0.85, quad_segs=3)
    border = avenues.buffer(2.65, quad_segs=3)
    walks = sh.union_all([walks, border]).difference(narrow)
    walks = (
        walks.buffer(0.45, quad_segs=2)
        .buffer(-0.95, quad_segs=2)
        .buffer(0.5, quad_segs=2)
        .simplify(0.21)
    )
    # Only clip the automatic inner verge after smoothing. The surveyed
    # loop sidewalk bends toward AHC1 and crosses at the zebra instead.
    inside_bend = Polygon([
        (1475, 399.2), (1473, 424), (1469, 444), (1462, 468),
        (1462, 473), (1467, 473), (1481, 399.2),
    ])
    # Keep the two sidewalk landings. The chapel provides the actual
    # courtyards within this cut, including the north lakeside approach.
    chapel = sh.box(1472.5, 545, 1569, 597)
    museum = sh.box(1210, 809, 1270.45, 897)
    # The approach to Law meets its triple entrance rather than the
    # corner of the arcade. Cut the offset run between the two junctions.
    law_walk = sh.box(833.5, 506.1, 886.2, 511.02)
    exclusions = sh.union_all([
        arena.walk_cuts(), fields.walk_cuts(), diamonds.walk_cuts(), residence.walk_cuts(), housing.walk_cuts(),
        apartments.walk_cuts(), neighbors.walk_cuts(), support.walk_cuts(), utilities.walk_cuts(),
        crafts.walk_cuts(),
        yards.walk_cuts(),
        west_court.walk_cuts(),
        campus_edges.walk_cuts(),
        inside_bend, sh.box(1338, 59, 1466.2, 210), chapel, museum, law_walk,
        sh.box(1230, 921, 1359, 1059), sh.box(413, 925, 458.1, 957.6),
        sh.box(1588, 637, 1659, 756), sh.box(170, 735, 225, 834),
    ])
    paths = []
    for p in polygons(csc.paths(walks), 12):
        if p.intersects(exclusions):
            paths.extend(rings(q) for q in polygons(p.difference(exclusions), 12))
        else:
            paths.append(rings(p))
    road_rings, paths = ground.median_surfaces(
        road_rings, ground.campus_walks(paths, roads), median_patches
    )
    road_rings, paths = ground.entrance_surfaces(road_rings, paths)
    align_spaces(stalls, ground.bay_edges)
    road_rings = reservation(access_curbs(parking_curbs(road_rings, stalls)))
    paths = ground.crossing_landings(paths)
    align_edges(road_rings, "curbs")
    road_rings = smooth_roads(road_rings, lane_records)
    align_edges(paths, "walks")
    align_parking(stalls)
    save("stalls", stalls)
    roads = sh.union_all([area(r) for r in road_rings])
    save("roads", road_rings)
    save("walks", paths)
    save("bay-paint", stripe_limits(stalls, roads, ground.bay_edges))
    # Use the individual MMC exterior traces in place of merged Navigate roofs.
    # Keep surrounding context and the softball stand beyond the traced walls.
    records = json.loads(Path(__file__).with_name("mmc-exteriors.json").read_text())
    exteriors = [(code, area(r)) for _, code, r in records]
    coverage = sh.union_all([shape for _, shape in exteriors])
    clear = sh.union_all([network.buffer(1.3), garages, roads.buffer(0.12).simplify(0.05)])
    buildings = []
    for name, footprint in source_buildings:
        if footprint is annex:
            buildings.append(["22A", rings(support.canopy)])
        elif name in {"Annex", "SC"} and not coverage.intersects(footprint):
            for p in polygons(footprint.difference(clear), 24):
                buildings.append([name, rings(p)])
    for code, footprint in exteriors:
        # Keep the original straight edges. Only trim where a driveway or
        # parking row extends under the plan's roofline in the street survey.
        # The playable ground deck is beneath the Parkview roof.
        roof = footprint if code == "PVH" else footprint.difference(clear)
        for p in polygons(roof, 24):
            buildings.append([code, rings(p.simplify(0.06))])
    buildings.extend([code, rings(poly)] for code, poly in csc.buildings())
    save("buildings", buildings)
    save(
        "water",
        [
            rings(p)
            for r in read("water")
            for p in polygons(area(r).difference(roads), 4)
            if not fields.west_stand.contains(p)
        ],
    )


if __name__ == "__main__":
    main()
