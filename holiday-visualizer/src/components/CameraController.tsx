import { useEffect } from 'react';
import { useMap } from '../lib/MapContext';
import { useTripStore } from '../store/useTripStore';
import { TRIP } from '../data/trip';
import { boundsForDay, boundsForTrip } from '../lib/bounds';

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Subscribes to `selectedDay` and flies the MapLibre camera to either
 * a single day's stop bounds or the whole-trip bounds. Renders nothing.
 */
export function CameraController() {
  const map = useMap();
  const selectedDay = useTripStore(s => s.selectedDay);

  useEffect(() => {
    if (!map) return;
    if (selectedDay === 'all') {
      const bounds = boundsForTrip(TRIP);
      const cam = map.cameraForBounds(bounds, {
        padding: { top: 80, bottom: 240, left: 40, right: 40 },
        bearing: -8,
        pitch: 38,
      });
      if (cam) {
        map.flyTo({
          ...cam,
          duration: 1400,
          curve: 1.3,
          essential: true,
          easing: easeInOutCubic,
        });
      }
      return;
    }

    const day = TRIP.find(d => d.number === selectedDay);
    if (!day) return;
    const bounds = boundsForDay(day);
    const cam = map.cameraForBounds(bounds, {
      padding: { top: 120, bottom: 320, left: 60, right: 60 },
      bearing: -12,
      pitch: 58,
      maxZoom: 13.5,
    });
    if (cam) {
      map.flyTo({
        ...cam,
        duration: 1200,
        curve: 1.4,
        essential: true,
        easing: easeInOutCubic,
      });
    }
  }, [map, selectedDay]);

  return null;
}
