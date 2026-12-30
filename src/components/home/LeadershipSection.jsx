import { motion } from 'framer-motion';
import { ASSETS } from '../../config/assets';
import { LEADERSHIP_MESSAGES } from '../../data/leadership';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

/**
 * Clean 3-column centered "Words from Our Leadership" layout
 * with circular portraits, vertical hairline dividers, and orange accent lines.
 */
export default function LeadershipSection() {
  return (
    <section className="relative bg-white py-16 sm:py-20 lg:py-24 border-t border-line/60">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Centered Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="text-center max-w-2xl mx-auto mb-12 sm:mb-14"
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-forest">
            Words from Our Leadership
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-muted leading-relaxed">
            Guidance and vision from the people steering CUET Career Club forward.
          </p>
          <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-muted/75">
            Demo Statements Only — Replace in Phase 2
          </p>
        </motion.div>

        {/* 3-Column Hairline-Divided Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-line/80 gap-y-12 md:gap-y-0">
          {LEADERSHIP_MESSAGES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.08,
                ease: EDITORIAL_EASE,
              }}
              className="group flex flex-col items-center text-center px-4 sm:px-7 lg:px-9"
            >
              {/* Circular Portrait */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden mb-7 ring-2 ring-sand shadow-[0_10px_28px_rgba(35,25,66,0.1)] transition-transform duration-300 group-hover:scale-[1.04]">
                <ImagePlaceholder
                  src={ASSETS.leadershipImages[item.id] || null}
                  name={item.name}
                  alt={item.name}
                  tone={item.avatarTone}
                  variant="portrait"
                  label=""
                  className="w-full h-full [&>span:first-of-type]:text-2xl [&>span:last-of-type]:hidden"
                />
              </div>

              {/* Italic Quote */}
              <blockquote className="text-[14px] sm:text-[15px] italic leading-[1.75] text-charcoal/85 max-w-xs flex-1">
                “{item.quote}”
              </blockquote>

              {/* Name + Flanked Role/Department */}
              <div className="mt-7 w-full max-w-[290px]">
                <p className="font-sans font-bold text-[15px] sm:text-base text-forest leading-snug">
                  {item.name}
                </p>

                <div className="mt-2.5 flex items-center justify-center gap-3">
                  <span
                    aria-hidden="true"
                    className="w-5 h-[1.5px] bg-coral shrink-0"
                  />
                  <div className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.06em] leading-[1.55] text-muted">
                    <p className="font-medium text-charcoal/75">{item.roleLabel}</p>
                    <p>{item.department}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="w-5 h-[1.5px] bg-coral shrink-0"
                  />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
