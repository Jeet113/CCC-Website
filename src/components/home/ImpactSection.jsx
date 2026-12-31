import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Users, Calendar, Briefcase } from 'lucide-react';
import { IMPACT_STATS } from '../../data/impact';
import { DrawRule, EDITORIAL_EASE } from '../common/MotionPrimitives';

function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setCount(value);
      return;
    }

    const duration = 1250;
    const start = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(value * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const DOT_COUNT = 6;

/**
 * Idea 02: Elegant Minimalist Editorial Impact & Reach section.
 * Hairline-divided asymmetric ledger inside a single thin-bordered frame on #140E21.
 */
export default function ImpactSection() {
  const [members, events, workshops, partners] = IMPACT_STATS;

  return (
    <section
      id="impact-section"
      className="relative w-full bg-[#140E21] text-white py-14 sm:py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Minimal Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <div className="inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#D89A6C] mb-2">
              <DrawRule className="w-6 bg-[#FF6002]/80" />
              <span>Impact &amp; Reach</span>
            </div>
            <h2 className="font-serif font-light text-2xl sm:text-[1.9rem] leading-[1.2] tracking-[-0.015em] text-[#F7F5FA]">
              Building momentum across every batch.
            </h2>
          </div>

          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40 w-fit">
            Demo Metrics · Phase 1
          </span>
        </div>

        {/* Hairline Editorial Ledger Frame */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="rounded-2xl border border-white/[0.12] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* 01: Tall Left Column — Active Members */}
          {members && (
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.12] p-6 sm:p-8 flex flex-col justify-between min-h-[230px] lg:min-h-[290px] transition-colors duration-300 hover:bg-white/[0.02]">
              <div>
                <div className="flex items-start justify-between gap-3 mb-7">
                  <Users
                    className="w-7 h-7 text-[#E88C54]"
                    strokeWidth={1.35}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 tabular-nums">
                    01
                  </span>
                </div>

                <p className="font-serif font-normal text-[2.5rem] sm:text-[3rem] leading-none tracking-[-0.02em] text-white">
                  <AnimatedCounter value={members.value} suffix={members.suffix} />
                </p>
                <p className="mt-2.5 text-[14px] font-medium text-[#ECEAF3]">
                  {members.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/45 max-w-[26ch]">
                  {members.note}
                </p>
              </div>

              {/* Minimal Dot Motif */}
              <div
                className="flex items-center gap-1.5 mt-8"
                aria-hidden="true"
              >
                {Array.from({ length: DOT_COUNT }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${
                      i < 3
                        ? 'bg-[#E88C54]'
                        : i === 3
                        ? 'bg-[#E88C54]/45'
                        : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Right Side: Two-Row Hairline Split (02 + 03 above, 04 wide below) */}
          <div className="lg:col-span-8 flex flex-col">
            {/* Top Row: 02 & 03 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-white/[0.12] flex-1">
              {events && (
                <div className="border-b sm:border-b-0 sm:border-r border-white/[0.12] p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300 hover:bg-white/[0.02]">
                  <div className="flex items-start justify-between gap-3 mb-6">
                    <Calendar
                      className="w-6 h-6 text-[#B7A7E6]"
                      strokeWidth={1.35}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 tabular-nums">
                      02
                    </span>
                  </div>

                  <div>
                    <p className="font-serif font-normal text-[2.25rem] sm:text-[2.6rem] leading-none tracking-[-0.02em] text-white">
                      <AnimatedCounter value={events.value} suffix={events.suffix} />
                    </p>
                    <p className="mt-2 text-[14px] font-medium text-[#ECEAF3]">
                      {events.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/45">
                      {events.note}
                    </p>
                  </div>
                </div>
              )}

              {partners && (
                <div className="p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300 hover:bg-white/[0.02]">
                  <div className="flex items-start justify-between gap-3 mb-6">
                    <Briefcase
                      className="w-6 h-6 text-[#E88C54]"
                      strokeWidth={1.35}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 tabular-nums">
                      03
                    </span>
                  </div>

                  <div>
                    <p className="font-serif font-normal text-[2.25rem] sm:text-[2.6rem] leading-none tracking-[-0.02em] text-white">
                      <AnimatedCounter value={partners.value} suffix={partners.suffix} />
                    </p>
                    <p className="mt-2 text-[14px] font-medium text-[#ECEAF3]">
                      {partners.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/45">
                      {partners.note}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Row: 04 Wide Horizontal Stat — Workshops Conducted */}
            {workshops && (
              <div className="p-6 sm:px-8 sm:py-7 flex items-start justify-between gap-4 transition-colors duration-300 hover:bg-white/[0.02]">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                  <p className="font-serif font-normal text-[2.25rem] sm:text-[2.6rem] leading-none tracking-[-0.02em] text-white shrink-0">
                    <AnimatedCounter
                      value={workshops.value}
                      suffix={workshops.suffix}
                    />
                  </p>
                  <div>
                    <p className="text-[14px] font-medium text-[#ECEAF3]">
                      {workshops.label}
                    </p>
                    <p className="mt-0.5 text-xs text-white/45">
                      {workshops.note}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 tabular-nums shrink-0">
                  04
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
