import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { getEventStatusStyle } from './eventStatus';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function monthKey(year, month) {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

export default function EventCalendar({ events, onSelect }) {
  // Determine which months contain matching events for quick jump pills
  const eventMonths = useMemo(() => {
    const map = new Map();
    events.forEach((ev) => {
      const { year, month } = parseIsoDate(ev.date);
      const key = monthKey(year, month);
      if (!map.has(key)) {
        map.set(key, { key, year, month, count: 0 });
      }
      map.get(key).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [events]);

  // Pick initial month: first upcoming event's month, otherwise first available event month
  const defaultMonth = useMemo(() => {
    const upcoming = events
      .filter((e) => e.timeline === 'upcoming')
      .sort((a, b) => a.date.localeCompare(b.date));
    const pick = upcoming[0] || events.slice().sort((a, b) => a.date.localeCompare(b.date))[0];
    if (pick) {
      const { year, month } = parseIsoDate(pick.date);
      return { year, month };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [events]);

  const [viewMonth, setViewMonth] = useState(defaultMonth);

  // When filters change so the current month has 0 events, smoothly snap to the nearest matching month
  useEffect(() => {
    const currentKey = monthKey(viewMonth.year, viewMonth.month);
    if (events.length > 0 && !eventMonths.some((m) => m.key === currentKey)) {
      setViewMonth(defaultMonth);
    }
  }, [events, eventMonths, defaultMonth, viewMonth.year, viewMonth.month]);

  const goPrev = () => {
    setViewMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const goNext = () => {
    setViewMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  // Group events by day for the displayed month
  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((ev) => {
      const { year, month, day } = parseIsoDate(ev.date);
      if (year === viewMonth.year && month === viewMonth.month) {
        if (!map.has(day)) map.set(day, []);
        map.get(day).push(ev);
      }
    });
    return map;
  }, [events, viewMonth]);

  const monthEvents = useMemo(
    () =>
      events
        .filter((ev) => {
          const { year, month } = parseIsoDate(ev.date);
          return year === viewMonth.year && month === viewMonth.month;
        })
        .sort((a, b) => a.date.localeCompare(b.date)),
    [events, viewMonth]
  );

  // Build 35 or 42 calendar cells
  const cells = useMemo(() => {
    const firstDayWeekday = new Date(viewMonth.year, viewMonth.month, 1).getDay();
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const totalCells = Math.ceil((firstDayWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, i) => {
      const dayNumber = i - firstDayWeekday + 1;
      const inMonth = dayNumber >= 1 && dayNumber <= daysInMonth;
      return {
        key: `${viewMonth.year}-${viewMonth.month}-${i}`,
        day: inMonth ? dayNumber : null,
        items: inMonth ? eventsByDay.get(dayNumber) || [] : [],
      };
    });
  }, [viewMonth, eventsByDay]);

  const activeKey = monthKey(viewMonth.year, viewMonth.month);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="space-y-6"
    >
      {/* Calendar Card */}
      <div className="rounded-3xl bg-white border border-forest/12 shadow-[0_14px_38px_rgba(35,25,66,0.06)] overflow-hidden">
        {/* Toolbar: Month Heading + Arrows + Quick Jump Pills */}
        <div className="px-5 sm:px-7 py-5 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-sand-light/60">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous month"
                className="w-9 h-9 rounded-full border border-forest/15 bg-white text-forest-dark flex items-center justify-center hover:bg-forest hover:text-white hover:border-forest transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next month"
                className="w-9 h-9 rounded-full border border-forest/15 bg-white text-forest-dark flex items-center justify-center hover:bg-forest hover:text-white hover:border-forest transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="font-serif text-xl sm:text-2xl text-forest-dark leading-none">
                {MONTH_NAMES[viewMonth.month]}{' '}
                <span className="text-muted font-light tabular-nums">
                  {viewMonth.year}
                </span>
              </h3>
              <p className="text-[11px] text-muted mt-1 tabular-nums">
                {monthEvents.length}{' '}
                {monthEvents.length === 1 ? 'event' : 'events'} scheduled
              </p>
            </div>
          </div>

          {/* Quick Jump Month Pills */}
          {eventMonths.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <span className="text-[9.5px] uppercase tracking-[0.16em] text-muted mr-1 shrink-0">
                Active:
              </span>
              {eventMonths.map((m) => {
                const isActive = m.key === activeKey;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setViewMonth({ year: m.year, month: m.month })}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[10.5px] font-medium whitespace-nowrap transition-colors border tabular-nums',
                      isActive
                        ? 'bg-forest-dark text-white border-forest-dark'
                        : 'bg-white text-charcoal/75 border-forest/12 hover:border-forest/35 hover:text-forest-dark'
                    )}
                  >
                    {MONTH_SHORT[m.month]} {String(m.year).slice(2)}
                    <span
                      className={cn(
                        'ml-1',
                        isActive ? 'text-white/70' : 'text-muted'
                      )}
                    >
                      ({m.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-line bg-white">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted"
            >
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.slice(0, 1)}</span>
            </div>
          ))}
        </div>

        {/* Day Cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-line/70">
          {cells.map((cell) => {
            const hasEvents = cell.items.length > 0;
            return (
              <div
                key={cell.key}
                className={cn(
                  'min-h-[58px] sm:min-h-[112px] p-1.5 sm:p-2.5 flex flex-col transition-colors',
                  cell.day === null
                    ? 'bg-sand-light/35'
                    : hasEvents
                    ? 'bg-sand-light/55'
                    : 'bg-white'
                )}
              >
                {cell.day !== null && (
                  <>
                    <span
                      className={cn(
                        'text-[11px] sm:text-xs font-medium tabular-nums mb-1 sm:mb-2 self-end sm:self-start',
                        hasEvents
                          ? 'text-forest-dark font-semibold'
                          : 'text-muted/80'
                      )}
                    >
                      {cell.day}
                    </span>

                    {/* Desktop / Tablet Event Chips */}
                    <div className="hidden sm:flex flex-col gap-1.5 mt-auto">
                      {cell.items.map((ev) => {
                        const style = getEventStatusStyle(ev.status);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => onSelect?.(ev)}
                            title={`${ev.title} — ${ev.status}`}
                            className={cn(
                              'w-full text-left rounded-lg px-2 py-1.5 text-[10.5px] leading-snug font-medium transition-colors shadow-xs',
                              style.chip
                            )}
                          >
                            <span className="block truncate">{ev.title}</span>
                            <span className="block text-[9px] opacity-80 truncate">
                              {ev.category}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Mobile Status Dots */}
                    {hasEvents && (
                      <div className="flex sm:hidden flex-wrap justify-center gap-1 mt-auto pb-0.5">
                        {cell.items.map((ev) => {
                          const style = getEventStatusStyle(ev.status);
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => onSelect?.(ev)}
                              aria-label={`${ev.title} (${ev.status})`}
                              className={cn('w-2.5 h-2.5 rounded-full', style.dot)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Visual Status Legend */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-line bg-sand-light/40 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-charcoal/75">
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted">
            Status:
          </span>
          {[
            { label: 'Limited Seats', dot: 'bg-coral' },
            { label: 'Registration Open', dot: 'bg-forest' },
            { label: 'Coming Soon', dot: 'bg-forest-mid/60' },
            { label: 'Completed', dot: 'bg-slate-500' },
          ].map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span className={cn('w-2 h-2 rounded-full', item.dot)} />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Month Event List (Primary view on mobile, helpful summary below calendar on desktop) */}
      {monthEvents.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-muted">
            Events in {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
          </h4>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {monthEvents.map((ev) => {
              const style = getEventStatusStyle(ev.status);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelect?.(ev)}
                  className="group text-left bg-white border border-forest/12 hover:border-forest/30 rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[9px] uppercase tracking-[0.13em]',
                          style.badge
                        )}
                      >
                        {ev.status}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-muted tabular-nums">
                        {ev.displayDate}
                      </span>
                    </div>
                    <p className="font-serif text-base text-forest-dark group-hover:text-forest truncate">
                      {ev.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-coral shrink-0" />
                        <span>{ev.time}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-coral shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </span>
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-sand-light text-forest-dark flex items-center justify-center shrink-0 group-hover:bg-forest group-hover:text-white transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-forest/20 bg-sand-light/60 px-6 py-8 text-center">
          <p className="text-sm text-charcoal/75">
            No matching events scheduled in {MONTH_NAMES[viewMonth.month]}{' '}
            {viewMonth.year}.
          </p>
          {eventMonths.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setViewMonth({
                  year: eventMonths[0].year,
                  month: eventMonths[0].month,
                })
              }
              className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-coral-dark"
            >
              Jump to {MONTH_NAMES[eventMonths[0].month]} {eventMonths[0].year} →
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
