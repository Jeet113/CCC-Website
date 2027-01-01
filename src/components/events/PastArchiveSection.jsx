import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownUp,
  ArrowUpRight,
  FolderOpen,
  Images,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { getEventImage } from '../../config/assets';
import { cn } from '../../utils/helpers';
import ImagePlaceholder from '../common/ImagePlaceholder';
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

function parseDate(iso) {
  const [year, m, d] = iso.split('-').map(Number);
  return {
    year: String(year),
    monthShort: MONTH_SHORT[(m || 1) - 1] || '',
    day: String(d).padStart(2, '0'),
  };
}

function getInlineChips(ev) {
  const chips = [
    { label: 'Video Recap', icon: PlayCircle },
    { label: 'Resource Kit', icon: FolderOpen },
  ];
  if (ev.resources?.includes('Winners')) {
    chips.push({ label: 'Winners', icon: Trophy });
  } else {
    chips.push({ label: 'Gallery', icon: Images });
  }
  return chips;
}

/**
 * Year-Grouped Editorial Rail (Sticky Left Year Index).
 * Left column holds a massive sticky year display that flips smoothly via
 * IntersectionObserver as you scroll through year groups on the right rail.
 * Designed to scale effortlessly from 5 to 30+ past events.
 */
export default function PastArchiveSection({ events, onSelect }) {
  const [sortOrder, setSortOrder] = useState('newest');
  const [activeYear, setActiveYear] = useState(null);
  const yearSectionRefs = useRef({});

  const groups = useMemo(() => {
    if (!events?.length) return [];
    const sorted = events.slice().sort((a, b) =>
      sortOrder === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date)
    );

    const map = new Map();
    sorted.forEach((ev) => {
      const { year } = parseDate(ev.date);
      if (!map.has(year)) map.set(year, []);
      map.get(year).push(ev);
    });

    return Array.from(map.entries()).map(([year, items]) => {
      const categories = Array.from(new Set(items.map((i) => i.category)));
      return { year, items, categories };
    });
  }, [events, sortOrder]);

  // Keep activeYear initialized & synced whenever filters or sort order change
  useEffect(() => {
    if (!groups.length) return;
    if (!activeYear || !groups.some((g) => g.year === activeYear)) {
      setActiveYear(groups[0].year);
    }
  }, [groups, activeYear]);

  // Observe year groups on scroll to smoothly flip the sticky year indicator
  useEffect(() => {
    if (!groups.length) return;
    const elements = groups
      .map((g) => yearSectionRefs.current[g.year])
      .filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const year = visible[0].target.getAttribute('data-year');
          if (year) setActiveYear(year);
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [groups]);

  const scrollToYear = (year) => {
    const el = yearSectionRefs.current[year];
    if (!el) return;
    setActiveYear(year);
    const y = el.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  if (!groups.length) return null;

  const activeGroup =
    groups.find((g) => g.year === activeYear) || groups[0];
  const totalCount = events.length;

  return (
    <section aria-label="Past Highlights and Archive Year-Grouped Rail">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12 pb-5 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.22em] text-forest mb-2">
            <span className="w-6 h-px bg-coral" />
            <span>Archive · Editorial Rail</span>
          </div>
          <h2 className="font-serif font-normal text-2xl sm:text-3xl text-forest-dark leading-tight">
            Past Highlights &amp; Archive
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Phase 1 demo archive records — stats and resource chips open event previews.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-muted tabular-nums">
            {String(totalCount).padStart(2, '0')}{' '}
            {totalCount === 1 ? 'Event' : 'Events'}
          </span>

          {totalCount > 1 && (
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
              }
              aria-label={`Sort archive: currently ${sortOrder} first`}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-forest-dark hover:border-coral/50 hover:text-coral-dark transition-colors"
            >
              <ArrowDownUp className="w-3 h-3 text-coral" />
              <span>{sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Sticky Massive Year Index (Desktop) */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-coral-dark mb-3">
            — Active Year
          </p>

          {/* Animated Odometer-Style Year Number */}
          <div className="h-[112px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeGroup.year}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -26 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="font-serif font-light text-[6.75rem] leading-[0.95] tracking-[-0.045em] text-forest-dark tabular-nums"
              >
                {activeGroup.year}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="font-semibold text-forest tabular-nums">
              {String(activeGroup.items.length).padStart(2, '0')}{' '}
              {activeGroup.items.length === 1 ? 'Edition' : 'Editions'}
            </span>
            <span className="text-muted/50">·</span>
            <span>{activeGroup.categories.join(' · ')}</span>
          </div>

          {/* Clickable Year Quick-Jump Index */}
          {groups.length > 1 && (
            <nav
              aria-label="Jump to archive year"
              className="mt-8 pt-6 border-t border-line space-y-1 max-w-[240px]"
            >
              {groups.map((g) => {
                const isActive = g.year === activeGroup.year;
                return (
                  <button
                    key={g.year}
                    type="button"
                    onClick={() => scrollToYear(g.year)}
                    className={cn(
                      'w-full flex items-center justify-between py-2 text-left transition-colors group border-b border-line/50 last:border-b-0',
                      isActive
                        ? 'text-forest-dark'
                        : 'text-muted hover:text-forest-dark'
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={cn(
                          'h-1.5 rounded-full transition-all duration-300',
                          isActive ? 'w-5 bg-coral' : 'w-1.5 bg-line group-hover:bg-forest/40'
                        )}
                      />
                      <span
                        className={cn(
                          'font-mono text-sm tabular-nums',
                          isActive ? 'font-semibold' : 'font-normal'
                        )}
                      >
                        {g.year}
                      </span>
                    </span>
                    <span className="font-mono text-[10.5px] text-muted tabular-nums">
                      ({g.items.length})
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </aside>

        {/* Right Column: Single Vertical Timeline Rail */}
        <div className="lg:col-span-8 relative pl-7 sm:pl-9">
          {/* Continuous Vertical Rail */}
          <div
            aria-hidden="true"
            className="absolute left-[6px] top-3 bottom-4 w-px bg-gradient-to-b from-coral/75 via-forest/20 to-line"
          />

          <div className="space-y-12">
            {groups.map((group) => (
              <div
                key={group.year}
                data-year={group.year}
                ref={(el) => {
                  yearSectionRefs.current[group.year] = el;
                }}
                className="scroll-mt-28"
              >
                {/* Inline Year Heading (Primary on Mobile/Tablet, Subtle Anchor on Desktop) */}
                <div className="relative flex items-center justify-between gap-3 mb-6 pb-2 border-b border-line/80">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-3xl lg:text-2xl font-light text-forest-dark tabular-nums">
                      {group.year}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted tabular-nums">
                      {group.items.length}{' '}
                      {group.items.length === 1 ? 'Event' : 'Events'}
                    </span>
                  </div>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-coral-dark/80">
                    {group.categories.join(' · ')}
                  </span>
                </div>

                {/* Event Rows on the Rail */}
                <div className="divide-y divide-line/80">
                  {group.items.map((ev, idx) => {
                    const date = parseDate(ev.date);
                    const chips = getInlineChips(ev);

                    return (
                      <motion.article
                        key={ev.id}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          duration: 0.38,
                          delay: Math.min(idx * 0.05, 0.2),
                          ease: EDITORIAL_EASE,
                        }}
                        onClick={() => onSelect?.(ev)}
                        className="group relative py-6 first:pt-2 last:pb-2 cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-5"
                      >
                        {/* Crisp Orange Dot anchored on Rail */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[28px] sm:-left-[36px] top-[30px] group-first:top-[14px] w-[13px] h-[13px] rounded-full bg-coral ring-4 ring-sand-bg transition-transform duration-200 group-hover:scale-125"
                        />

                        {/* Main Editorial Content */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-coral-dark tabular-nums">
                              {date.monthShort} {date.year}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-sand-light border border-forest/12 font-mono text-[9px] uppercase tracking-[0.14em] text-forest">
                              {ev.category}
                            </span>
                            {ev.impactStat && (
                              <span className="font-mono text-[10px] text-muted">
                                · {ev.impactStat.replace(' (Demo)', '')}
                              </span>
                            )}
                          </div>

                          <h3 className="font-serif font-normal text-xl sm:text-[1.35rem] leading-[1.24] text-forest-dark group-hover:text-forest transition-colors flex items-start gap-1.5">
                            <span>{ev.title}</span>
                            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-coral transition-[color,transform] shrink-0 mt-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </h3>

                          <p className="mt-2 text-[13px] leading-[1.68] text-charcoal/75 max-w-[60ch]">
                            {ev.summary}
                          </p>

                          {/* Inline Clickable Resource Chips */}
                          <div className="mt-3.5 flex flex-wrap items-center gap-2">
                            {chips.map(({ label, icon: Icon }) => (
                              <button
                                key={label}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelect?.(ev);
                                }}
                                className="group/chip inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-forest/14 bg-white hover:bg-forest hover:text-white hover:border-forest text-[10.5px] font-medium text-forest-dark transition-colors"
                              >
                                <Icon className="w-3 h-3 text-coral group-hover/chip:text-white transition-colors" />
                                <span>{label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Subtle Editorial Thumbnail Peek */}
                        <div className="shrink-0 w-full sm:w-32 md:w-36 h-36 sm:h-24 rounded-2xl overflow-hidden border border-forest/10 sm:mt-1">
                          <ImagePlaceholder
                            src={getEventImage(ev.imageKey)}
                            alt={ev.title}
                            label={ev.category}
                            className="w-full h-full"
                            imgClassName="grayscale-[22%] group-hover:grayscale-0 transition-[filter,transform] duration-500 ease-out group-hover:scale-105"
                          />
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Rail End Cap */}
          <div
            aria-hidden="true"
            className="relative flex items-center gap-2.5 mt-8 pt-2 text-[9.5px] font-mono uppercase tracking-[0.2em] text-muted/75"
          >
            <span className="absolute -left-[25px] sm:-left-[33px] w-2 h-2 rounded-full bg-line" />
            <span>Archive ready to scale across future sessions</span>
          </div>
        </div>
      </div>
    </section>
  );
}
