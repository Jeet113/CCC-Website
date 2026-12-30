import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Users, Sparkles } from 'lucide-react';
import { ASSETS, getEventImage } from '../../config/assets';
import { PURPOSE_CONTENT } from '../../data/about';
import { cn } from '../../utils/helpers';
import Button from '../common/Button';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { DrawRule, EDITORIAL_EASE } from '../common/MotionPrimitives';

const PILLAR_ICONS = [Briefcase, Users, Sparkles];

function resolvePillarImage(imageKey) {
  if (imageKey === 'about') return ASSETS.aboutImage;
  return getEventImage(imageKey);
}

/**
 * Editorial Mission & Vision presentation with Interactive Expanding
 * Accordion Pillars (1/3 each by default → 50% width on hover/click).
 */
export default function AboutPreview() {
  const { vision, pillars } = PURPOSE_CONTENT;
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const activeId = hoveredId ?? selectedId;

  const handleToggleSelect = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <div id="about-preview" className="relative">
      {/* 1. OUR PURPOSE — Interactive Expanding Accordion Pillars */}
      <section className="relative bg-sand-bg py-11 sm:py-14 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          {/* Header Row */}
          <div className="grid lg:grid-cols-12 gap-5 lg:gap-8 items-end pb-7 border-b border-line">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-forest mb-2.5">
                <DrawRule className="w-5 bg-coral" />
                <span>{PURPOSE_CONTENT.eyebrow}</span>
              </div>

              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="font-serif text-2xl sm:text-[1.95rem] lg:text-[2.15rem] font-normal leading-[1.14] tracking-[-0.02em] text-forest-dark"
              >
                Building Careers.{' '}
                <span className="italic text-coral-dark">
                  Developing Leaders.
                </span>{' '}
                Elevating Communities.
              </motion.h2>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
              className="lg:col-span-5 space-y-3"
            >
              <p className="text-xs sm:text-sm leading-[1.68] text-charcoal/85">
                {PURPOSE_CONTENT.missionIntro}
              </p>
              <Button to="/about" variant="ghost" icon={ArrowRight}>
                Read Our Story
              </Button>
            </motion.div>
          </div>

          {/* Interactive 3-Column Expanding Accordion */}
          <div
            onMouseLeave={() => setHoveredId(null)}
            className="mt-7 flex flex-col lg:flex-row gap-3.5 lg:gap-4 lg:h-[360px]"
            role="tablist"
            aria-label="CUET Career Club Mission Pillars"
          >
            {pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx] || Briefcase;
              const isActive = activeId === pillar.index;
              const hasAnyActive = activeId !== null;

              return (
                <button
                  key={pillar.index}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onMouseEnter={() => setHoveredId(pillar.index)}
                  onFocus={() => setHoveredId(pillar.index)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => handleToggleSelect(pillar.index)}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl text-left flex flex-col justify-between p-5 sm:p-6 bg-forest-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-coral',
                    'transition-[flex-grow,min-height,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    // Desktop: 1/3 each by default -> 50% (2) : 25% (1) : 25% (1) when active
                    isActive
                      ? 'lg:flex-[2] min-h-[260px] lg:min-h-0 shadow-[0_20px_46px_rgba(11,0,38,0.28)]'
                      : hasAnyActive
                      ? 'lg:flex-[1] min-h-[145px] lg:min-h-0'
                      : 'lg:flex-1 min-h-[180px] lg:min-h-0'
                  )}
                >
                  {/* Background Photo: monochrome muted by default -> full color when active */}
                  <div className="absolute inset-0">
                    <ImagePlaceholder
                      src={resolvePillarImage(pillar.imageKey)}
                      alt={pillar.imageAlt}
                      className="w-full h-full"
                      imgClassName={cn(
                        'transition-[filter,transform,opacity] duration-500 ease-out',
                        isActive
                          ? 'grayscale-0 scale-105 opacity-100'
                          : 'grayscale scale-100 opacity-55'
                      )}
                    />
                    {/* Scrim deepens when inactive for calm editorial contrast */}
                    <div
                      className={cn(
                        'absolute inset-0 transition-opacity duration-500',
                        isActive ? 'opacity-80' : 'opacity-95'
                      )}
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(11,0,38,0.55) 0%, rgba(11,0,38,0.35) 40%, rgba(11,0,38,0.92) 100%)',
                      }}
                    />
                  </div>

                  {/* Top Row: Number & Icon */}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'font-serif text-3xl sm:text-4xl leading-none tabular-nums transition-colors duration-300',
                        isActive ? 'text-coral-light' : 'text-white/55'
                      )}
                    >
                      {pillar.index}
                    </span>

                    <span
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-300',
                        isActive
                          ? 'bg-coral border-coral text-white'
                          : 'bg-white/10 border-white/20 text-white/75'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Bottom Row: Title & Fade-In Description */}
                  <div className="relative z-10 mt-auto pt-8">
                    <h3
                      className={cn(
                        'font-serif text-xl sm:text-2xl text-white leading-snug transition-transform duration-300',
                        isActive ? 'translate-y-0' : 'translate-y-1'
                      )}
                    >
                      {pillar.title}
                    </h3>

                    <div
                      className={cn(
                        'grid transition-[grid-template-rows,opacity,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isActive
                          ? 'grid-rows-[1fr] opacity-100 mt-2.5'
                          : 'grid-rows-[0fr] opacity-0 mt-0'
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="text-xs sm:text-sm leading-[1.68] text-forest-light max-w-md">
                          {pillar.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={cn(
                        'h-[2px] bg-coral mt-4 rounded-full transition-[width,opacity] duration-500',
                        isActive ? 'w-14 opacity-100' : 'w-6 opacity-40'
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. OUR VISION — Compact Contrasting Statement Band */}
      <section className="relative w-full surface-dark-green text-white py-12 sm:py-16 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(255,96,2,0.16) 0%, transparent 44%), radial-gradient(circle at 86% 78%, rgba(167,139,250,0.22) 0%, transparent 48%)',
          }}
        />
        <div className="editorial-grain absolute inset-0 pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-coral-light mb-4"
          >
            <span className="w-6 h-px bg-coral" aria-hidden="true" />
            <span>{vision.title}</span>
            <span className="w-6 h-px bg-coral" aria-hidden="true" />
          </motion.div>

          <motion.blockquote
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, delay: 0.06, ease: EDITORIAL_EASE }}
            className="font-serif text-[clamp(1.2rem,2.15vw,1.85rem)] font-normal leading-[1.4] tracking-[-0.015em] text-white"
          >
            “{vision.statementPrefix}
            <span className="italic text-coral-light border-b-2 border-coral/70 pb-0.5">
              {vision.highlights.innovation}
            </span>
            ,{' '}
            <span className="italic text-coral-light border-b-2 border-coral/70 pb-0.5">
              {vision.highlights.readiness}
            </span>
            , and{' '}
            <span className="italic text-coral-light border-b-2 border-coral/70 pb-0.5">
              {vision.highlights.opportunity}
            </span>
            {vision.statementSuffix}”
          </motion.blockquote>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-5 text-[10.5px] uppercase tracking-[0.16em] text-forest-light/80"
          >
            {vision.reference}
          </motion.p>
        </div>
      </section>
    </div>
  );
}
