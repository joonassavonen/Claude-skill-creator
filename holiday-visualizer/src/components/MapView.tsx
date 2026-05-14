import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MaplibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { buildMapStyle } from '../lib/mapStyle';
import { MapContext } from '../lib/MapContext';
import { MarkerOverlay } from './MarkerOverlay';
import { CameraController } from './CameraController';
import { RouteLayer } from './RouteLayer';
import styles from './MapView.module.css';

/** Initial camera target: offshore east of Sardinia, looking back at the island. */
const INITIAL_CENTER: [number, number] = [9.4, 40.1];
const INITIAL_ZOOM = 6.3;
const INITIAL_PITCH = 45;
const INITIAL_BEARING = -10;

export function MapView() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MaplibreMap | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildMapStyle(),
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      pitch: INITIAL_PITCH,
      bearing: INITIAL_BEARING,
      maxPitch: 75,
      attributionControl: { compact: true },
      hash: false,
      antialias: true,
    });
    mapRef.current = map;

    map.on('load', () => {
      map.setTerrain({ source: 'terrain-dem', exaggeration: 1.5 });
      setReady(true);
    });

    map.on('error', e => {
      // Surface tile load errors during development; OpenFreeMap or the DEM
      // host occasionally rate-limits.
      // eslint-disable-next-line no-console
      console.warn('[map]', e?.error?.message ?? e);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className={styles.root}>
      <div ref={containerRef} className={styles.map} />
      {ready && mapRef.current && (
        <MapContext.Provider value={mapRef.current}>
          <RouteLayer />
          <MarkerOverlay />
          <CameraController />
        </MapContext.Provider>
      )}
    </div>
  );
}
