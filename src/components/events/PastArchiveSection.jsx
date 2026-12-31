import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownUp, ArrowUpRight, Images } from 'lucide-react';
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

function getDemoPhotoCount(ev) {
  if (typeof ev.galleryCount === 'number') return ev.galleryCount;
  // Consistent deterministic demo placeholder count per event until Phase 2 albums arrive
  const hash = ev.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return 8 + (hash % 11);
}

/**
 * Mini-Bento Nodes on an Alternating Left/Right Vertical Zigzag Spine.
 * Each node is a compact 2-part bento card:
 * - Top: subtle muted photo strip with a single overlaid stat badge.
 * - Bottom: title, concise outcome sentence, and `Gallery (N) · Recap ↗` actions.
 */
export default function PastArchiveSection({ events, onSelect }) {
  const [sortOrder, setSortOrder] = useState('newest');

  const groupedByYear = useMemo(() => {
    if (!events?.length) return [];
    const sorted = events.slice().sort((a, b) =>
      sortOrder === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date)
    );

    const groups = new Map();
    let globalIdx = 0;
    sorted.forEach((ev) => {
      const { year } = parseDate(ev.date);
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push({ event: ev, globalIdx });
      globalIdx += 1;
    });

    return Array.from(groups.entries()).map(([year, items]) => ({
      year,
      items,
    }));
  }, [events, sortOrder]);

  if (!events?.length) return null;

  const totalCount = events.length;

  return (
    <section aria-label="Past Highlights and Archive Zigzag Timeline">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.22em] text-forest mb-2">
            <span className="w-6 h-px bg-coral" />
            <span>Archive · Zigzag Timeline</span>
          </div>
          <h2 className="font-serif font-normal text-2xl sm:text-3xl text-forest-dark leading-tight">
            Past Highlights &amp; Archive
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Phase 1 demo archive records — stats and gallery counts are placeholders.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-muted tabular-nums">
            {String(totalCount).padStart(2, '0')}{' '}
            {totalCount === 1 ? 'Milestone' : 'Milestones'}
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

      {/* Zigzag Vertical Spine */}
      <div className="relative max-w-5xl mx-auto">
        {/* Continuous Spine: left-aligned on mobile, centered on md+ */}
        <div
          aria-hidden="true"
          className="absolute left-[14px] md:left-1/2 md:-translate-x-1/2 top-3 bottom-4 w-px bg-gradient-to-b from-coral/75 via-forest/25 to-line"
        />

        <div className="space-y-10 sm:space-y-12">
          {groupedByYear.map((group) => (
            <div key={group.year} className="space-y-6 sm:space-y-8">
              {/* Centered Year Milestone Pill */}
              <div className="relative flex md:justify-center pl-0">
                <span className="relative z-10 inline-flex items-center justify-center h-8 px-4 rounded-full bg-[#140E21] text-white font-mono text-[11px] font-semibold tracking-[0.2em] border border-orange-400/45 shadow-[0_6px_18px_rgba(20,14,33,0.18)] ring-4 ring-sand-bg tabular-nums">
                  {group.year}
                </span>
              </div>

              {/* Alternating Mini-Bento Nodes */}
              <div className="space-y-6 md:space-y-5">
                {group.items.map(({ event: ev, globalIdx }) => {
                  const date = parseDate(ev.date);
                  const isLeft = globalIdx % 2 === 0;
                  const galleryCount = getDemoPhotoCount(ev);

                  return (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.42,
                        ease: EDITORIAL_EASE,
                      }}
                      className="relative grid grid-cols-1 md:grid-cols-2 items-center pl-10 md:pl-0"
                    >
                      {/* Center Spine Node Dot */}
                      <span
                        aria-hidden="true"
                        className="absolute left-[8px] md:left-1/2 md:-translate-x-1/2 top-1/2 -translate-y-1/2 z-20 w-[13px] h-[13px] rounded-full bg-white border-[2.5px] border-coral shadow-[0_0_0_4px_rgba(255,96,2,0.14)]"
                      />

                      {/* Desktop Horizontal Connector Tick */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'hidden md:block absolute top-1/2 -translate-y-1/2 h-px w-8 z-10',
                          isLeft
                            ? 'right-1/2 bg-gradient-to-l from-coral/70 to-forest/20'
                            : 'left-1/2 bg-gradient-to-r from-coral/70 to-forest/20'
                        )}
                      />

                      {/* Opposite-Side Date Counterbalance (Desktop) */}
                      <div
                        className={cn(
                          'hidden md:flex flex-col justify-center',
                          isLeft
                            ? 'order-2 pl-12 items-start text-left'
                            : 'order-1 pr-12 items-end text-right'
                        )}
                      >
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-coral-dark tabular-nums">
                          {date.monthShort} {date.day}, {date.year}
                        </span>
                        <span className="mt-1 text-xs text-muted">
                          {ev.category} · Completed
                        </span>
                      </div>

                      {/* Mini-Bento Card Slot */}
                      <div
                        className={cn(
                          isLeft ? 'md:order-1 md:pr-8' : 'md:order-2 md:pl-8'
                        )}
                      >
                        <article
                          onClick={() => onSelect?.(ev)}
                          className="group cursor-pointer rounded-2xl bg-white border border-forest/12 hover:border-coral/50 overflow-hidden shadow-[0_10px_28px_rgba(20,14,33,0.06)] hover:shadow-[0_18px_40px_rgba(20,14,33,0.12)] transition-[box-shadow,border-color] duration-300"
                        >
                          {/* Top Half: Subtle Muted Photo Strip + Single Stat Badge */}
                          <div className="relative h-28 sm:h-32 overflow-hidden">
                            <ImagePlaceholder
                              src={getEventImage(ev.imageKey)}
                              alt={ev.title}
                              label={ev.category}
                              className="w-full h-full"
                              imgClassName="grayscale-[28%] group-hover:grayscale-0 transition-[filter,transform] duration-500 ease-out group-hover:scale-105"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#140E21]/72 via-[#140E21]/14 to-transparent"
                            />

                            {/* Single Overlaid Stat Badge */}
                            {ev.impactStat && (
                              <span className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-full bg-[#140E21]/85 backdrop-blur-sm border border-orange-400/40 font-mono text-[9.5px] font-semibold text-[#FFB96D] tracking-[0.04em]">
                                {ev.impactStat.replace(' (Demo)', '')}
                              </span>
                            )}

                            {/* Mobile Date Label */}
                            <span className="md:hidden absolute bottom-2.5 left-3 font-mono text-[9px] uppercase tracking-[0.14em] text-white/85 tabular-nums">
                              {date.monthShort} {date.year}
                            </span>
                          </div>

                          {/* Bottom Half: Title, Concise Outcome, Action Links */}
                          <div className="p-4 sm:p-5 border-t border-line/75">
                            <h3 className="font-serif font-normal text-lg sm:text-[1.15rem] leading-[1.24] text-forest-dark group-hover:text-forest transition-colors">
                              {ev.title}
                            </h3>

                            <p className="mt-1.5 text-xs leading-[1.6] text-charcoal/72 line-clamp-2">
                              {ev.summary}
                            </p>

                            {/* Bottom-Row Action Links: Gallery (N) · Recap ↗ */}
                            <div className="mt-3.5 pt-3 border-t border-line/70 flex items-center justify-between gap-2 text-[11px]">
                              <div className="inline-flex items-center gap-2 font-medium text-forest-dark">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect?.(ev);
                                  }}
                                  className="inline-flex items-center gap-1 hover:text-coral-dark transition-colors"
                                >
                                  <Images className="w-3 h-3 text-coral" />
                                  <span className="tabular-nums">
                                    Gallery ({galleryCount})
                                  </span>
                                </button>
                                <span className="text-muted/60">·</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect?.(ev);
                                  }}
                                  className="inline-flex items-center gap-0.5 font-semibold text-forest hover:text-coral-dark transition-colors"
                                >
                                  <span>Recap</span>
                                  <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </button>
                              </div>

                              <span className="hidden sm:inline font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                {ev.category}
                              </span>
                            </div>
                          </div>
                        </article>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Spine Terminal Node */}
        <div
          aria-hidden="true"
          className="relative flex md:justify-center mt-8 pl-2 md:pl-0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-coral/50 ring-4 ring-sand-bg" />
        </div>
      </div>
    </section>
  );
}
