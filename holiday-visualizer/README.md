# Holiday Visualizer

Interactive 3D holiday visualizer. First trip: **Sardinia, 17–25 July 2026**.
The architecture supports adding more trips later — for now there's one,
hard-coded in `src/data/trip.ts`.

## Run

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

## Stack

- **Vite + React 18 + TypeScript** (strict mode)
- **MapLibre GL JS** with 3D terrain (AWS Terrarium DEM tiles), 3D
  building extrusion in towns, and a custom warm-Mediterranean style
  on top of OpenFreeMap vector tiles
- **GeoJSON drive routes** rendered as a dashed line layer that
  switches with the selected day
- **@react-three/fiber + drei** for the 3D pin overlay on a separate
  full-screen canvas, with per-type pin heads (parasol for beaches,
  mountain for viewpoints, mini buildings for cities, columns for
  ruins, boat for boat days, etc.)
- **zustand** for selected-day state
- **framer-motion** for the mobile bottom sheet

## Design choices

**Map ↔ R3F sync.** The pin overlay is a separate full-screen R3F
`<Canvas>` with an orthographic camera mapped 1:1 to CSS pixels. Each
pin is a Three.js group whose position is updated every frame via
`map.project([lng, lat])`. Pin geometry (cone + sphere for stops,
box + roof for hotels) is real 3D and lit. The label badge and hover
card are HTML, attached via drei `<Html>`, with `pointer-events: auto`
only on the badge so map gestures pass through everywhere else. Pins
stay screen-upright; they don't tilt with the map's pitch. This was
the fastest reliable approach and gives the "floating editorial tag"
feel I wanted. See the comment block in `MarkerOverlay.tsx`.

**Map style.** Custom JSON style (`src/lib/mapStyle.ts`) that uses
OpenFreeMap's public vector tiles (no API key) and AWS Terrarium DEM
for both terrain and hillshade. Palette is sand/terracotta land, deep
azure water, paper-cream background — inspired by the Stamen
Watercolor style, not default Mapbox blue.

**Camera flights.** `cameraForBounds` → `flyTo` with an ease-in-out
cubic curve, ~1.2 s. Pitch and bearing differ for day-zoom vs.
whole-trip — see `CameraController.tsx`.

## File map

```
src/
  main.tsx                  React entry
  App.tsx                   Shell: map + title bar + bottom sheet
  types.ts                  Day, Stop, Hotel, DaySelection
  data/trip.ts              The Sardinia itinerary
  store/useTripStore.ts     zustand: selectedDay + hoveredStopId
  lib/
    mapStyle.ts             Custom MapLibre style + palette
    bounds.ts               Bounding-box helpers
    MapContext.ts           React context bridging MapLibre into R3F
  lib/
    route.ts                Per-day GeoJSON LineString builder
  components/
    MapView.tsx             Hosts MapLibre + R3F overlay + camera controller
    MarkerOverlay.tsx       R3F canvas with 3D pins and <Html> tooltips
    RouteLayer.tsx          GeoJSON line layer for the daily drive route
    CameraController.tsx    flyTo on selectedDay changes
    DaySelector.tsx         Day 1–8 + "All" pill row
    BottomSheet.tsx         Pull-to-expand mobile sheet / desktop side panel
```

## Sardinia coordinates

The MVP itinerary uses hand-curated coordinates suitable for camera
framing, **not** for navigation. Replace before shipping a real trip.

## Top follow-ups (after MVP)

1. **Replace hard-coded trip with a trip-loading layer.** Move `TRIP`
   to a `trips/` directory keyed by slug, expose a `useTrip(slug)`
   hook, and add a trip-picker route. Lays the ground for "multiple
   trips" cleanly.
2. **Project pins through MapLibre's matrix instead of pixel
   reprojection** so pin geometry can tilt with the map and cast
   ground shadows. Either run R3F's three.js camera off MapLibre's
   model-view-projection matrix, or render the pins as a custom
   MapLibre layer (`type: "custom"`) sharing the gl context.
3. **Stylized water shader.** Replace MapLibre's flat fill with a
   noise-based paper/ink water (the watercolor mottling) — the
   biggest single lever for "editorial poster" feel.
4. **Photo galleries per stop.** Tap a pin → modal carousel. Add an
   optional `photos: string[]` to `Stop` and lazy-load.
5. **Time-of-day lighting + animated day-cycle.** Drive MapLibre's
   `light` and `sky` from a slider; sync to the trip dates so each
   day's flight lands at golden hour.
