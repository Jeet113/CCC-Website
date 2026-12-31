import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, ArrowUpRight, Mic2 } from 'lucide-react';
import { getEventImage } from '../../config/assets';
import { cn } from '../../utils/helpers';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { getEventStatusStyle } from './eventStatus';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const DEMO_SPEAKER_SLOTS = [
  { initials: 'S1', role: 'Keynote Slot (Demo)', bg: 'bg-[#4C148A]' },
  { initials: 'S2', role: 'Industry Panel (Demo)', bg: 'bg-[#FF6002]' },
  { initials: 'S3', role: 'Alumni Lead (Demo)', bg: 'bg-[#6D28D9]' },
  { initials: 'S4', role: 'HR Strategist (Demo)', bg: 'bg-[#2A1D4C]' },
];

function computeRemaining(isoDate) {
  const target = new Date(`${isoDate}T09:00:00`).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target) || diff <= 0) {
    return null;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function CountdownBlock({ isoDate }) {
  const [remaining, setRemaining] = useState(() => computeRemaining(isoDate));

  useEffect(() => {
    setRemaining(computeRemaining(isoDate));
    const timer = setInterval(() => {
      setRemaining(computeRemaining(isoDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [isoDate]);

  if (!remaining) {
    return (
      <div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#E88C54] mb-2">
          Event Status
        </p>
        <p className="font-serif text-lg text-white/85">Concluded</p>
        <p className="text-[11px] text-white/45 mt-0.5">Archive highlight</p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: String(remaining.days).padStart(2, '0') },
    { label: 'Hrs', value: String(remaining.hours).padStart(2, '0') },
    { label: 'Min', value: String(remaining.minutes).padStart(2, '0') },
    { label: 'Sec', value: String(remaining.seconds).padStart(2, '0') },
  ];

  return (
    <div>
      <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#E88C54] mb-2.5">
        Starts In
      </p>
      <div className="flex items-center gap-2 sm:gap-2.5">
        {units.map((u, idx) => (
          <div key={u.label} className="flex items-center gap-2 sm:gap-2.5">
            <div className="text-center min-w-[30px]">
              <span className="block font-serif text-xl sm:text-2xl leading-none text-white tabular-nums">
                {u.value}
              </span>
              <span className="block mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/45">
                {u.label}
              </span>
            </div>
            {idx < units.length - 1 && (
              <span className="text-white/25 font-light -mt-3.5 select-none">:</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Bento Split Spotlight Event matching the #140E21 / purple / orange editorial language.
 */
export default function EventSpotlight({ event, onSelect }) {
  if (!event) return null;
  const statusStyle = getEventStatusStyle(event.status);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
      onClick={() => onSelect?.(event)}
      className="group cursor-pointer rounded-3xl bg-[#140E21] text-white border border-white/[0.12] overflow-hidden grid lg:grid-cols-12 shadow-[0_22px_54px_rgba(11,0,38,0.18)]"
    >
      {/* Left Bento Tile: Full-Bleed Event Photography */}
      <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[320px] lg:min-h-[380px] overflow-hidden border-b lg:border-b-0 lg:border-r border-white/[0.12]">
        <ImagePlaceholder
          src={getEventImage(event.imageKey)}
          alt={event.title}
          label={event.category}
          className="w-full h-full"
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(20,14,33,0.18) 0%, rgba(20,14,33,0.08) 45%, rgba(20,14,33,0.82) 100%)',
          }}
        />

        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-coral text-white text-[9.5px] font-semibold uppercase tracking-[0.16em]">
            Spotlight · {event.category}
          </span>
        </div>

        <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3 text-[11px] text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#FFB96D]" />
            <span className="tabular-nums">{event.displayDate}</span>
          </span>
          <span className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-white/60">
            Demo Listing
          </span>
        </div>
      </div>

      {/* Right Bento Stack: Hairline-Divided Details, Countdown/Speakers, & Action Bar */}
      <div className="lg:col-span-6 flex flex-col">
        {/* Top Cell: Event Details */}
        <div className="p-6 sm:p-7 border-b border-white/[0.12] flex-1">
          <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
            <span
              className={cn(
                'px-2.5 py-0.5 rounded-full text-[9.5px] uppercase tracking-[0.14em]',
                statusStyle.featuredBadge
              )}
            >
              {event.status}
            </span>
            {typeof event.seatsLeft === 'number' && event.seatsLeft > 0 && (
              <span className="font-mono text-[10px] tracking-[0.12em] text-[#FFB96D] tabular-nums">
                {event.seatsLeft} seats left
              </span>
            )}
          </div>

          <h3 className="font-serif font-light text-2xl sm:text-[1.95rem] leading-[1.18] tracking-[-0.015em] text-white group-hover:text-[#FFB96D] transition-colors">
            {event.title}
          </h3>

          <p className="mt-3 text-xs sm:text-[13.5px] leading-[1.68] text-[#B9B4C7]">
            {event.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
              <span>{event.time}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E88C54] shrink-0" />
              <span>{event.location}</span>
            </span>
          </div>
        </div>

        {/* Middle Bento Row: Countdown Timer + Speaker Avatar Stack */}
        <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-white/[0.12]">
          <div className="p-5 sm:px-7 sm:py-5 border-b sm:border-b-0 sm:border-r border-white/[0.12]">
            <CountdownBlock isoDate={event.date} />
          </div>

          <div className="p-5 sm:px-7 sm:py-5 flex flex-col justify-center">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#B7A7E6] mb-2.5 inline-flex items-center gap-1.5">
              <Mic2 className="w-3 h-3" />
              <span>Featured Speakers</span>
            </p>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {DEMO_SPEAKER_SLOTS.map((speaker) => (
                  <span
                    key={speaker.initials}
                    title={speaker.role}
                    className={cn(
                      'w-8 h-8 rounded-full border-2 border-[#140E21] flex items-center justify-center font-mono text-[9.5px] font-semibold text-white',
                      speaker.bg
                    )}
                  >
                    {speaker.initials}
                  </span>
                ))}
                <span className="w-8 h-8 rounded-full border-2 border-[#140E21] bg-white/10 flex items-center justify-center font-mono text-[9px] text-white/85">
                  +2
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-white leading-tight">
                  6 Guest Slots
                </p>
                <p className="text-[10px] text-white/45 leading-tight mt-0.5">
                  TBA · Demo placeholders
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Row */}
        <div className="px-6 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
          <span className="text-[11px] text-white/60">
            Entry: <strong className="text-white/90 font-medium">{event.fee}</strong>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(event);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-coral text-white font-semibold px-5 py-2.5 text-[10.5px] uppercase tracking-[0.12em] hover:bg-coral-dark transition-colors"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
