import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pause,
  Play,
  Ticket,
  Calendar,
} from 'lucide-react';
import { getEventImage } from '../../config/assets';
import { cn } from '../../utils/helpers';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { getEventStatusStyle } from './eventStatus';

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

const WEEKDAY_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const WEEKDAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function parseDate(iso) {
  const [year, month1, day] = iso.split('-').map(Number);
  const month = (month1 || 1) - 1;
  const jsDate = new Date(year, month, day);
  return {
    year,
    month,
    day,
    dayStr: String(day).padStart(2, '0'),
    monthShort: MONTH_SHORT[month] || '',
    weekdayShort: WEEKDAY_SHORT[jsDate.getDay()] || '',
    weekdayFull: WEEKDAY_FULL[jsDate.getDay()] || '',
  };
}

function getDaysUntil(iso) {
  const target = new Date(`${iso}T09:00:00`).getTime();
  const diffDays = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
  if (Number.isNaN(diffDays) || diffDays < 0) return null;
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return `In ${diffDays}d`;
}

/**
 * Refined Full-Width Upcoming Events 3D Calendar.
 * Transparent background directly on the page canvas:
 * - Left: sleek interactive chronological calendar rail with date stubs & live countdown tags.
 * - Right: floating 3D flip-leaf calendar sheet with subtle cursor tilt & stacked depth sheets.
 */
