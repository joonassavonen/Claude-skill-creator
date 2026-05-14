import type { StyleSpecification } from 'maplibre-gl';

/**
 * Custom warm-Mediterranean map style.
 *
 * - Vector tiles: OpenFreeMap public CDN (no API key, OpenMapTiles schema)
 * - Glyphs: OpenFreeMap glyph endpoint (Noto Sans family)
 * - DEM: AWS public Terrarium tiles, used for both `hillshade` and 3D
 *   terrain (wired via `map.setTerrain` in MapView, not here)
 *
 * The palette intentionally avoids the default Mapbox/MapLibre blue and
 * leans on the CSS custom properties defined in `global.css`. Inspiration:
 * Stamen Watercolor, vintage travel posters.
 */

const PAPER = '#faf6ec';
const CREAM = '#f5ecd9';
const SAND = '#e8d8b5';
const SAND_DEEP = '#d8c294';
const SEA = '#1d4d6b';
const SEA_DEEP = '#102f44';
const TERRA = '#c0623d';
const TERRA_DEEP = '#934223';
const OLIVE_GREEN = '#6e7a4b';
const INK = '#1c2733';
const INK_SOFT = '#44525f';

export const VECTOR_TILES_URL = 'https://tiles.openfreemap.org/planet';
export const GLYPHS_URL =
  'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
export const DEM_TILES_URL =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

export const buildMapStyle = (): StyleSpecification => ({
  version: 8,
  name: 'Mediterranean Paper',
  glyphs: GLYPHS_URL,
  sources: {
    omt: {
      type: 'vector',
      url: VECTOR_TILES_URL,
    },
    'terrain-dem': {
      type: 'raster-dem',
      tiles: [DEM_TILES_URL],
      tileSize: 256,
      encoding: 'terrarium',
      maxzoom: 15,
      attribution:
        '<a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a>',
    },
  },
  sky: {
    'sky-color': '#dfe9f0',
    'horizon-color': '#f1e5cf',
    'fog-color': '#f4e9d2',
    'sky-horizon-blend': 0.6,
    'horizon-fog-blend': 0.5,
    'fog-ground-blend': 0.2,
  },
  light: {
    anchor: 'viewport',
    color: '#fff4dc',
    intensity: 0.45,
    position: [1.5, 90, 60],
  },
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': PAPER },
    },
    {
      id: 'landcover-sand',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'sand'],
      paint: { 'fill-color': SAND_DEEP, 'fill-opacity': 0.8 },
    },
    {
      id: 'landcover-wood',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wood'],
      paint: { 'fill-color': OLIVE_GREEN, 'fill-opacity': 0.25 },
    },
    {
      id: 'landcover-grass',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'grass'],
      paint: { 'fill-color': OLIVE_GREEN, 'fill-opacity': 0.15 },
    },
    {
      id: 'landuse-park',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: ['==', ['get', 'class'], 'park'],
      paint: { 'fill-color': OLIVE_GREEN, 'fill-opacity': 0.2 },
    },
    {
      id: 'landuse-urban',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['residential', 'suburb', 'neighbourhood', 'industrial']],
      ],
      paint: { 'fill-color': CREAM, 'fill-opacity': 0.9 },
    },
    {
      id: 'hillshade',
      type: 'hillshade',
      source: 'terrain-dem',
      paint: {
        'hillshade-shadow-color': '#7a4528',
        'hillshade-highlight-color': '#fff4dc',
        'hillshade-accent-color': '#caa37a',
        'hillshade-exaggeration': 0.45,
      },
    },
    {
      id: 'water',
      type: 'fill',
      source: 'omt',
      'source-layer': 'water',
      filter: ['!=', ['get', 'intermittent'], 1],
      paint: { 'fill-color': SEA, 'fill-opacity': 0.92 },
    },
    {
      id: 'water-intermittent',
      type: 'fill',
      source: 'omt',
      'source-layer': 'water',
      filter: ['==', ['get', 'intermittent'], 1],
      paint: { 'fill-color': SEA, 'fill-opacity': 0.4 },
    },
    {
      id: 'waterway',
      type: 'line',
      source: 'omt',
      'source-layer': 'waterway',
      paint: {
        'line-color': SEA_DEEP,
        'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.3, 14, 1.5],
        'line-opacity': 0.7,
      },
    },
    {
      id: 'road-minor',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['minor', 'service', 'track']],
      ],
      minzoom: 11,
      paint: {
        'line-color': TERRA,
        'line-opacity': 0.35,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.4, 16, 1.6],
      },
    },
    {
      id: 'road-secondary',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['secondary', 'tertiary']],
      ],
      paint: {
        'line-color': TERRA,
        'line-opacity': 0.55,
        'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.4, 16, 2.5],
      },
    },
    {
      id: 'road-primary',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['primary', 'trunk', 'motorway']],
      ],
      paint: {
        'line-color': TERRA_DEEP,
        'line-opacity': 0.75,
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.4, 16, 3.5],
      },
    },
    {
      id: 'boundary-country',
      type: 'line',
      source: 'omt',
      'source-layer': 'boundary',
      filter: ['==', ['get', 'admin_level'], 2],
      paint: {
        'line-color': INK_SOFT,
        'line-opacity': 0.25,
        'line-dasharray': [3, 2],
        'line-width': 0.8,
      },
    },
    {
      id: 'place-village',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      filter: [
        'in',
        ['get', 'class'],
        ['literal', ['village', 'suburb', 'hamlet']],
      ],
      minzoom: 10,
      layout: {
        'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Italic'],
        'text-size': 11,
        'text-letter-spacing': 0.05,
      },
      paint: {
        'text-color': INK_SOFT,
        'text-halo-color': PAPER,
        'text-halo-width': 1.2,
      },
    },
    {
      id: 'place-town',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      filter: ['==', ['get', 'class'], 'town'],
      layout: {
        'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 13,
        'text-letter-spacing': 0.04,
        'text-transform': 'uppercase',
      },
      paint: {
        'text-color': INK,
        'text-halo-color': PAPER,
        'text-halo-width': 1.4,
      },
    },
    {
      id: 'place-city',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      filter: ['==', ['get', 'class'], 'city'],
      layout: {
        'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 16,
        'text-letter-spacing': 0.08,
        'text-transform': 'uppercase',
      },
      paint: {
        'text-color': INK,
        'text-halo-color': PAPER,
        'text-halo-width': 1.6,
      },
    },
    {
      id: 'building-3d',
      type: 'fill-extrusion',
      source: 'omt',
      'source-layer': 'building',
      minzoom: 13.5,
      paint: {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'render_height'], 8],
          0,
          '#efe1c4',
          20,
          '#e6cfa4',
          50,
          '#d8b07a',
        ],
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          13.5,
          0,
          15,
          ['coalesce', ['get', 'render_height'], 6],
        ],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.92,
        'fill-extrusion-vertical-gradient': true,
      },
    },
    {
      id: 'water-label',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'water_name',
      minzoom: 4,
      layout: {
        'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Italic'],
        'text-size': 13,
        'text-letter-spacing': 0.18,
      },
      paint: {
        'text-color': '#cfe2ec',
        'text-halo-color': SEA_DEEP,
        'text-halo-width': 1,
      },
    },
  ],
});

export const PALETTE = {
  PAPER,
  CREAM,
  SAND,
  SAND_DEEP,
  SEA,
  SEA_DEEP,
  TERRA,
  TERRA_DEEP,
  OLIVE_GREEN,
  INK,
  INK_SOFT,
} as const;
