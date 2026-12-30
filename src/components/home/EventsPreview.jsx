import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { EVENT_CATEGORIES, EVENTS } from '../../data/events';
import { getEventImage } from '../../config/assets';
import { cn } from '../../utils/helpers';
import SectionHeading from '../common/SectionHeading';
import Button from '../common/Button';
import EventDetails from '../events/EventDetails';
import ImagePlaceholder from '../common/ImagePlaceholder';
import Tilt3D from '../common/Tilt3D';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

function formatNodeDate(isoDate) {
  if (!isoDate) return { day: '—', month: 'TBA' };
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: '—', month: 'TBA' };
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  };
}

/**
 * Option A: Horizontal Timeline Rail for Upcoming Events.
 * Events are sorted chronologically along a 1px rail with serif date nodes.
 */
export default function EventsPreview() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const railRef = useRef(null);

  const visibleEvents = useMemo(() => {
    const base =
      activeCategory === 'All'
        ? EVENTS.filter((ev) => ev.timeline === 'upcoming')
        : EVENTS.filter((ev) => ev.category === activeCategory);
    return [...base].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [activeCategory]);

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section className="relative bg-sand-bg py-14 sm:py-16 lg:py-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <SectionHeading
            eyebrow="Upcoming Events"
            title="Flagship gatherings &"
            highlight="skill labs."
            description="Follow our upcoming semester chronologically — from hands-on clinics to the national summit."
          />

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Scroll timeline left"
                className="w-8 h-8 rounded-full border border-forest/18 flex items-center justify-center text-forest-dark hover:bg-forest hover:text-white hover:border-forest transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Scroll timeline right"
                className="w-8 h-8 rounded-full border border-forest/18 flex items-center justify-center text-forest-dark hover:bg-forest hover:text-white hover:border-forest transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <Button
              to="/events"
              variant="outlineDark"
              size="sm"
              icon={ArrowRight}
            >
              View All Events
            </Button>
          </div>
        </div>

        {/* Underline Category Filter */}
        <div
          className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-forest/12 mb-9"
          role="tablist"
          aria-label="Filter events by category"
        >
          {EVENT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'relative pb-2.5 text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'text-forest-dark font-semibold'
                    : 'text-muted hover:text-forest-dark'
                )}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="events-rail-underline"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-coral"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Horizontal Timeline Rail */}
        <AnimatePresence mode="wait">
          {visibleEvents.length > 0 ? (
            <motion.div
              key={activeCategory}
              ref={railRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-x-auto no-scrollbar pb-4 -mx-5 px-5 sm:mx-0 sm:px-0 snap-x snap-mandatory"
            >
              <div className="flex w-max min-w-full">
                {visibleEvents.map((ev, idx) => {
                  const { day, month } = formatNodeDate(ev.date);
                  const isFirst = idx === 0;
                  const isLast = idx === visibleEvents.length - 1;

                  return (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: Math.min(idx * 0.06, 0.28),
                        ease: EDITORIAL_EASE,
                      }}
                      className="snap-start shrink-0 w-[262px] sm:w-[274px] flex flex-col pr-6 last:pr-0"
                    >
                      {/* Large Serif Date Heading */}
                      <div className="flex items-baseline gap-2 mb-4">
                        <span
                          className={cn(
                            'font-serif text-3xl sm:text-[2.15rem] leading-none tabular-nums tracking-tight',
                            isFirst ? 'text-coral' : 'text-forest-dark'
                          )}
                        >
                          {day}
                        </span>
                        <span className="font-serif text-base uppercase tracking-[0.08em] text-muted">
                          {month}
                        </span>
                      </div>

                      {/* 1px Connecting Line + Node */}
                      <div className="relative h-4 flex items-center mb-6">
                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-px bg-line absolute top-1/2 -translate-y-1/2',
                            isFirst ? 'left-1.5' : 'left-0',
                            isLast ? 'right-6' : '-right-6'
                          )}
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            'relative z-10 w-3 h-3 rounded-full ring-4 ring-sand-bg transition-colors',
                            isFirst
                              ? 'bg-coral shadow-[0_0_0_2px_rgba(255,96,2,0.22)]'
                              : 'bg-forest/35'
                          )}
                        />
                      </div>

                      {/* Minimal Vertical Event Card */}
                      <Tilt3D maxTilt={5} scale={1.015} className="flex-1 rounded-2xl">
                        <article
                          onClick={() => setSelectedEvent(ev)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedEvent(ev);
                            }
                          }}
                          className="group cursor-pointer h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-forest/10 hover:border-forest/28 shadow-[0_8px_22px_rgba(35,25,66,0.04)] hover:shadow-[0_14px_30px_rgba(35,25,66,0.1)] transition-[box-shadow,border-color] duration-300"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden">
                            <ImagePlaceholder
                              src={getEventImage(ev.imageKey)}
                              alt={ev.title}
                              className="w-full h-full"
                              imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                          </div>

                          <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                            <div>
                              <span className="inline-block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-coral-dark mb-1.5">
                                {ev.category}
                              </span>
                              <h3 className="font-serif text-[1.02rem] leading-[1.3] text-forest-dark group-hover:text-forest transition-colors line-clamp-2">
                                {ev.title}
                              </h3>
                            </div>

                            <div className="pt-3 border-t border-line/70 flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-forest group-hover:text-coral transition-colors">
                                <span>
                                  {ev.timeline === 'past' ? 'Details' : 'Register'}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                              </span>
                              <span className="text-[10px] text-muted">
                                {isFirst && ev.timeline === 'upcoming' ? 'Next' : 'Demo'}
                              </span>
                            </div>
                          </div>
                        </article>
                      </Tilt3D>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-dashed border-forest/25 bg-sand p-10 text-center"
            >
              <p className="font-serif text-lg text-forest-dark">
                No demo events in this category right now.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-coral-dark hover:underline"
              >
                Show All Upcoming Events
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <EventDetails
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
}