export default function EventCalendar3D({ events, onSelect }) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const stageRef = useRef(null);
  const dragStartRef = useRef(null);
  const wheelLockRef = useRef(0);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const tiltX = useSpring(rawRotateX, { stiffness: 150, damping: 20, mass: 0.55 });
  const tiltY = useSpring(rawRotateY, { stiffness: 150, damping: 20, mass: 0.55 });

  const count = events.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [count]);

  const flipTo = useCallback(
    (nextIndex, forcedDir, pauseAuto = false) => {
      if (count <= 1) return;
      const wrapped = (nextIndex + count) % count;
      if (wrapped === activeIndex) return;
      if (pauseAuto) setIsPaused(true);
      setDirection(forcedDir ?? (wrapped > activeIndex ? 1 : -1));
      setActiveIndex(wrapped);
    },
    [count, activeIndex]
  );

  const step = useCallback(
    (delta, pauseAuto = false) => {
      if (count <= 1) return;
      if (pauseAuto) setIsPaused(true);
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (prefersReduced || isPaused || isHovered || count <= 1) return;
    const id = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5600);
    return () => clearInterval(id);
  }, [prefersReduced, isPaused, isHovered, count]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || count <= 1) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 12) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLockRef.current < 360) return;
      wheelLockRef.current = now;
      setIsPaused(true);
      const delta = e.deltaY > 0 ? 1 : -1;
      setDirection(delta);
      setActiveIndex((prev) => (prev + delta + count) % count);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [count]);

  const handleMouseMove = (e) => {
    if (prefersReduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 7.5);
    rawRotateX.set(-py * 5.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const handlePointerDown = (e) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 38) {
      step(dy < 0 ? 1 : -1, true);
    } else if (Math.abs(dx) > 42) {
      step(dx < 0 ? 1 : -1, true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      step(1, true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      step(-1, true);
    }
  };

  const activeEvent = events[activeIndex] || events[0];
  const activeDate = useMemo(
    () => (activeEvent ? parseDate(activeEvent.date) : null),
    [activeEvent]
  );

  const nextCountdown = useMemo(
    () => (events[0] ? getDaysUntil(events[0].date) : null),
    [events]
  );

  if (!count || !activeEvent || !activeDate) return null;

  const statusStyle = getEventStatusStyle(activeEvent.status);
  const peekDepths = [1, 2].filter((offset) => offset < count);

  const leafVariants = {
    enter: (dir) =>
      prefersReduced
        ? { opacity: 0 }
        : dir > 0
        ? { rotateX: -14, y: 16, scale: 0.97, opacity: 0 }
        : { rotateX: 55, y: -12, scale: 0.98, opacity: 0 },
    center: {
      rotateX: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 205,
        damping: 24,
        mass: 0.85,
      },
    },
    exit: (dir) =>
      prefersReduced
        ? { opacity: 0, transition: { duration: 0.16 } }
        : dir > 0
        ? {
            rotateX: 62,
            y: -14,
            opacity: 0,
            transition: { duration: 0.26, ease: [0.4, 0, 0.2, 1] },
          }
        : {
            rotateX: -14,
            y: 16,
            opacity: 0,
            transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
          },
  };

  return (
    <section
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      aria-label="Upcoming Events 3D Calendar"
      className="relative focus:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-2xl"
    >
      {/* Clean Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-5 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.22em] text-forest mb-2">
            <span className="w-6 h-px bg-coral" />
            <span>Upcoming Calendar</span>
            {nextCountdown && (
              <>
                <span className="text-muted/60">·</span>
                <span className="text-coral-dark font-semibold">
                  Next {nextCountdown.toLowerCase()}
                </span>
              </>
            )}
          </div>
          <h2 className="font-serif font-normal text-2xl sm:text-3xl text-forest-dark leading-tight">
            Upcoming Events
          </h2>
        </div>

        {/* Minimal Page Flip Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-[10.5px] tracking-[0.16em] text-muted mr-1.5 tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1, true)}
                aria-label="Previous event date"
                className="w-9 h-9 rounded-full border border-forest/15 bg-white text-forest-dark hover:bg-forest hover:border-forest hover:text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1, true)}
                aria-label="Next event date"
                className="w-9 h-9 rounded-full border border-forest/15 bg-white text-forest-dark hover:bg-forest hover:border-forest hover:text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {!prefersReduced && (
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Play auto-flip' : 'Pause auto-flip'}
                  title={isPaused ? 'Resume auto-flip' : 'Pause auto-flip'}
                  className={cn(
                    'w-9 h-9 rounded-full border flex items-center justify-center transition-colors',
                    !isPaused
                      ? 'border-coral/45 bg-coral/12 text-coral-dark'
                      : 'border-forest/15 bg-white text-charcoal/70 hover:text-coral-dark hover:border-coral/40'
                  )}
                >
                  {isPaused ? (
                    <Play className="w-3.5 h-3.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Balanced Full-Width Split: Calendar Date Rail (Left) | 3D Flip Leaf (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Right Column First on Mobile (order-1 lg:order-2): Floating 3D Flip Calendar Sheet */}
        <div
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="order-1 lg:order-2 lg:col-span-7 relative pt-2 pb-6 select-none cursor-grab active:cursor-grabbing"
          style={{ perspective: '1400px' }}
        >
          <motion.div
            style={{
              rotateX: prefersReduced ? 0 : tiltX,
              rotateY: prefersReduced ? 0 : tiltY,
              transformStyle: 'preserve-3d',
            }}
            className="relative"
          >
            {/* Subtle Sleek Dual Binding Clips at Top Spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 inset-x-0 z-40 flex items-center justify-center gap-24 sm:gap-40"
              style={{ transform: 'translateZ(20px)' }}
            >
              {[0, 1].map((clip) => (
                <span
                  key={clip}
                  className="w-8 h-5 rounded-full bg-gradient-to-b from-[#fb923c] to-[#b45309] shadow-[0_5px_12px_rgba(20,14,33,0.3)] ring-2 ring-white"
                />
              ))}
            </div>

            {/* Stacked Depth Sheets Peeking Underneath */}
            {peekDepths
              .slice()
              .reverse()
              .map((depth) => {
                const peekEvent = events[(activeIndex + depth) % count];
                return (
                  <button
                    key={`${peekEvent.id}-sheet-${depth}`}
                    type="button"
                    aria-label={`Flip to ${peekEvent.title}`}
                    onClick={() => flipTo((activeIndex + depth) % count, 1, true)}
                    className={cn(
                      'hidden sm:block absolute inset-0 rounded-[1.5rem] border transition-colors',
                      depth === 1
                        ? 'bg-[#2a1f45] border-forest/30 hover:border-coral/50'
                        : 'bg-[#e6e0f3] border-forest/15'
                    )}
                    style={{
                      transform: `translateY(${depth * 11}px) translateZ(${-depth * 20}px) scale(${1 - depth * 0.028})`,
                      zIndex: 10 - depth,
                    }}
                  />
                );
              })}

            {/* Active Flipping Calendar Sheet */}
            <div className="relative z-20" style={{ transformStyle: 'preserve-3d' }}>
              <AnimatePresence mode="wait" custom={direction}>
                <motion.article
                  key={activeEvent.id}
                  custom={direction}
                  variants={leafVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{
                    transformOrigin: 'top center',
                    backfaceVisibility: 'hidden',
                  }}
                  onClick={() => onSelect?.(activeEvent)}
                  className="group cursor-pointer rounded-[1.5rem] bg-[#140E21] text-white border border-white/[0.12] overflow-hidden shadow-[0_26px_58px_rgba(20,14,33,0.22)]"
                >
                  {/* Photo Header with Overlapping Tear-Off Date Stamp */}
                  <div className="relative h-44 sm:h-56 overflow-hidden">
                    <ImagePlaceholder
                      src={getEventImage(activeEvent.imageKey)}
                      alt={activeEvent.title}
                      label={activeEvent.category}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(20,14,33,0.16) 0%, rgba(20,14,33,0.1) 42%, rgba(20,14,33,0.92) 100%)',
                      }}
                    />

                    {/* Top Status & Category Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[9.5px] uppercase tracking-[0.14em]',
                            statusStyle.featuredBadge
                          )}
                        >
                          {activeEvent.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-[9.5px] font-mono uppercase tracking-[0.14em]">
                          {activeEvent.category}
                        </span>
                      </div>

                      {typeof activeEvent.seatsLeft === 'number' &&
                        activeEvent.seatsLeft > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#140E21]/80 backdrop-blur-sm font-mono text-[9.5px] text-[#FFB96D] tabular-nums">
                            {activeEvent.seatsLeft} seats left
                          </span>
                        )}
                    </div>

                    {/* Floating Magazine Calendar Date Stamp */}
                    <div className="absolute bottom-4 left-5 flex items-end gap-4">
                      <div className="w-[70px] rounded-2xl overflow-hidden bg-white text-[#140E21] shadow-[0_12px_26px_rgba(0,0,0,0.42)] shrink-0">
                        <div className="bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white text-center py-0.5 font-mono text-[9px] font-bold tracking-[0.18em]">
                          {activeDate.monthShort} {String(activeDate.year).slice(2)}
                        </div>
                        <div className="py-1.5 text-center">
                          <span className="block font-serif text-[1.95rem] font-semibold leading-none tabular-nums">
                            {activeDate.dayStr}
                          </span>
                          <span className="block font-mono text-[8px] tracking-[0.18em] text-[#62748E] mt-0.5">
                            {activeDate.weekdayShort}
                          </span>
                        </div>
                      </div>

                      <div className="pb-1 min-w-0">
                        {activeEvent.featured && (
                          <span className="inline-block mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#FFB96D]">
                            ★ Flagship Spotlight
                          </span>
                        )}
                        <h3 className="font-serif font-normal text-xl sm:text-[1.6rem] leading-[1.18] text-white">
                          {activeEvent.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Card Details Body */}
                  <div className="p-5 sm:p-6 space-y-5">
                    <p className="text-xs sm:text-[13.5px] leading-[1.68] text-[#B9B4C7]">
                      {activeEvent.summary}
                    </p>

                    {/* Clean Hairline Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4 border-y border-white/[0.1] text-xs text-white/85">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#fb923c] shrink-0" />
                        <span className="tabular-nums">{activeEvent.displayDate}</span>
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#fb923c] shrink-0" />
                        <span>{activeEvent.time}</span>
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#fb923c] shrink-0" />
                        <span className="truncate">{activeEvent.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Ticket className="w-3.5 h-3.5 text-[#fb923c] shrink-0" />
                        <span>{activeEvent.fee}</span>
                      </span>
                    </div>

                    {/* Footer Action */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
                        {activeDate.weekdayFull} · Demo Listing
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect?.(activeEvent);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-coral text-white font-semibold px-5 py-2.5 text-[10.5px] uppercase tracking-[0.12em] hover:bg-coral-dark transition-colors"
                      >
                        <span>Register &amp; Details</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Left Column on Desktop (order-2 lg:order-1): Interactive Calendar Timeline Rail */}
        <div className="order-2 lg:order-1 lg:col-span-5 space-y-2.5">
          {events.map((ev, idx) => {
            const p = parseDate(ev.date);
            const isActive = idx === activeIndex;
            const statusDot = getEventStatusStyle(ev.status);
            const daysLabel = getDaysUntil(ev.date);

            return (
              <button
                key={ev.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onMouseEnter={() => {
                  if (!isActive) {
                    setIsPaused(true);
                    setDirection(idx > activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }
                }}
                onClick={() => {
                  if (isActive) {
                    onSelect?.(ev);
                  } else {
                    flipTo(idx, idx > activeIndex ? 1 : -1, true);
                  }
                }}
                className={cn(
                  'group relative w-full text-left rounded-2xl p-3.5 sm:p-4 border transition-all duration-200 flex items-center gap-4',
                  isActive
                    ? 'bg-white border-coral/55 shadow-[0_12px_28px_rgba(20,14,33,0.1)] translate-x-0 lg:translate-x-1.5'
                    : 'bg-sand-light/60 border-forest/10 hover:bg-white hover:border-forest/25'
                )}
              >
                {/* Mini Tear-Off Calendar Block */}
                <div
                  className={cn(
                    'w-[54px] rounded-xl overflow-hidden shrink-0 border transition-colors',
                    isActive
                      ? 'border-coral/40 bg-[#140E21] text-white'
                      : 'border-forest/12 bg-white text-forest-dark'
                  )}
                >
                  <div
                    className={cn(
                      'text-center py-0.5 font-mono text-[8px] font-bold tracking-[0.16em]',
                      isActive
                        ? 'bg-gradient-to-r from-[#f97316] to-[#fb923c] text-white'
                        : 'bg-forest/10 text-forest'
                    )}
                  >
                    {p.monthShort}
                  </div>
                  <div className="py-1.5 text-center">
                    <span className="block font-serif text-lg font-semibold leading-none tabular-nums">
                      {p.dayStr}
                    </span>
                    <span
                      className={cn(
                        'block font-mono text-[7.5px] tracking-[0.14em] mt-0.5',
                        isActive ? 'text-white/55' : 'text-muted'
                      )}
                    >
                      {p.weekdayShort}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] truncate">
                      <span
                        className={cn('w-1.5 h-1.5 rounded-full shrink-0', statusDot.dot)}
                      />
                      <span className={isActive ? 'text-forest font-semibold' : 'text-muted'}>
                        {ev.category}
                      </span>
                    </span>

                    {daysLabel && (
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[9px] px-2 py-0.5 rounded-full tabular-nums',
                          isActive
                            ? 'bg-coral/12 text-coral-dark font-semibold'
                            : 'bg-forest/[0.06] text-muted'
                        )}
                      >
                        {daysLabel}
                      </span>
                    )}
                  </div>

                  <p
                    className={cn(
                      'font-serif text-[1rem] leading-snug truncate',
                      isActive ? 'text-forest-dark' : 'text-charcoal/85 group-hover:text-forest-dark'
                    )}
                  >
                    {ev.title}
                  </p>

                  <p className="mt-0.5 text-[11px] text-muted truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-coral shrink-0" />
                    <span className="truncate">{ev.location}</span>
                  </p>
                </div>
              </button>
            );
          })}

          <p className="pt-1.5 px-1 text-[10.5px] text-muted hidden lg:block">
            Hover or click any date to flip the calendar leaf. Move your cursor over the sheet for 3D tilt.
          </p>
        </div>
      </div>
    </section>
  );
}
