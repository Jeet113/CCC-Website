import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, Ticket, ArrowUpRight } from 'lucide-react';
import { getEventImage } from '../../config/assets';
import { cn } from '../../utils/helpers';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { getEventStatusStyle } from './eventStatus';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

function splitDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return {
    day: String(d).padStart(2, '0'),
    month: MONTH_SHORT[(m || 1) - 1] || '',
  };
}

/**
 * 2-Column Split below the Spotlight:
 * Left: compact scrollable list of upcoming events.
 * Right: sticky dark editorial preview card updated on hover, focus, or click.
 */
export default function EventInteractiveSplit({ events, onSelect }) {
  const [activeId, setActiveId] = useState(events[0]?.id ?? null);

  useEffect(() => {
    if (events.length > 0 && !events.some((e) => e.id === activeId)) {
      setActiveId(events[0].id);
    }
  }, [events, activeId]);

  if (!events.length) return null;

  const activeEvent = events.find((e) => e.id === activeId) || events[0];
  const activeStatus = getEventStatusStyle(activeEvent.status);

  return (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Compact Scrollable Event List */}
      <div
        className="lg:col-span-5 lg:max-h-[540px] lg:overflow-y-auto lg:pr-2 space-y-2.5"
        role="listbox"
        aria-label="Upcoming events list"
      >
        {events.map((ev) => {
          const isActive = ev.id === activeEvent.id;
          const dateParts = splitDate(ev.date);
          const statusStyle = getEventStatusStyle(ev.status);

          return (
            <button
              key={ev.id}
              type="button"
              role="option"
              aria-selected={isActive}
              onMouseEnter={() => setActiveId(ev.id)}
              onFocus={() => setActiveId(ev.id)}
              onClick={() => {
                if (isActive) {
                  onSelect?.(ev);
                } else {
                  setActiveId(ev.id);
                }
              }}
              className={cn(
                'group relative w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors duration-200 flex items-start gap-4 overflow-hidden',
                isActive
                  ? 'bg-[#140E21] text-white border-[#140E21] shadow-[0_14px_32px_rgba(20,14,33,0.16)]'
                  : 'bg-white text-charcoal border-forest/12 hover:border-forest/35'
              )}
            >
              {/* Crisp orange active edge indicator */}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-0 top-0 bottom-0 w-1 transition-colors duration-200',
                  isActive ? 'bg-coral' : 'bg-transparent'
                )}
              />

              {/* Date Block */}
              <div
                className={cn(
                  'shrink-0 w-12 text-center pr-3 border-r',
                  isActive ? 'border-white/15' : 'border-line'
                )}
              >
                <span
                  className={cn(
                    'block font-serif text-xl leading-none tabular-nums',
                    isActive ? 'text-[#FFB96D]' : 'text-forest-dark'
                  )}
                >
                  {dateParts.day}
                </span>
                <span
                  className={cn(
                    'block mt-1 font-mono text-[9.5px] tracking-[0.16em]',
                    isActive ? 'text-white/60' : 'text-muted'
                  )}
                >
                  {dateParts.month}
                </span>
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    className={cn(
                      'inline-block w-2 h-2 rounded-full shrink-0',
                      statusStyle.dot
                    )}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'font-mono text-[9.5px] uppercase tracking-[0.16em]',
                      isActive ? 'text-white/70' : 'text-forest'
                    )}
                  >
                    {ev.category}
                  </span>
                  <span
                    className={cn(
                      'text-[9px] uppercase tracking-[0.12em]',
                      isActive ? 'text-[#FFB96D]' : 'text-muted'
                    )}
                  >
                    · {ev.status}
                  </span>
                </div>

                <h4
                  className={cn(
                    'font-serif text-[1.02rem] leading-snug',
                    isActive ? 'text-white' : 'text-forest-dark'
                  )}
                >
                  {ev.title}
                </h4>

                <p
                  className={cn(
                    'mt-1 text-[11px] flex items-center gap-1 truncate',
                    isActive ? 'text-white/55' : 'text-muted'
                  )}
                >
                  <MapPin className="w-3 h-3 text-coral shrink-0" />
                  <span className="truncate">{ev.location}</span>
                </p>
              </div>

              {/* Quick action arrow */}
              <span
                className={cn(
                  'shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-1 transition-colors',
                  isActive
                    ? 'bg-coral text-white'
                    : 'bg-sand-light text-forest-dark group-hover:bg-forest group-hover:text-white'
                )}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}

        <p className="pt-1.5 px-1 text-[10.5px] text-muted hidden lg:block">
          Hover or focus any event to update the preview. Click the active row to open full details.
        </p>
      </div>

      {/* Right Column: Sticky Live Preview Card */}
      <div className="lg:col-span-7 lg:sticky lg:top-24">
        <div className="rounded-3xl bg-[#140E21] text-white border border-white/[0.12] overflow-hidden shadow-[0_22px_50px_rgba(11,0,38,0.16)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEvent.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              {/* Photo Header */}
              <div className="relative aspect-[16/9] max-h-[270px] w-full overflow-hidden border-b border-white/[0.12]">
                <ImagePlaceholder
                  src={getEventImage(activeEvent.imageKey)}
                  alt={activeEvent.title}
                  label={activeEvent.category}
                  className="w-full h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20,14,33,0.12) 0%, rgba(20,14,33,0.82) 100%)',
                  }}
                />

                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'px-2.5 py-0.5 rounded-full text-[9.5px] uppercase tracking-[0.14em]',
                      activeStatus.featuredBadge
                    )}
                  >
                    {activeEvent.status}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-[9.5px] uppercase tracking-[0.14em]">
                    {activeEvent.category}
                  </span>
                </div>

                {typeof activeEvent.seatsLeft === 'number' &&
                  activeEvent.seatsLeft > 0 && (
                    <span className="absolute bottom-3.5 right-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFB96D]">
                      {activeEvent.seatsLeft} Seats Left
                    </span>
                  )}
              </div>

              {/* Body */}
              <div className="p-6 sm:p-7 space-y-5">
                <div>
                  <h3 className="font-serif font-light text-2xl sm:text-[1.7rem] leading-[1.2] text-white">
                    {activeEvent.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-[13.5px] leading-[1.68] text-[#B9B4C7]">
                    {activeEvent.summary}
                  </p>
                </div>

                {/* Hairline Metadata Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4 border-y border-white/[0.12] text-xs text-white/80">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
                    <span className="tabular-nums">{activeEvent.displayDate}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
                    <span>{activeEvent.time}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
                    <span className="truncate">{activeEvent.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
                    <span>{activeEvent.fee}</span>
                  </span>
                </div>

                {/* Highlights Peek */}
                {activeEvent.highlights?.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-[#C7C2D4]">
                    {activeEvent.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-coral shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                    Phase 1 Demo Event
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelect?.(activeEvent)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-coral text-white font-semibold px-5 py-2.5 text-[10.5px] uppercase tracking-[0.12em] hover:bg-coral-dark transition-colors"
                  >
                    <span>Open Details &amp; RSVP</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
