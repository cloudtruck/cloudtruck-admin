const digitsOf = (value: string): string => value.replace(/\D/g, '');

/** Returns the 10-digit national number for Indian 10/12-digit forms, else null. */
function indianNational(phone: string): string | null {
  const trimmed = phone.trim();
  if (/^\d{10}$/.test(trimmed)) return trimmed;
  if (/^91\d{10}$/.test(trimmed)) return trimmed.slice(2);
  return null;
}

/** Display form: '+91 XXXXX XXXXX' for Indian numbers; anything else unchanged. */
export function formatPhone(phone?: string | null): string {
  if (!phone) return '';
  const national = indianNational(phone);
  return national ? `+91 ${national.slice(0, 5)} ${national.slice(5)}` : phone;
}

/** tel: link. Indian forms become +91XXXXXXXXXX; others keep a '+' only if present. */
export function toTelHref(phone?: string | null): string {
  if (!phone) return 'tel:';
  const national = indianNational(phone);
  if (national) return `tel:+91${national}`;
  return `tel:${phone.trim().startsWith('+') ? '+' : ''}${digitsOf(phone)}`;
}

/** Digits-only search query; a leading 91 is dropped when it yields a 12-digit number. */
export function normalizePhoneQuery(query: string): string {
  const digits = digitsOf(query);
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}
