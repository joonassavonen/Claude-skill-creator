import { createContext, useContext } from 'react';
import type { Map as MaplibreMap } from 'maplibre-gl';

export const MapContext = createContext<MaplibreMap | null>(null);

export function useMap(): MaplibreMap | null {
  return useContext(MapContext);
}
