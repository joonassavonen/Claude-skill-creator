export type StopType =
  | 'hotel'
  | 'beach'
  | 'city'
  | 'food'
  | 'view'
  | 'hike'
  | 'site'
  | 'boat'
  | 'airport';

export interface Stop {
  name: string;
  lat: number;
  lng: number;
  type: StopType;
  note: string;
  /** Optional flag for stops that need an advance reservation. */
  reservation?: boolean;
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
  /** ISO date, e.g. '2026-07-18'. */
  date: string;
  title: string;
  /** Day accent color, hex. */
  color: string;
  /** Where you sleep that night. `null` on the final departure day. */
  hotel: Hotel | null;
  stops: Stop[];
}

export type DaySelection = number | 'all';
