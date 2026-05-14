export type StopType =
  | 'hotel'
  | 'beach'
  | 'city'
  | 'food'
  | 'view'
  | 'hike'
  | 'site';

export interface Stop {
  name: string;
  lat: number;
  lng: number;
  type: StopType;
  note: string;
}

export interface Hotel {
  name: string;
  lat: number;
  lng: number;
  note?: string;
}

export interface Day {
  /** Sequential day number, 1-based. */
  number: number;
  /** ISO date, e.g. '2026-07-17'. */
  date: string;
  title: string;
  /** Day accent color (hex). */
  color: string;
  hotel: Hotel;
  stops: Stop[];
}

export type DaySelection = number | 'all';
