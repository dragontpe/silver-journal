export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9 / 5 + 32) * 10) / 10;
}

export function fahrenheitToCelsius(f: number): number {
  return Math.round((f - 32) * 5 / 9 * 10) / 10;
}

export function formatTemp(celsius: number | null | undefined, unit: 'C' | 'F'): string {
  if (celsius == null) return '';
  if (unit === 'F') return `${celsiusToFahrenheit(celsius)}°F`;
  return `${celsius}°C`;
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
