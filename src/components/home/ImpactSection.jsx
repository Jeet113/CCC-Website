import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Users, Calendar, Briefcase, Presentation } from 'lucide-react';
import { IMPACT_STATS } from '../../data/impact';
import Tilt3D from '../common/Tilt3D';
import { DrawRule, EDITORIAL_EASE } from '../common/MotionPrimitives';

function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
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

const WORKSHOP_TAGS = ['CV Clinics', 'Case Labs', 'Mock Interviews', 'Tech Talks'];

/**
 * Asymmetric 3D Bento Grid Layout for Impact & Reach metrics.
 */
export default function ImpactSection() {
  const [members, events, workshops, partners] = IMPACT_STATS;

  return (
    <section
      id="impact-section"
      className="relative surface-forest text-white py-9 sm:py-11 overflow-hidden"
    >
      <div className="editorial-grain absolute inset-0 pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 88% 12%, rgba(255,96,2,0.16) 0%, transparent 40%), radial-gradient(circle at 12% 92%, rgba(221,214,254,0.12) 0%, transparent 44%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-coral-light mb-1.5">
              <DrawRule className="w-5 bg-coral" />
              <span>Impact &amp; Reach</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-white">
              Building momentum across every batch.
            </h2>
          </div>
          <span className="text-[9.5px] uppercase tracking-[0.14em] text-forest-light border border-white/20 rounded-full px-3 py-1 w-fit bg-forest-deep/25">
            Demo Metrics · Replace in Phase 2
          </span>
        </div>

        {/* Compact Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 lg:gap-3.5">
          {/* Tile 1: Tall Featured Stat — Active Members */}
          {members && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="sm:col-span-2 lg:col-span-5 lg:row-span-2 flex"
            >
              <Tilt3D maxTilt={6} scale={1.015} className="w-full rounded-2xl">
                <div className="w-full h-full min-h-[175px] rounded-2xl bg-forest-deep/80 border border-white/15 p-5 sm:p-6 flex flex-col justify-between shadow-[0_16px_38px_rgba(11,0,38,0.3)] relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-10 w-36 h-36 rounded-full pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,96,2,0.28) 0%, transparent 70%)',
                    }}
                  />

                  <div className="relative flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-coral/20 border border-coral/35 flex items-center justify-center text-coral-light">
                      <Users className="w-4 h-4" />
                    </span>
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-forest-light/80 tabular-nums">
                      01 · Core Community
                    </span>
                  </div>

                  <div className="relative mt-5">
                    <p className="font-serif text-4xl sm:text-[2.75rem] font-normal text-white leading-none tracking-tight">
                      <AnimatedCounter value={members.value} suffix={members.suffix} />
                    </p>
                    <p className="mt-2 text-sm font-semibold text-coral-light">
                      {members.label}
                    </p>
                    <p className="mt-0.5 text-xs text-forest-light/85 leading-snug max-w-xs">
                      {members.note}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/12 flex items-center gap-2 text-[10.5px] text-white/75">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                      <span>Active across engineering &amp; architecture departments</span>
                    </div>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )}

          {/* Tile 2: Crisp White Contrast Stat — Events Organized */}
          {events && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
              className="lg:col-span-4 flex"
            >
              <Tilt3D maxTilt={7} scale={1.02} className="w-full rounded-2xl">
                <div className="w-full h-full rounded-2xl bg-white text-forest-dark p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-[0_12px_28px_rgba(11,0,38,0.18)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-sand flex items-center justify-center text-forest">
                      <Calendar className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted tabular-nums">
                      02
                    </span>
                  </div>

                  <div>
                    <p className="font-serif text-3xl font-normal text-forest leading-none">
                      <AnimatedCounter value={events.value} suffix={events.suffix} />
                    </p>
                    <p className="mt-1.5 text-xs sm:text-[13px] font-semibold text-forest-dark">
                      {events.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted leading-snug">
                      {events.note}
                    </p>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )}

          {/* Tile 3: Vibrant Electric Orange Stat — Industry Collaborations */}
          {partners && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EDITORIAL_EASE }}
              className="lg:col-span-3 flex"
            >
              <Tilt3D maxTilt={8} scale={1.02} className="w-full rounded-2xl">
                <div className="w-full h-full rounded-2xl cta-coral-gradient text-white p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-[0_12px_28px_rgba(11,0,38,0.22)]">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white">
                      <Briefcase className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/80 tabular-nums">
                      03
                    </span>
                  </div>

                  <div>
                    <p className="font-serif text-3xl font-normal text-white leading-none">
                      <AnimatedCounter value={partners.value} suffix={partners.suffix} />
                    </p>
                    <p className="mt-1.5 text-xs sm:text-[13px] font-semibold text-white">
                      {partners.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/85 leading-snug">
                      {partners.note}
                    </p>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )}

          {/* Tile 4: Wide Horizontal Translucent Tile — Workshops Conducted */}
          {workshops && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EDITORIAL_EASE }}
              className="sm:col-span-2 lg:col-span-7 flex"
            >
              <Tilt3D maxTilt={6} scale={1.015} className="w-full rounded-2xl">
                <div className="w-full h-full rounded-2xl bg-white/10 border border-white/18 backdrop-blur-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_12px_28px_rgba(11,0,38,0.18)]">
                  <div className="flex items-center gap-3.5">
                    <span className="w-9 h-9 rounded-xl bg-forest-light/20 border border-forest-light/30 flex items-center justify-center text-forest-light shrink-0">
                      <Presentation className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-serif text-3xl font-normal text-white leading-none">
                        <AnimatedCounter
                          value={workshops.value}
                          suffix={workshops.suffix}
                        />
                      </p>
                      <p className="mt-1 text-xs sm:text-[13px] font-semibold text-coral-light">
                        {workshops.label}
                      </p>
                      <p className="text-[11px] text-forest-light/85">
                        {workshops.note}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:justify-end gap-1.5 sm:max-w-[210px]">
                    {WORKSHOP_TAGS.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-medium text-white/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
