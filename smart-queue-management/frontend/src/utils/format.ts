function parseDate(iso: string): Date {
  // Server sends up to 9 fractional digits; browsers are only reliable with 3.
  return new Date(iso.replace(/(\.\d{3})\d+/, '$1'));
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return parseDate(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return parseDate(iso).toLocaleDateString();
}

export function formatWait(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return 'Waiting for a counter';
  if (minutes <= 0) return 'Less than 1 min';
  return `About ${minutes} min`;
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong. Please try again.';
}
