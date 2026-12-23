// Chart tokens for the dark dashboard. Validated (dark mode, surface #0e0e0e):
// blue/orange pass CVD separation (ΔE 27.5) and contrast >= 3:1.
export const SPENDING = '#338ced'; // series 1: spending, everywhere on the page
export const INCOME = '#e76624'; // series 2: income
export const REFERENCE = 'rgba(255,255,255,0.38)'; // last month / averages: muted reference, not a series
export const GRID = 'rgba(255,255,255,0.06)';
export const AXIS_TEXT = 'rgba(255,255,255,0.35)';

export const tooltipStyle = {
  background: 'rgba(10,10,10,0.97)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '12px',
  fontWeight: 700,
  padding: '8px 12px',
};

export const money = (n: number, digits = 0) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

export const monthLabel = (month: string, style: 'short' | 'long' = 'long') => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: style, year: 'numeric', timeZone: 'UTC' });
};
