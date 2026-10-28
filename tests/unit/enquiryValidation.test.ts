import { describe, it, expect } from 'vitest';
import {
  isValidIndianPhone,
  formatINR,
  formatIndianPhone,
  createWhatsAppLink,
} from '@/lib/formatting/formatters';

describe('Validation & Formatting Helpers', () => {
  describe('Indian Phone Validation (isValidIndianPhone)', () => {
    it('accepts standard 10-digit Indian numbers starting with 6, 7, 8, 9', () => {
      expect(isValidIndianPhone('9825012345')).toBe(true);
      expect(isValidIndianPhone('8765432109')).toBe(true);
      expect(isValidIndianPhone('7012345678')).toBe(true);
      expect(isValidIndianPhone('6351234567')).toBe(true);
    });

    it('accepts numbers with +91 country code prefix or spaces', () => {
      expect(isValidIndianPhone('+91 98250 12345')).toBe(true);
      expect(isValidIndianPhone('+919825012345')).toBe(true);
      expect(isValidIndianPhone('919825012345')).toBe(true);
      expect(isValidIndianPhone('09825012345')).toBe(true);
    });

    it('rejects numbers not starting with 6, 7, 8, 9 or invalid length', () => {
      expect(isValidIndianPhone('1234567890')).toBe(false);
      expect(isValidIndianPhone('5555555555')).toBe(false);
      expect(isValidIndianPhone('98250')).toBe(false);
      expect(isValidIndianPhone('9825012345678')).toBe(false);
      expect(isValidIndianPhone('')).toBe(false);
    });
  });

  describe('INR Formatting (formatINR)', () => {
    it('formats numbers into Indian Rupees currency string', () => {
      const formatted = formatINR(28500);
      expect(formatted).toMatch(/₹\s?28,500/);
    });

    it('returns "Price on Request" for null or undefined prices', () => {
      expect(formatINR(null)).toBe('Price on Request');
      expect(formatINR(undefined)).toBe('Price on Request');
    });
  });

  describe('WhatsApp Link Generator', () => {
    it('generates wa.me link with encoded text and 91 prefix', () => {
      const link = createWhatsAppLink('9825012345', 'Hello Galaxy Computers');
      expect(link).toContain('https://wa.me/919825012345');
      expect(link).toContain('text=Hello%20Galaxy%20Computers');
    });
  });
});
