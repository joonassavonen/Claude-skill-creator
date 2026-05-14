import type { LngLatBoundsLike } from 'maplibre-gl';
import type { Day } from '../types';

/** Bounding box that contains all stops on a day (incl. hotel if any). */
export function boundsForDay(day: Day): LngLatBoundsLike {
  const pts: [number, number][] = day.stops.map(s => [s.lng, s.lat]);
  if (day.hotel) pts.push([day.hotel.lng, day.hotel.lat]);
  return boundsForPoints(pts);
}

/** Bounding box for every stop on every day. */
export function boundsForTrip(days: Day[]): LngLatBoundsLike {
  const pts: [number, number][] = [];
  for (const day of days) {
    if (day.hotel) pts.push([day.hotel.lng, day.hotel.lat]);
    for (const s of day.stops) pts.push([s.lng, s.lat]);
  }
  return boundsForPoints(pts);
}

function boundsForPoints(pts: [number, number][]): LngLatBoundsLike {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of pts) {
    if (lng < minLng) minLng = lng;
    if (lat < minLat) minLat = lat;
    if (lng > maxLng) maxLng = lng;
    if (lat > maxLat) maxLat = lat;
  }
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}
