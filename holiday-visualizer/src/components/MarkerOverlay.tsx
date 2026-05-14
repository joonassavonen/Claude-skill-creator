import { useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrthographicCamera } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';
import { MapContext, useMap } from '../lib/MapContext';
import { useTripStore, stopId } from '../store/useTripStore';
import { TRIP } from '../data/trip';
import type { Day, Stop, Hotel } from '../types';
import styles from './MarkerOverlay.module.css';

/**
 * 3D pin overlay synced to the MapLibre camera.
 *
 * Approach (chosen for speed of implementation):
 *
 *   - A full-screen R3F <Canvas> floats above the MapLibre canvas.
 *   - An orthographic camera maps directly to CSS pixel coords, so each
 *     marker is a 3D group positioned via `map.project([lng, lat])` on
 *     every frame.
 *   - The pin geometry itself is real Three.js (cone + sphere or box +
 *     pyramid) with `meshStandardMaterial` and a directional light, so
 *     it picks up shading. The number badge + hover card is HTML, via
 *     drei's `<Html>`, anchored to the same group.
 *   - The canvas wrapper has `pointer-events: none`; only the `<Html>`
 *     badges set `pointer-events: auto`, so map gestures (pan/zoom/pitch)
 *     pass through everywhere except on the badges themselves.
 *
 * Trade-off: pins stay screen-upright; they don't tilt with the map's
 * pitch. That's fine for an editorial-poster aesthetic and avoids fighting
 * MapLibre's matrix. Upgrade path: switch to a perspective camera whose
 * projection mirrors MapLibre's model-view matrix.
 */

interface Marker {
  id: string;
  lng: number;
  lat: number;
  label: string;
  type: 'stop' | 'hotel';
  color: string;
  /** For stops: 1-based index within the day. */
  numberInDay?: number;
  dayNumber: number;
  note: string;
  fullName: string;
}

function markersForSelection(
  days: Day[],
  selected: number | 'all',
): Marker[] {
  const out: Marker[] = [];
  const includeDay = (day: Day) => selected === 'all' || day.number === selected;
  for (const day of days) {
    if (!includeDay(day)) continue;
    addHotelMarker(out, day.hotel, day);
    day.stops.forEach((stop, i) => addStopMarker(out, stop, day, i));
  }
  return dedupeByLocation(out);
}

function addHotelMarker(out: Marker[], h: Hotel, day: Day): void {
  out.push({
    id: `d${day.number}-hotel`,
    lng: h.lng,
    lat: h.lat,
    label: 'Stay',
    fullName: h.name,
    note: h.note ?? `Hotel for Day ${day.number}.`,
    type: 'hotel',
    color: day.color,
    dayNumber: day.number,
  });
}

function addStopMarker(
  out: Marker[],
  stop: Stop,
  day: Day,
  index: number,
): void {
  out.push({
    id: stopId(day.number, index),
    lng: stop.lng,
    lat: stop.lat,
    label: String(index + 1),
    fullName: stop.name,
    note: stop.note,
    type: stop.type === 'hotel' ? 'hotel' : 'stop',
    color: day.color,
    numberInDay: index + 1,
    dayNumber: day.number,
  });
}

/** Hotel and a stop at the same coords would draw two pins on top of each other. */
function dedupeByLocation(markers: Marker[]): Marker[] {
  const seen = new Map<string, Marker>();
  for (const m of markers) {
    const key = `${m.lng.toFixed(5)},${m.lat.toFixed(5)}`;
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, m);
      continue;
    }
    if (m.type === 'hotel' && existing.type !== 'hotel') {
      seen.set(key, { ...existing, type: 'hotel', fullName: m.fullName });
    }
  }
  return [...seen.values()];
}

export function MarkerOverlay() {
  const map = useMap();
  const selectedDay = useTripStore(s => s.selectedDay);
  const markers = useMemo(
    () => markersForSelection(TRIP, selectedDay),
    [selectedDay],
  );

  if (!map) return null;

  return (
    <div className={styles.canvasWrap}>
      <Canvas
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        flat
        frameloop="always"
      >
        <MapContext.Provider value={map}>
          <PixelCamera />
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[200, 400, 300]}
            intensity={0.9}
            color="#fff4dc"
          />
          {markers.map(m => (
            <PinNode key={m.id} marker={m} />
          ))}
        </MapContext.Provider>
      </Canvas>
    </div>
  );
}

function PixelCamera() {
  const { size } = useThree();
  return (
    <OrthographicCamera
      makeDefault
      position={[0, 0, 200]}
      left={-size.width / 2}
      right={size.width / 2}
      top={size.height / 2}
      bottom={-size.height / 2}
      near={0.1}
      far={1000}
      zoom={1}
    />
  );
}

