import { useEffect } from 'react';
import type { GeoJSONSource } from 'maplibre-gl';
import { useMap } from '../lib/MapContext';
import { useTripStore } from '../store/useTripStore';
import { TRIP } from '../data/trip';
import { routeFeatureCollection } from '../lib/route';

const SOURCE_ID = 'route';
const CASING_LAYER_ID = 'route-casing';
const LINE_LAYER_ID = 'route-line';

/**
 * Renders driving polylines for the selected day (or every day when
 * "All" is selected) as a MapLibre line layer above the hillshade and
 * below the markers. Updates whenever `selectedDay` changes.
 */
export function RouteLayer() {
  const map = useMap();
  const selectedDay = useTripStore(s => s.selectedDay);

  useEffect(() => {
    if (!map) return;
    if (map.getSource(SOURCE_ID)) return;

    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: routeFeatureCollection(TRIP, 'all'),
    });

    map.addLayer({
      id: CASING_LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#faf6ec',
        'line-width': ['interpolate', ['linear'], ['zoom'], 6, 4, 14, 10],
        'line-opacity': 0.85,
        'line-blur': 0.4,
      },
    });

    map.addLayer({
      id: LINE_LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1.8, 14, 4.5],
        'line-opacity': 0.95,
        'line-dasharray': [2, 1.4],
      },
    });

    return () => {
      try {
        if (map.getLayer(LINE_LAYER_ID)) map.removeLayer(LINE_LAYER_ID);
        if (map.getLayer(CASING_LAYER_ID)) map.removeLayer(CASING_LAYER_ID);
        if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
      } catch {
        /* style may already be gone */
      }
    };
  }, [map]);

  useEffect(() => {
    if (!map) return;
    const src = map.getSource(SOURCE_ID) as GeoJSONSource | undefined;
    if (!src) return;
    src.setData(routeFeatureCollection(TRIP, selectedDay));
  }, [map, selectedDay]);

  return null;
}
