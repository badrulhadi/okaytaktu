import { describe, expect, it } from 'vitest';
import { inRange, LIMITS, parseHeight, parseMeasure, parseRinggit } from './form';

describe('reading what people type', () => {
  it('reads ringgit', () => {
    expect(parseRinggit('RM 3,500')).toBe(3500);
    expect(parseRinggit('')).toBe(0);
    expect(parseRinggit('abc')).toBe(0);
    expect(parseRinggit('3,500.50')).toBe(3500);
    expect(parseRinggit('3500.')).toBe(3500);
    expect(parseRinggit('3.500')).toBe(3500);
  });

  it('parses heights and weights', () => {
    expect(parseHeight('172.5')).toBe(172.5);
    expect(parseHeight('172 cm')).toBe(172);
    expect(parseHeight('1.72')).toBe(172);
    expect(parseHeight('1,72 m')).toBe(172);
    expect(parseHeight('17')).toBe(17);
    expect(parseHeight('1')).toBe(1);
    expect(parseHeight('2')).toBe(2);
    expect(parseMeasure('65,5')).toBe(65.5);
    expect(parseMeasure('')).toBe(0);
  });
});

describe('form limits', () => {
  it('accepts the ends of each range and rejects just outside', () => {
    for (const limit of Object.values(LIMITS)) {
      expect(inRange(String(limit.min), limit.min, limit)).toBe(true);
      expect(inRange(String(limit.max), limit.max, limit)).toBe(true);
      expect(inRange(String(limit.max + 1), limit.max + 1, limit)).toBe(false);
      if (limit.min > 0) expect(inRange(String(limit.min - 1), limit.min - 1, limit)).toBe(false);
    }
  });

  it('rejects empty, wordy and negative input, but takes a zero EPF balance', () => {
    expect(inRange('', 0, LIMITS.epf)).toBe(false);
    expect(inRange('abc', 0, LIMITS.epf)).toBe(false);
    expect(inRange('-3500', 3500, LIMITS.salary)).toBe(false);
    expect(inRange('0', 0, LIMITS.epf)).toBe(true);
  });
});
