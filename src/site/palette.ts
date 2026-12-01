// Clearday's colours. The page is white and pale aqua; the ONE accent colours
// buttons, links and the selected answers of the request form. The owner picks
// it in the dashboard from this list and nothing else: every value keeps white
// text readable on it AND stays readable as text on white, paper, mist and sky
// (WCAG AA, 4.5:1 or more — measured values beside each). The lemon highlight
// is fixed: it only ever carries ink text (11.65:1).

export const ACCENTS = [
  { value: '#0a6b78', label: 'Harbour' }, // 6.20:1 on white · 5.10:1 on sky
  { value: '#2148a8', label: 'Cobalt' }, // 8.21:1 · 6.76:1
  { value: '#2d6a45', label: 'Fern' }, // 6.44:1 · 5.30:1
  { value: '#71407e', label: 'Plum' }, // 7.67:1 · 6.32:1
  { value: '#36495a', label: 'Slate' }, // 9.30:1 · 7.66:1
  { value: '#9a4a2c', label: 'Terracotta' }, // 6.19:1 · 5.10:1
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states (contrast only goes up). */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.8);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

/** A very light tint of the accent for selected answers and quiet panels (decorative; text on it stays ink). */
export function accentTint(value: string, amount = 0.9): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount) + 255 * amount);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
