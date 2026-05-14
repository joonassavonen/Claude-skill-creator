import { create } from 'zustand';
import type { DaySelection } from '../types';

interface TripState {
  selectedDay: DaySelection;
  hoveredStopId: string | null;
  setSelectedDay: (d: DaySelection) => void;
  setHoveredStopId: (id: string | null) => void;
}

/**
 * Single source of truth for which day is selected and which marker
 * is being hovered/tapped. Map, day selector, and bottom sheet all
 * subscribe to this — keeps the components decoupled.
 */
export const useTripStore = create<TripState>(set => ({
  selectedDay: 'all',
  hoveredStopId: null,
  setSelectedDay: selectedDay => set({ selectedDay }),
  setHoveredStopId: hoveredStopId => set({ hoveredStopId }),
}));

export const stopId = (dayNumber: number, stopIndex: number): string =>
  `d${dayNumber}-s${stopIndex}`;