function PinNode({ marker }: { marker: Marker }) {
  const groupRef = useRef<THREE.Group>(null);
  const map = useMap();
  const setHoveredStopId = useTripStore(s => s.setHoveredStopId);
  const hoveredId = useTripStore(s => s.hoveredStopId);
  const isHovered = hoveredId === marker.id;

  useFrame(() => {
    if (!map || !groupRef.current) return;
    const p = map.project([marker.lng, marker.lat]);
    const { width, height } = map.getCanvas().getBoundingClientRect();
    groupRef.current.position.set(p.x - width / 2, height / 2 - p.y, 0);
    const hoveredScale = isHovered ? 1.18 : 1;
    groupRef.current.scale.setScalar(hoveredScale);
  });

  const Mesh = marker.type === 'hotel' ? HouseMesh : PinMesh;

  return (
    <group ref={groupRef}>
      <Mesh color={marker.color} />
      <Html
        position={[0, marker.type === 'hotel' ? 24 : 28, 0]}
        center
        zIndexRange={[100, 0]}
        wrapperClass={styles.htmlWrap}
        distanceFactor={undefined}
      >
        <button
          type="button"
          className={`${styles.badge} ${
            marker.type === 'hotel' ? styles.badgeHotel : styles.badgeStop
          } ${isHovered ? styles.badgeHovered : ''}`}
          style={{ ['--accent' as 'color']: marker.color }}
          onPointerEnter={() => setHoveredStopId(marker.id)}
          onPointerLeave={() => setHoveredStopId(null)}
          onFocus={() => setHoveredStopId(marker.id)}
          onBlur={() => setHoveredStopId(null)}
          onClick={() =>
            setHoveredStopId(isHovered ? null : marker.id)
          }
          aria-label={`${marker.fullName} — ${marker.note}`}
        >
          {marker.type === 'hotel' ? (
            <HotelGlyph />
          ) : (
            <span className={styles.badgeNumber}>{marker.label}</span>
          )}
        </button>
        {isHovered && (
          <div className={styles.card} role="tooltip">
            <div className={styles.cardEyebrow}>
              {marker.type === 'hotel' ? 'Stay' : `Day ${marker.dayNumber}`}
            </div>
            <div className={styles.cardTitle}>{marker.fullName}</div>
            <div className={styles.cardNote}>{marker.note}</div>
          </div>
        )}
      </Html>
    </group>
  );
}

function PinMesh({ color }: { color: string }) {
  const resolved = resolveColor(color);
  return (
    <group rotation={[-0.25, 0, 0]}>
      <mesh position={[0, -2, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[10, 24]} />
        <meshBasicMaterial color="#1c2733" opacity={0.18} transparent />
      </mesh>
      <mesh position={[0, -10, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[4, 20, 18]} />
        <meshStandardMaterial color={resolved} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 6, 0]}>
        <sphereGeometry args={[10, 28, 28]} />
        <meshStandardMaterial color={resolved} roughness={0.45} metalness={0.05} />
      </mesh>
      <mesh position={[0, 6, 9]}>
        <circleGeometry args={[5, 24]} />
        <meshBasicMaterial color="#faf6ec" />
      </mesh>
    </group>
  );
}

function HouseMesh({ color }: { color: string }) {
  const resolved = resolveColor(color);
  return (
    <group rotation={[-0.25, 0, 0]}>
      <mesh position={[0, -4, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[12, 24]} />
        <meshBasicMaterial color="#1c2733" opacity={0.2} transparent />
      </mesh>
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[14, 12, 12]} />
        <meshStandardMaterial color="#faf6ec" roughness={0.7} />
      </mesh>
      <mesh position={[0, 14, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[10.5, 8, 4]} />
        <meshStandardMaterial color={resolved} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2, 6.05]}>
        <planeGeometry args={[3, 4]} />
        <meshBasicMaterial color={resolved} />
      </mesh>
    </group>
  );
}

function HotelGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21V9l9-6 9 6v12" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}

const DAY_VAR_FALLBACK: Record<string, string> = {
  '--day-1': '#c0623d',
  '--day-2': '#d98b4f',
  '--day-3': '#b56b8c',
  '--day-4': '#1d4d6b',
  '--day-5': '#5a8a7d',
  '--day-6': '#c5995a',
  '--day-7': '#8a4a2d',
  '--day-8': '#3a6b86',
};

/** Three's `Color` can't parse `var(--day-1)`, so resolve it ourselves. */
function resolveColor(input: string): string {
  const match = input.match(/var\((--[a-z0-9-]+)\)/i);
  if (!match) return input;
  if (typeof window !== 'undefined') {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue(match[1])
      .trim();
    if (value) return value;
  }
  return DAY_VAR_FALLBACK[match[1]] ?? '#c0623d';
}
