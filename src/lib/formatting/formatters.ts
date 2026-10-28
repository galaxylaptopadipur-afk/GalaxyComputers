/**
 * Formatting and localized utilities for Galaxy Computers (Gandhidham, Gujarat)
 */

/**
 * Format numeric value in Indian Rupees (INR)
 * e.g. 28500 -> "₹28,500"
 */
export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return 'Price on Request';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format ISO date string into Indian English readable format
 * e.g. "2026-10-29T00:00:00Z" -> "29 Oct 2026"
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

/**
 * Validate 10-digit Indian mobile number
 * Supports optional +91, 0, or spaces
 */
export function isValidIndianPhone(phone: string): boolean {
  if (!phone) return false;
  // Clean non-digits
  const cleaned = phone.replace(/\D/g, '');
  // If starts with 91 and 12 digits total
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(cleaned.substring(2));
  }
  // If starts with 0 and 11 digits total
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return /^[6-9]\d{9}$/.test(cleaned.substring(1));
  }
  // Standard 10 digits
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Format Indian phone number cleanly
 */
export function formatIndianPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  const tenDigits = cleaned.length >= 10 ? cleaned.slice(-10) : cleaned;
  if (tenDigits.length === 10) {
    return `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;
  }
  return phone;
}

/**
 * Generate WhatsApp click-to-chat URL
 */
export function createWhatsAppLink(phoneNumber: string, prefilledText: string): string {
  const cleaned = phoneNumber.replace(/\D/g, '');
  const recipient = cleaned.startsWith('91') ? cleaned : `91${cleaned.slice(-10)}`;
  const encodedText = encodeURIComponent(prefilledText);
  return `https://wa.me/${recipient}?text=${encodedText}`;
}

/**
 * Generate Slug from string
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}
