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
 * Unified Dark Canvas presentation combining OUR PURPOSE, Our Vision,
 * and the 3 interactive expanding accordion pillar cards on one seamless
 * deep purple/indigo gradient backdrop.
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
    <section
      id="about-preview"
      className="relative w-full surface-dark-green text-white py-12 sm:py-16 lg:py-20 overflow-hidden"
    >
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 14% 20%, rgba(255,96,2,0.14) 0%, transparent 44%), radial-gradient(circle at 86% 75%, rgba(167,139,250,0.22) 0%, transparent 48%)',
        }}
      />
      <div className="editorial-grain absolute inset-0 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Row: Asymmetric Split — Purpose Headline (Left) + Vision Quote (Right) */}
        <div className="grid lg:grid-cols-12 gap-7 lg:gap-12 items-end pb-9 border-b border-white/12">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-coral-light">
              <DrawRule className="w-5 bg-coral" />
              <span>{PURPOSE_CONTENT.eyebrow}</span>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="font-serif text-2xl sm:text-[2.1rem] lg:text-[2.45rem] font-normal leading-[1.12] tracking-[-0.02em] text-white"
            >
              Building Careers.{' '}
              <span className="italic text-coral-light">
                Developing Leaders.
              </span>{' '}
              Elevating Communities.
            </motion.h2>

            <div className="pt-1">
              <Button
                to="/about"
                variant="outlineLight"
                size="sm"
                icon={ArrowRight}
                className="border-white/25 text-white hover:bg-white hover:text-forest-dark"
              >
                Read Our Story
              </Button>
            </div>
          </div>

          {/* Right: Vision Quote */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
            className="lg:col-span-6 lg:border-l lg:border-white/12 lg:pl-10"
          >
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-coral-light mb-2.5">
              {vision.title}
            </p>
            <blockquote className="font-serif italic text-[1.05rem] sm:text-[1.22rem] font-normal leading-[1.52] text-white/95">
              “{vision.statementPrefix}
              <span className="text-coral-light border-b-2 border-coral/80 pb-0.5 not-italic font-normal">
                {vision.highlights.innovation}
              </span>
              ,{' '}
              <span className="text-coral-light border-b-2 border-coral/80 pb-0.5 not-italic font-normal">
                {vision.highlights.readiness}
              </span>
              , and{' '}
              <span className="text-coral-light border-b-2 border-coral/80 pb-0.5 not-italic font-normal">
                {vision.highlights.opportunity}
              </span>
              {vision.statementSuffix}”
            </blockquote>
            <p className="mt-3.5 text-[10px] uppercase tracking-[0.15em] text-forest-light/75">
              {vision.reference}
            </p>
          </motion.div>
        </div>

        {/* Bottom Row: 3 Interactive Expanding Accordion Pillar Cards */}
        <div
          onMouseLeave={() => setHoveredId(null)}
          className="mt-9 flex flex-col lg:flex-row gap-3.5 lg:gap-4 lg:h-[340px]"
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
                  'group relative overflow-hidden rounded-2xl text-left flex flex-col justify-between p-5 sm:p-6 bg-[#130829] focus:outline-none focus-visible:ring-2 focus-visible:ring-coral',
                  'transition-[flex-grow,min-height,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  isActive
                    ? 'lg:flex-[2] min-h-[250px] lg:min-h-0 shadow-[0_22px_48px_rgba(8,2,24,0.52)]'
                    : hasAnyActive
                      ? 'lg:flex-[1] min-h-[140px] lg:min-h-0'
                      : 'lg:flex-1 min-h-[175px] lg:min-h-0'
                )}
                style={{
                  border: isActive
                    ? '1px solid rgba(255, 185, 109, 0.35)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                {/* Background Photo */}
                <div className="absolute inset-0">
                  <ImagePlaceholder
                    src={resolvePillarImage(pillar.imageKey)}
                    alt={pillar.imageAlt}
                    className="w-full h-full"
                    imgClassName={cn(
                      'transition-[filter,transform,opacity] duration-500 ease-out',
                      isActive
                        ? 'grayscale-0 scale-105 opacity-100'
                        : 'grayscale scale-100 opacity-50'
                    )}
                  />
                  {/* Slightly darker bottom gradient blending naturally into the purple backdrop */}
                  <div
                    className={cn(
                      'absolute inset-0 transition-opacity duration-500',
                      isActive ? 'opacity-90' : 'opacity-100'
                    )}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(19,8,41,0.5) 0%, rgba(19,8,41,0.42) 40%, rgba(14,5,32,0.96) 100%)',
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
                        : 'bg-white/10 border-white/18 text-white/75'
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
  );
}
