const MAX_PRICE_CENTS = 9_999_999;

export function formatCents(cents: number): string {
  const reais = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, '.');
  const rest = String(cents % 100).padStart(2, '0');
  return `R$ ${reais},${rest}`;
}

// A digit past the 7th is ignored wherever it lands: the value stays as it was.
export function nextPriceCents(previous: number | null, text: string): number | null {
  const digits = text.replace(/\D/g, '');
  if (digits.length > 7) return previous;
  const value = digits === '' ? 0 : Number(digits);
  return value === 0 ? null : value;
}

export function maskCents(cents: number | null): string {
  return cents === null ? '' : formatCents(cents);
}

export function isValidPriceCents(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_PRICE_CENTS
  );
}
