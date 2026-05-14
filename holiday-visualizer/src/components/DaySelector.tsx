import { forwardRef, useEffect, useRef } from 'react';
import { TRIP } from '../data/trip';
import { useTripStore } from '../store/useTripStore';
import type { DaySelection } from '../types';
import styles from './DaySelector.module.css';

const formatDayLabel = (date: string): string => {
  const d = new Date(date);
  return `${d.getDate()}.${d.getMonth() + 1}`;
};

export function DaySelector() {
  const selectedDay = useTripStore(s => s.selectedDay);
  const setSelectedDay = useTripStore(s => s.setSelectedDay);
  const railRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeRef.current || !railRef.current) return;
    activeRef.current.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedDay]);

  const onSelect = (sel: DaySelection) => setSelectedDay(sel);

  return (
    <div
      className={styles.rail}
      ref={railRef}
      role="tablist"
      aria-label="Trip days"
    >
      <Pill
        active={selectedDay === 'all'}
        onClick={() => onSelect('all')}
        ref={selectedDay === 'all' ? activeRef : undefined}
        kicker="The whole"
        title="Trip"
      />
      {TRIP.map(day => (
        <Pill
          key={day.number}
          active={selectedDay === day.number}
          onClick={() => onSelect(day.number)}
          ref={selectedDay === day.number ? activeRef : undefined}
          kicker={`Day ${day.number}`}
          title={day.title}
          subtitle={formatDayLabel(day.date)}
          accent={day.color}
        />
      ))}
    </div>
  );
}

interface PillProps {
  active: boolean;
  onClick: () => void;
  kicker: string;
  title: string;
  subtitle?: string;
  accent?: string;
}

const Pill = forwardRef<HTMLButtonElement, PillProps>(function Pill(
  { active, onClick, kicker, title, subtitle, accent },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`${styles.pill} ${active ? styles.pillActive : ''}`}
      style={
        accent
          ? ({ ['--accent' as 'color']: accent } as React.CSSProperties)
          : undefined
      }
    >
      <span className={styles.kicker}>{kicker}</span>
      <span className={styles.title}>{title}</span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </button>
  );
});
