import { formatCents, isValidPriceCents, maskCents, nextPriceCents } from './money';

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
    [15000000, 'R$ 150.000,00'],
    [999999999999999, 'R$ 9.999.999.999.999,99'],
  ])('formats %i', (cents, expected) => {
    expect(formatCents(cents)).toBe(expected);
  });

  it('uses a plain space after R$', () => {
    expect(formatCents(123456).charCodeAt(2)).toBe(32);
  });
});

describe('nextPriceCents from an empty field', () => {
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
    ['9999999', 9999999],
    ['15000000', 15000000],
    ['R$ 150.000,00', 15000000],
    ['999999999999999', 999999999999999],
    ['9999999999999999', null],
  ])('parses %j', (text, expected) => {
    expect(nextPriceCents(null, text)).toBe(expected);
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
  it.each([0, 1, 9999999, 999999999999999])('accepts %p', (value) => {
    expect(isValidPriceCents(value)).toBe(true);
  });

  it.each([-1, 1.5, 1000000000000000, '100', Number.NaN, undefined])(
    'rejects %p',
    (value) => {
      expect(isValidPriceCents(value)).toBe(false);
    },
  );
});

describe('nextPriceCents', () => {
  it.each([
    [1234567, 'R$ 912.345,67', 91234567],
    [1234567, 'R$ 12.345,679', 12345679],
    [999999999999999, 'R$ 9.999.999.999.999,991', 999999999999999],
    [null, '1234567890123456', null],
    [12, 'R$ 0,123', 123],
    [123, 'R$ 12,3', 123],
    [1234, 'R$ 12,3', 123],
    [5, '', null],
  ])('from %p with %j gives %p', (previous, text, expected) => {
    expect(nextPriceCents(previous, text)).toBe(expected);
  });
});
