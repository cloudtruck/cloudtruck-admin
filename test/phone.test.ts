import { describe, it, expect } from 'vitest';
import { formatPhone, toTelHref, normalizePhoneQuery } from '../src/lib/phone';

describe('formatPhone', () => {
  it('formats 12-digit 91 numbers', () => {
    expect(formatPhone('919876543210')).toBe('+91 98765 43210');
  });
  it('formats 10-digit numbers', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });
  it('returns other values unchanged', () => {
    expect(formatPhone('12345')).toBe('12345');
    expect(formatPhone('+44 20 7946 0958')).toBe('+44 20 7946 0958');
    expect(formatPhone('129876543210')).toBe('129876543210');
  });
  it('returns empty string for empty input', () => {
    expect(formatPhone('')).toBe('');
    expect(formatPhone(null)).toBe('');
    expect(formatPhone(undefined)).toBe('');
  });
});

describe('toTelHref', () => {
  it('builds +91 href for 10/12-digit Indian forms', () => {
    expect(toTelHref('919876543210')).toBe('tel:+919876543210');
    expect(toTelHref('9876543210')).toBe('tel:+919876543210');
  });
  it('keeps leading + only if input had one', () => {
    expect(toTelHref('+442079460958')).toBe('tel:+442079460958');
    expect(toTelHref('02079460958')).toBe('tel:02079460958');
  });
  it('handles empty', () => {
    expect(toTelHref('')).toBe('tel:');
    expect(toTelHref(undefined)).toBe('tel:');
  });
});

describe('normalizePhoneQuery', () => {
  it('keeps digits only', () => {
    expect(normalizePhoneQuery('98765 43')).toBe('9876543');
  });
  it('strips leading 91 when result is 12 digits', () => {
    expect(normalizePhoneQuery('+91 98765 43210')).toBe('9876543210');
    expect(normalizePhoneQuery('919876543210')).toBe('9876543210');
  });
  it('does not strip a partial 91 prefix', () => {
    expect(normalizePhoneQuery('91')).toBe('91');
    expect(normalizePhoneQuery('9198')).toBe('9198');
  });
});
