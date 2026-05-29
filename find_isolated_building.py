import osmium
import numpy as np
from scipy.spatial import cKDTree

class BuildingHandler(osmium.SimpleHandler):
    """Kerää rakennusten keskipisteet OSM-PBF-tiedostosta."""
    def __init__(self):
        super().__init__()
        self.coords = []  # (lon, lat)

    def area(self, a):
        if a.tags.get("building") is not None:
            try:
                lons, lats = [], []
                for outer in a.outer_rings():
                    for n in outer:
                        lons.append(n.lon)
                        lats.append(n.lat)
                if lons:
                    self.coords.append((np.mean(lons), np.mean(lats)))
            except Exception:
                pass

    def node(self, n):
        if n.tags.get("building") is not None:
            self.coords.append((n.location.lon, n.location.lat))


def lonlat_to_xyz(lon, lat):
    """WGS84 -> 3D-karteesinen (metriskaalainen vertailu, välttää projektiovirheet)."""
    R = 6_371_000.0
    lon = np.radians(lon)
    lat = np.radians(lat)
    x = R * np.cos(lat) * np.cos(lon)
    y = R * np.cos(lat) * np.sin(lon)
    z = R * np.sin(lat)
    return np.column_stack([x, y, z])


def find_most_isolated(pbf_path):
    h = BuildingHandler()
    h.apply_file(pbf_path, locations=True)

    coords = np.array(h.coords)
    print(f"Rakennuksia: {len(coords)}")

    xyz = lonlat_to_xyz(coords[:, 0], coords[:, 1])
    tree = cKDTree(xyz)

    dists, idxs = tree.query(xyz, k=2)
    nearest = dists[:, 1]

    winner = np.argmax(nearest)
    lon, lat = coords[winner]
    print(f"Eristäytynein rakennus:")
    print(f"  Sijainti: {lat:.6f}, {lon:.6f}")
    print(f"  Etäisyys lähimpään rakennukseen: {nearest[winner]/1000:.2f} km")
    print(f"  https://www.openstreetmap.org/?mlat={lat:.6f}&mlon={lon:.6f}#map=15/{lat:.6f}/{lon:.6f}")
    return lat, lon, nearest[winner]


if __name__ == "__main__":
    find_most_isolated("finland-latest.osm.pbf")
