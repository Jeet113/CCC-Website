import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Expand, Pause, Play, X } from 'lucide-react';
import { RECENT_HIGHLIGHTS } from '../../data/highlights';
import { ASSETS, getEventImage } from '../../config/assets';
import ImagePlaceholder from '../common/ImagePlaceholder';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

function resolveHighlightImage(imageKey) {
  if (imageKey === 'about') return ASSETS.aboutImage;
  if (imageKey === 'campus') return ASSETS.heroPoster;
  return getEventImage(imageKey);
}

/**
 * Interactive 3D Rotating Sphere / Orbital Carousel for Recent Highlights.
 * Uses direct DOM transform3d updates inside requestAnimationFrame for buttery
 * 60/120fps motion with zero per-frame React re-renders.
 */
export default function HighlightsSection() {
  const items = RECENT_HIGHLIGHTS;
  const count = items.length;
  const stepAngle = (Math.PI * 2) / count;
  const prefersReduced = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [activePhoto, setActivePhoto] = useState(null);
  const [paused, setPaused] = useState(false);

  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const stateRef = useRef({
    angle: 0,
    targetAngle: null,
    isDragging: false,
    isHovered: false,
    dragStartX: 0,
    dragStartAngle: 0,
    moved: false,
    lastActive: 0,
    radiusX: 290,
    radiusZ: 190,
    tiltY: 42,
  });

  // Update responsive 3D sphere radii based on stage width
  useEffect(() => {
    const updateRadii = () => {
      const w = stageRef.current?.clientWidth || 800;
      const st = stateRef.current;
      if (w < 520) {
        st.radiusX = Math.max(125, w * 0.36);
        st.radiusZ = 115;
        st.tiltY = 24;
      } else if (w < 820) {
        st.radiusX = w * 0.36;
        st.radiusZ = 165;
        st.tiltY = 32;
      } else {
        st.radiusX = Math.min(390, w * 0.36);
        st.radiusZ = 225;
        st.tiltY = 40;
      }
    };
    updateRadii();
    window.addEventListener('resize', updateRadii, { passive: true });
    return () => window.removeEventListener('resize', updateRadii);
  }, []);

  // Main 3D orbital animation loop (pure GPU translate3d + scale, zero setState spam)
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const st = stateRef.current;

      if (st.targetAngle !== null) {
        const diff = st.targetAngle - st.angle;
        if (Math.abs(diff) < 0.002) {
          st.angle = st.targetAngle;
          st.targetAngle = null;
        } else {
          st.angle += diff * Math.min(1, dt * 6.5);
        }
      } else if (!st.isDragging && !st.isHovered && !paused && !activePhoto && !prefersReduced) {
        // Gentle continuous 3D orbit rotation
        st.angle -= dt * 0.24;
      }

      // Compute which item is currently closest to the front (angle + i*step ≈ 0 mod 2π)
      let closestIdx = 0;
      let maxZ = -Infinity;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = st.angle + i * stepAngle;
        const x = Math.sin(theta) * st.radiusX;
        const z = Math.cos(theta) * st.radiusZ;
        // Subtle tilted spherical orbit curve along Y
        const y = -Math.sin(theta) * 14 + Math.cos(theta) * (st.tiltY * 0.38) - (z / st.radiusZ) * 10;

        // Normalize depth: 0 (back) -> 1 (front)
        const depth = (z + st.radiusZ) / (2 * st.radiusZ);
        const scale = 0.5 + depth * 0.62;
        const opacity = 0.28 + depth * 0.72;
        const zIndex = Math.round(depth * 100);

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = depth > 0.78 ? 'none' : `brightness(${(0.55 + depth * 0.45).toFixed(2)})`;

        if (z > maxZ) {
          maxZ = z;
          closestIdx = i;
        }
      }

      if (closestIdx !== st.lastActive) {
        st.lastActive = closestIdx;
        setActiveIndex(closestIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [count, stepAngle, paused, activePhoto, prefersReduced]);

  // Lightbox keyboard Escape handler
  useEffect(() => {
    if (!activePhoto) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activePhoto]);

  const rotateToIndex = useCallback(
    (index) => {
      const st = stateRef.current;
      const desired = -index * stepAngle;
      // Pick shortest rotational path
      let diff = desired - st.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      st.targetAngle = st.angle + diff;
    },
    [stepAngle]
  );

  const rotateStep = (dir) => {
    const next = (activeIndex + dir + count) % count;
    rotateToIndex(next);
  };

  // Pointer drag-to-spin handlers
  const handlePointerDown = (e) => {
    const st = stateRef.current;
    st.isDragging = true;
    st.targetAngle = null;
    st.dragStartX = e.clientX;
    st.dragStartAngle = st.angle;
    st.moved = false;
  };

  const handlePointerMove = (e) => {
    const st = stateRef.current;
    if (!st.isDragging) return;
    const dx = e.clientX - st.dragStartX;
    if (Math.abs(dx) > 5) st.moved = true;
    st.angle = st.dragStartAngle + dx * 0.0055;
  };

  const handlePointerUp = () => {
    stateRef.current.isDragging = false;
  };

  const current = items[activeIndex] || items[0];
  const dialCircumference = 2 * Math.PI * 24;
  const dialProgress = (activeIndex + 1) / count;

  return (
    <section
      className="relative py-12 sm:py-16 overflow-hidden text-[#FAF8F5]"
      style={{
        background:
          'radial-gradient(circle at 50% 52%, rgba(109,40,217,0.34) 0%, rgba(27,14,56,0) 56%), radial-gradient(circle at 82% 16%, rgba(245,161,93,0.14) 0%, transparent 40%), radial-gradient(circle at 16% 84%, rgba(76,20,138,0.28) 0%, transparent 46%), linear-gradient(160deg, #160a30 0%, #1b0e38 50%, #221244 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F5A15D]/45 to-transparent"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Row: Glass Heading Panel + Holographic Dial + Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="rounded-3xl px-5 py-3.5 sm:px-6 sm:py-4 backdrop-blur-md max-w-lg"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(76,20,138,0.16) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 14px 34px rgba(11,4,28,0.34)',
            }}
          >
            <div className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#F5A15D] mb-1.5">
              <span className="w-5 h-px bg-[#F5A15D]" aria-hidden="true" />
              <span>Recent Highlights</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal leading-[1.12] tracking-[-0.02em] text-[#FAF8F5]">
              Moments from our{' '}
              <span
                className="italic text-[#F5A15D]"
                style={{ textShadow: '0 0 20px rgba(245,161,93,0.45)' }}
              >
                community.
              </span>
            </h2>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            {/* Holographic progress gauge */}
            <div
              aria-hidden="true"
              className="hidden sm:flex relative w-14 h-14 items-center justify-center rounded-full backdrop-blur-md"
              style={{
                background: 'rgba(22,10,46,0.6)',
                border: '1px solid rgba(221,214,254,0.2)',
              }}
            >
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="rgba(221,214,254,0.16)"
                  strokeWidth="2"
                  strokeDasharray="3 4"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="#F5A15D"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={dialCircumference}
                  strokeDashoffset={dialCircumference * (1 - dialProgress)}
                  style={{ transition: 'stroke-dashoffset 0.45s ease' }}
                />
              </svg>
              <span className="absolute font-serif text-[11.5px] tabular-nums text-[#FAF8F5]">
                0{activeIndex + 1}/0{count}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume orbit' : 'Pause orbit'}
              className="w-9 h-9 rounded-full border border-white/25 bg-[#160a2e]/60 text-[#FAF8F5] flex items-center justify-center hover:border-[#F5A15D] hover:text-[#F5A15D] transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => rotateStep(-1)}
              aria-label="Rotate sphere left"
              className="w-9 h-9 rounded-full border border-white/25 bg-[#160a2e]/60 text-[#FAF8F5] flex items-center justify-center hover:bg-white hover:text-[#1b0e38] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => rotateStep(1)}
              aria-label="Rotate sphere right"
              className="w-9 h-9 rounded-full border border-white/25 bg-[#160a2e]/60 text-[#FAF8F5] flex items-center justify-center hover:bg-white hover:text-[#1b0e38] transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3D Rotating Sphere Stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => {
            stateRef.current.isHovered = true;
          }}
          onMouseLeave={() => {
            stateRef.current.isHovered = false;
            stateRef.current.isDragging = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-[300px] sm:h-[370px] lg:h-[420px] cursor-grab active:cursor-grabbing select-none touch-pan-y"
        >
          {/* Orbiting Rectangular 3D Photo Cards */}
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  if (stateRef.current.moved) return;
                  if (isActive) setActivePhoto(item);
                  else rotateToIndex(idx);
                }}
                aria-label={`${item.title}${isActive ? ' — click to enlarge' : ' — rotate to front'}`}
                className="group absolute left-1/2 top-1/2 w-[250px] h-[168px] sm:w-[340px] sm:h-[228px] lg:w-[400px] lg:h-[268px] rounded-2xl p-1.5 focus:outline-none will-change-transform"
                style={{
                  background: isActive
                    ? 'linear-gradient(145deg, rgba(245,161,93,0.95) 0%, rgba(255,255,255,0.4) 55%, rgba(245,161,93,0.7) 100%)'
                    : 'linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(109,40,217,0.3) 100%)',
                  boxShadow: isActive
                    ? '0 0 34px rgba(245,161,93,0.42), 0 22px 44px rgba(8,2,24,0.65)'
                    : '0 14px 28px rgba(8,2,24,0.48)',
                }}
              >
                <div className="relative w-full h-full rounded-[12px] overflow-hidden bg-[#120829]">
                  <ImagePlaceholder
                    src={resolveHighlightImage(item.imageKey)}
                    alt={item.title}
                    className="w-full h-full pointer-events-none"
                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {/* Subtle glass sheen & edge depth */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[12px]"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 40%, rgba(11,4,28,0.36) 100%)',
                    }}
                  />
                  {isActive && (
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#160a2e]/82 backdrop-blur-md border border-white/20 text-[9px] uppercase tracking-[0.14em] text-[#FAF8F5] inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-2.5 h-2.5 text-[#F5A15D]" />
                      <span>View</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Sphere Caption Bar */}
        <div className="mt-2 flex flex-col items-center text-center gap-3">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div
                key={current.id + '-info'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="rounded-full px-5 py-2.5 backdrop-blur-md max-w-lg"
                style={{
                  background: 'rgba(22,10,46,0.78)',
                  border: '1px solid rgba(245,161,93,0.4)',
                  boxShadow: '0 10px 26px rgba(11,4,28,0.42)',
                }}
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#F5A15D]">
                  0{activeIndex + 1} · {current.category}
                </p>
                <h3 className="font-serif text-sm sm:text-base text-[#FAF8F5] leading-snug">
                  {current.title}
                </h3>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#DDD6FE]/60">
            Drag to orbit · Click front photo to enlarge
          </p>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6"
          >
            <div
              className="absolute inset-0 bg-[#120829]/88 backdrop-blur-sm"
              onClick={() => setActivePhoto(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="relative w-full max-w-3xl bg-[#1b0e38] rounded-[20px] overflow-hidden shadow-2xl"
              style={{ border: '1px solid rgba(255, 255, 255, 0.16)' }}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close highlight preview"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-[#1b0e38]/80 border border-white/20 text-[#FAF8F5] flex items-center justify-center hover:bg-coral hover:border-coral hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[16/10] overflow-hidden bg-[#120829]">
                <ImagePlaceholder
                  src={resolveHighlightImage(activePhoto.imageKey)}
                  alt={activePhoto.title}
                  className="w-full h-full"
                />
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5A15D] mb-1">
                  {activePhoto.category} · {activePhoto.edition}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#FAF8F5]">
                  {activePhoto.title}
                </h3>
                <p className="mt-2 text-sm text-[#DDD6FE]/85 leading-relaxed">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
