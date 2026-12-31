/**
 * Consistent Visual Status System for Events
 * - Urgent (Limited Seats): Solid Electric Orange
 * - Active (Registration Open): Solid Royal Purple
 * - Completed: Muted Slate
 * - Coming Soon: Soft Lavender
 */
export const EVENT_STATUS_STYLES = {
  'Limited Seats': {
    badge: 'bg-coral text-white font-semibold',
    featuredBadge: 'bg-coral text-white font-semibold',
    chip: 'bg-coral text-white hover:bg-coral-dark',
    dot: 'bg-coral',
  },
  'Registration Open': {
    badge: 'bg-forest text-white font-medium',
    featuredBadge: 'bg-forest-mid text-white border border-white/20 font-medium',
    chip: 'bg-forest text-white hover:bg-forest-dark',
    dot: 'bg-forest',
  },
  Completed: {
    badge: 'bg-slate-600 text-slate-50 font-medium',
    featuredBadge: 'bg-slate-600 text-slate-50 border border-white/15 font-medium',
    chip: 'bg-slate-500 text-white hover:bg-slate-600',
    dot: 'bg-slate-500',
  },
  'Coming Soon': {
    badge: 'bg-sand text-forest-dark border border-forest/20 font-medium',
    featuredBadge: 'bg-sand-light/20 text-white border border-white/25 font-medium',
    chip: 'bg-sand text-forest-dark border border-forest/20 hover:bg-forest-light/60',
    dot: 'bg-forest-mid/60',
  },
};

export function getEventStatusStyle(status) {
  return (
    EVENT_STATUS_STYLES[status] || {
      badge: 'bg-forest text-white font-medium',
      featuredBadge: 'bg-forest-mid text-white font-medium',
      chip: 'bg-forest text-white hover:bg-forest-dark',
      dot: 'bg-forest',
    }
  );
}
