import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrthographicCamera } from '@react-three/drei';
import * as THREE from 'three';
import { MapContext, useMap } from '../lib/MapContext';
import { useTripStore, stopId } from '../store/useTripStore';
import { TRIP } from '../data/trip';
import type { Day, Stop, Hotel, StopType } from '../types';
import styles from './MarkerOverlay.module.css';

/**
 * 3D pin overlay synced to the MapLibre camera.
 *
 * Chosen for speed of implementation:
 *   - A full-screen R3F <Canvas> floats above the MapLibre canvas.
 *   - An orthographic camera maps directly to CSS pixel coords; each
 *     marker is a 3D group positioned via `map.project([lng, lat])`
 *     every frame.
 *   - Marker geometry is real Three.js: a tilted spike with a
 *     type-specific head (parasol, mountain, column, building cluster,
 *     boat, parasol, etc.) — see `HeadIcon`.
 *   - The label badge + hover card is HTML, via drei `<Html>`, anchored
 *     to the same group. Canvas itself has `pointer-events: none`; only
 *     the `<Html>` badge sets `pointer-events: auto`, so map gestures
 *     pass through everywhere except on badges.
 *
 * Trade-off: pins stay screen-upright; they don't tilt with the map's
 * pitch. Upgrade path: switch to a perspective camera whose projection
 * mirrors MapLibre's MVP matrix, or render as a custom MapLibre layer.
 */

interface Marker {
  id: string;
  lng: number;
  lat: number;
  label: string;
  /** Coarse: hotel marker vs. stop marker. */
  role: 'stop' | 'hotel';
  /** Fine: drives which 3D head icon renders. */
  stopType: StopType;
  color: string;
  numberInDay?: number;
  dayNumber: number;
  note: string;
  fullName: string;
  reservation?: boolean;
}

function markersForSelection(
  days: Day[],
  selected: number | 'all',
): Marker[] {
  const out: Marker[] = [];
  const includeDay = (day: Day) =>
    selected === 'all' || day.number === selected;
  for (const day of days) {
    if (!includeDay(day)) continue;
    if (day.hotel) addHotelMarker(out, day.hotel, day);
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
    role: 'hotel',
    stopType: 'hotel',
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
    role: stop.type === 'hotel' ? 'hotel' : 'stop',
    stopType: stop.type,
    color: day.color,
    numberInDay: index + 1,
    dayNumber: day.number,
    reservation: stop.reservation,
  });
}

function dedupeByLocation(markers: Marker[]): Marker[] {
  const seen = new Map<string, Marker>();
  for (const m of markers) {
    const key = `${m.lng.toFixed(5)},${m.lat.toFixed(5)}`;
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, m);
      continue;
    }
    if (m.role === 'hotel' && existing.role !== 'hotel') {
      seen.set(key, {
        ...existing,
        role: 'hotel',
        stopType: 'hotel',
        fullName: m.fullName,
      });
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
            intensity={0.95}
            color="#fff4dc"
          />
          <directionalLight
            position={[-300, 100, 200]}
            intensity={0.35}
            color="#cfe2ec"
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
    groupRef.current.scale.setScalar(isHovered ? 1.18 : 1);
  });

  return (
    <group ref={groupRef}>
      {marker.role === 'hotel' ? (
        <HouseMesh color={marker.color} />
      ) : (
        <StopPin color={marker.color} type={marker.stopType} />
      )}
      <Html
        position={[0, marker.role === 'hotel' ? 26 : 30, 0]}
        center
        zIndexRange={[100, 0]}
        wrapperClass={styles.htmlWrap}
        distanceFactor={undefined}
      >
        <button
          type="button"
          className={`${styles.badge} ${
            marker.role === 'hotel' ? styles.badgeHotel : styles.badgeStop
          } ${isHovered ? styles.badgeHovered : ''}`}
          style={{ ['--accent' as 'color']: marker.color }}
          onPointerEnter={() => setHoveredStopId(marker.id)}
          onPointerLeave={() => setHoveredStopId(null)}
          onFocus={() => setHoveredStopId(marker.id)}
          onBlur={() => setHoveredStopId(null)}
          onClick={() => setHoveredStopId(isHovered ? null : marker.id)}
          aria-label={`${marker.fullName} — ${marker.note}`}
        >
          {marker.role === 'hotel' ? (
            <HotelGlyph />
          ) : (
            <span className={styles.badgeNumber}>{marker.label}</span>
          )}
          {marker.reservation && (
            <span
              className={styles.reservation}
              title="Reservation required"
            >
              !
            </span>
          )}
        </button>
        {isHovered && (
          <div className={styles.card} role="tooltip">
            <div className={styles.cardEyebrow}>
              {marker.role === 'hotel' ? 'Stay' : `Day ${marker.dayNumber}`}
              {marker.reservation && (
                <span className={styles.cardFlag}>Reservation</span>
              )}
            </div>
            <div className={styles.cardTitle}>{marker.fullName}</div>
            <div className={styles.cardNote}>{marker.note}</div>
          </div>
        )}
      </Html>
    </group>
  );
}

