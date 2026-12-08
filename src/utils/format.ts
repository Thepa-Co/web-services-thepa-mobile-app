const locale = 'fr-FR';

export const formatPrice = (cents: number): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);

export const formatTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

export const formatDuration = (minutes: number): string =>
  `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;

export const formatLongDate = (iso: string): string => {
  const s = new Date(iso).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Date locale au format YYYY-MM-DD. */
export const toDateKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const nextDays = (count: number, from = new Date()): Date[] =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(from);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });

export const dayLabel = (d: Date, index: number): { top: string; day: string; month: string } => ({
  top:
    index === 0 ? 'Auj.' : index === 1 ? 'Dem.' : d.toLocaleDateString(locale, { weekday: 'short' }).replace('.', ''),
  day: String(d.getDate()),
  month: d.toLocaleDateString(locale, { month: 'short' }).replace('.', ''),
});

export const formatCountdown = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
