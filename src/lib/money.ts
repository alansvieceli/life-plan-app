export const MAX_PRICE_CENTS = 9_999_999;

export function formatCents(cents: number): string {
  const reais = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, '.');
  const rest = String(cents % 100).padStart(2, '0');
  return `R$ ${reais},${rest}`;
}

export function centsFromDigits(text: string): number | null {
  const digits = text.replace(/\D/g, '').slice(0, 7);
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