/* ------------------------ 3D pin (stops) ------------------------ */

function StopPin({ color, type }: { color: string; type: StopType }) {
  return (
    <group rotation={[-0.25, 0, 0]}>
      <mesh position={[0, -2, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[11, 24]} />
        <meshBasicMaterial color="#1c2733" opacity={0.18} transparent />
      </mesh>
      <mesh position={[0, -10, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[3, 16, 18]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.04} />
      </mesh>
      <group position={[0, 8, 0]}>
        <HeadIcon type={type} color={color} />
      </group>
    </group>
  );
}

function HouseMesh({ color }: { color: string }) {
  return (
    <group rotation={[-0.25, 0, 0]}>
      <mesh position={[0, -4, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[13, 24]} />
        <meshBasicMaterial color="#1c2733" opacity={0.22} transparent />
      </mesh>
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[14, 12, 12]} />
        <meshStandardMaterial color="#faf6ec" roughness={0.7} />
      </mesh>
      <mesh position={[0, 14, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[10.5, 8, 4]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2, 6.05]}>
        <planeGeometry args={[3, 4]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/* ----------------------- type-specific heads ----------------------- */

function HeadIcon({ type, color }: { type: StopType; color: string }) {
  switch (type) {
    case 'beach':
      return <ParasolIcon color={color} />;
    case 'view':
      return <MountainIcon color={color} />;
    case 'site':
      return <ColumnIcon color={color} />;
    case 'city':
      return <CityIcon color={color} />;
    case 'food':
      return <CupIcon color={color} />;
    case 'boat':
      return <BoatIcon color={color} />;
    case 'airport':
      return <PlaneIcon color={color} />;
    case 'hike':
      return <TentIcon color={color} />;
    default:
      return <DefaultHead color={color} />;
  }
}

function DefaultHead({ color }: { color: string }) {
  return (
    <mesh>
      <sphereGeometry args={[8, 24, 24]} />
      <meshStandardMaterial color={color} roughness={0.45} />
    </mesh>
  );
}

function ParasolIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, -6, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 14, 8]} />
        <meshStandardMaterial color="#1c2733" />
      </mesh>
      <mesh position={[0, 3, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[11, 5, 24, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.4, 0]}>
        <sphereGeometry args={[1.1, 12, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function MountainIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[9, 18, 4]} />
        <meshStandardMaterial color={color} roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, 6, 0]}>
        <coneGeometry args={[3, 5, 4]} />
        <meshStandardMaterial color="#faf6ec" flatShading />
      </mesh>
    </group>
  );
}

function ColumnIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, -7, 0]}>
        <boxGeometry args={[11, 2.2, 7]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-3, 0, 0]}>
        <cylinderGeometry args={[1.7, 1.7, 12, 14]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
      <mesh position={[3, 0, 0]}>
        <cylinderGeometry args={[1.7, 1.7, 12, 14]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
      <mesh position={[0, 7.5, 0]}>
        <boxGeometry args={[12, 2.2, 7]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 11, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[7.5, 3.5, 3]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
    </group>
  );
}

function CityIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[-5, -2, 0]}>
        <boxGeometry args={[5, 12, 5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[5, 18, 5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[5, -3, 0]}>
        <boxGeometry args={[5, 10, 5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 11, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[4, 4, 4]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
    </group>
  );
}

function CupIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, -5, 0]}>
        <cylinderGeometry args={[8, 8, 1.6, 24]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[5.5, 4, 8, 18]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[5.7, 5.7, 0.6, 18]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
    </group>
  );
}

function BoatIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry
          args={[3.6, 5.4, 14, 16, 1, false, 0, Math.PI]}
        />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 14, 8]} />
        <meshStandardMaterial color="#1c2733" />
      </mesh>
      <mesh position={[3, 4, 0]}>
        <planeGeometry args={[6.5, 10]} />
        <meshStandardMaterial color="#faf6ec" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function PlaneIcon({ color }: { color: string }) {
  return (
    <group rotation={[0, 0, Math.PI / 8]}>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.4, 1.4, 16, 14]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-1, 0, 0]}>
        <boxGeometry args={[16, 0.8, 4]} />
        <meshStandardMaterial color="#faf6ec" />
      </mesh>
      <mesh position={[-6, 1.5, 0]}>
        <boxGeometry args={[3, 4, 0.6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[6.5, 0, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <coneGeometry args={[1.8, 4, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function TentIcon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[8, 14, 3]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, -1, 4.1]}>
        <planeGeometry args={[3, 6]} />
        <meshBasicMaterial color="#1c2733" />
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
