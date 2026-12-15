import { centsFromDigits, formatCents, isValidPriceCents, maskCents } from './money';

describe('formatCents', () => {
  it.each([
    [0, 'R$ 0,00'],
    [1, 'R$ 0,01'],
    [99, 'R$ 0,99'],
    [100, 'R$ 1,00'],
    [123456, 'R$ 1.234,56'],
    [9999999, 'R$ 99.999,99'],
    [18754288, 'R$ 187.542,88'],
    [100000000, 'R$ 1.000.000,00'],
  ])('formats %i', (cents, expected) => {
    expect(formatCents(cents)).toBe(expected);
  });

  it('uses a plain space after R$', () => {
    expect(formatCents(123456).charCodeAt(2)).toBe(32);
  });
});

describe('centsFromDigits', () => {
  it.each([
    ['', null],
    ['abc', null],
    ['0', null],
    ['000', null],
    ['1', 1],
    ['12', 12],
    ['1234', 1234],
    ['R$ 12,3', 123],
    ['R$ 1.234,56', 123456],
    ['1.234,56', 123456],
    ['99999999', 9999999],
    ['R$ 99.999,991', 9999999],
  ])('parses %j', (text, expected) => {
    expect(centsFromDigits(text)).toBe(expected);
  });
});

describe('maskCents', () => {
  it('is empty for null', () => {
    expect(maskCents(null)).toBe('');
  });

  it('formats a value', () => {
    expect(maskCents(1234)).toBe('R$ 12,34');
  });
});

describe('isValidPriceCents', () => {
  it.each([0, 1, 9999999])('accepts %p', (value) => {
    expect(isValidPriceCents(value)).toBe(true);
  });

  it.each([-1, 1.5, 10000000, '100', Number.NaN, undefined])('rejects %p', (value) => {
    expect(isValidPriceCents(value)).toBe(false);
  });
});
