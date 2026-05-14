import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useAnimate, type PanInfo } from 'framer-motion';
import { TRIP } from '../data/trip';
import { useTripStore } from '../store/useTripStore';
import { DaySelector } from './DaySelector';
import styles from './BottomSheet.module.css';

const COLLAPSED_HEIGHT = 168;
const EXPANDED_RATIO = 0.78;
const HANDLE_THRESHOLD = 28;

function formatLongDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
}

export function BottomSheet() {
  const selectedDay = useTripStore(s => s.selectedDay);
  const [expanded, setExpanded] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scope, animate] = useAnimate();
  const y = useMotionValue(0);

  useEffect(() => {
    const measure = () => {
      const h = window.innerHeight * EXPANDED_RATIO;
      setSheetHeight(h);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const collapsedY = sheetHeight - COLLAPSED_HEIGHT;

  useEffect(() => {
    if (!sheetHeight) return;
    animate(
      scope.current,
      { y: expanded ? 0 : collapsedY },
      { type: 'spring', stiffness: 220, damping: 28, mass: 0.9 },
    );
  }, [expanded, sheetHeight, collapsedY, animate, scope]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const distance = info.offset.y;
    const velocity = info.velocity.y;
    if (expanded) {
      if (distance > HANDLE_THRESHOLD || velocity > 350) setExpanded(false);
      else animate(scope.current, { y: 0 }, { type: 'spring', stiffness: 240, damping: 28 });
    } else {
      if (distance < -HANDLE_THRESHOLD || velocity < -350) setExpanded(true);
      else
        animate(
          scope.current,
          { y: collapsedY },
          { type: 'spring', stiffness: 240, damping: 28 },
        );
    }
  };

  const day = useMemo(() => {
    if (selectedDay === 'all') return null;
    return TRIP.find(d => d.number === selectedDay) ?? null;
  }, [selectedDay]);

  return (
    <div className={styles.layer} ref={containerRef} aria-hidden={false}>
      <motion.div
        ref={scope}
        className={styles.sheet}
        style={{ y, height: sheetHeight }}
        drag="y"
        dragConstraints={{ top: 0, bottom: collapsedY }}
        dragElastic={{ top: 0.08, bottom: 0.18 }}
        dragMomentum={false}
        onDragEnd={onDragEnd}
      >
        <button
          type="button"
          className={styles.handleArea}
          onClick={() => setExpanded(e => !e)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse trip details' : 'Expand trip details'}
        >
          <span className={styles.handle} />
        </button>

        <div className={styles.headline}>
          {day ? (
            <>
              <div className={styles.eyebrow}>
                Day {day.number} · {formatLongDate(day.date)}
              </div>
              <h2 className={styles.title}>{day.title}</h2>
            </>
          ) : (
            <>
              <div className={styles.eyebrow}>
                17 – 25 July 2026 · 3 travellers
              </div>
              <h2 className={styles.title}>Sardinia, eight days</h2>
            </>
          )}
        </div>

        <div className={styles.selectorWrap}>
          <DaySelector />
        </div>

        <div className={styles.scroll}>
          {day ? <DayProgram dayNumber={day.number} /> : <TripOverview />}
        </div>
      </motion.div>
    </div>
  );
}

function DayProgram({ dayNumber }: { dayNumber: number }) {
  const day = TRIP.find(d => d.number === dayNumber);
  if (!day) return null;
  return (
    <article className={styles.program}>
      {day.hotel ? (
        <section className={styles.section}>
          <header className={styles.sectionHead}>
            <span className={styles.sectionKicker}>Stay</span>
            <h3 className={styles.sectionTitle}>{day.hotel.name}</h3>
          </header>
          {day.hotel.note && <p className={styles.note}>{day.hotel.note}</p>}
        </section>
      ) : (
        <section className={styles.section}>
          <header className={styles.sectionHead}>
            <span className={styles.sectionKicker}>Departure</span>
            <h3 className={styles.sectionTitle}>Cagliari Elmas</h3>
          </header>
          <p className={styles.note}>Last leg — no overnight stay.</p>
        </section>
      )}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <span className={styles.sectionKicker}>Program</span>
        </header>
        <ol className={styles.stops}>
          {day.stops.map((s, i) => (
            <li key={`${s.name}-${i}`} className={styles.stop}>
              <span
                className={styles.stopBullet}
                style={
                  { ['--accent' as 'color']: day.color } as React.CSSProperties
                }
              >
                {i + 1}
              </span>
              <div className={styles.stopBody}>
                <div className={styles.stopName}>
                  {s.name}
                  {s.reservation && (
                    <span className={styles.stopFlag}>Reservation</span>
                  )}
                </div>
                <div className={styles.stopType}>{s.type}</div>
                <p className={styles.stopNote}>{s.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

function TripOverview() {
  return (
    <article className={styles.program}>
      <p className={styles.lede}>
        Eight days threading the island — Cagliari and its old town,
        the Golfo di Orosei by boat, the granite Maddalena archipelago,
        the Catalan-Sardinian quarters of Alghero, and the southern
        dunes of Chia before flying home.
      </p>
      <ol className={styles.overview}>
        {TRIP.map(day => (
          <li key={day.number} className={styles.overviewItem}>
            <span
              className={styles.overviewMark}
              style={
                { ['--accent' as 'color']: day.color } as React.CSSProperties
              }
            >
              {day.number}
            </span>
            <div>
              <div className={styles.overviewTitle}>{day.title}</div>
              <div className={styles.overviewDate}>{formatLongDate(day.date)}</div>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
