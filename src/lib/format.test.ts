import { describe, expect, it } from 'vitest';
import { formatRinggit, monthYear, ratio } from './format';

describe('formatting', () => {
  it('formats amounts', () => {
    expect(formatRinggit(10802)).toBe('RM10,802');
    expect(ratio(3500, 2940)).toBe('1.2');
  });

  it('writes a month in both languages', () => {
    expect(monthYear('2027-06-01', 'en')).toBe('June 2027');
    expect(monthYear('2027-06-01', 'ms')).toBe('Jun 2027');
  });
});
