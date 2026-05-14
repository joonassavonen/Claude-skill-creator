import type { FeatureCollection, LineString } from 'geojson';
import type { Day } from '../types';

export interface RouteFeatureProps {
  dayNumber: number;
  color: string;
}

/**
 * Build the driving polyline for a day as previous-night hotel →
 * today's stops → today's hotel. On Day 1 there is no previous hotel,
 * so the line starts at the first stop. On the departure day the line
 * ends at the last stop (no overnight hotel).
 *
 * These are straight legs, not road-routed. Good enough for an
 * editorial overview; swap for OSRM/Valhalla if you need real roads.
 */
export function routeCoordsForDay(
  day: Day,
  prev: Day | undefined,
): [number, number][] {
  const coords: [number, number][] = [];
  if (prev?.hotel) coords.push([prev.hotel.lng, prev.hotel.lat]);
  for (const s of day.stops) coords.push([s.lng, s.lat]);
  if (day.hotel) coords.push([day.hotel.lng, day.hotel.lat]);
  return dedupeAdjacent(coords);
}

function dedupeAdjacent(
  coords: [number, number][],
): [number, number][] {
  return coords.filter((c, i) => {
    if (i === 0) return true;
    const prev = coords[i - 1];
    return prev[0] !== c[0] || prev[1] !== c[1];
  });
}

export function routeFeatureCollection(
  days: Day[],
  selected: number | 'all',
): FeatureCollection<LineString, RouteFeatureProps> {
  const features: FeatureCollection<LineString, RouteFeatureProps>['features'] = [];
  days.forEach((day, i) => {
    if (selected !== 'all' && day.number !== selected) return;
    const coords = routeCoordsForDay(day, days[i - 1]);
    if (coords.length < 2) return;
    features.push({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: coords },
      properties: { dayNumber: day.number, color: day.color },
    });
  });
  return { type: 'FeatureCollection', features };
}
