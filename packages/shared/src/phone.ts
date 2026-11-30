/**
 * Bangladeshi mobile numbers: 11 digits starting 013–019 locally,
 * +880 1X XXXX XXXX internationally.
 */
const BD_LOCAL_MOBILE = /^01[3-9]\d{8}$/;

/**
 * Normalises user input to E.164 (`+8801712345678`), or returns null if it is
 * not a valid Bangladeshi mobile number.
 *
 * Accepts: "01712345678", "1712345678", "+8801712345678", "8801712345678",
 * with optional spaces, dashes or brackets.
 */
export function normalizeBDPhone(input: string): string | null {
  let digits = input.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;

  if (digits.startsWith('880')) {
    digits = digits.slice(2); // "8801712…" -> "01712…"
  } else if (digits.length === 10 && digits.startsWith('1')) {
    digits = `0${digits}`; // "1712…" -> "01712…"
  }

  return BD_LOCAL_MOBILE.test(digits) ? `+88${digits}` : null;
}

/**
 * Display format: "+880 1712-345678". Accepts E.164 with or without '+'
 * (Supabase Auth stores phones without the '+'). Returns the input unchanged
 * if it is not a Bangladeshi mobile number.
 */
export function formatBDPhone(phone: string): string {
  const normalized = normalizeBDPhone(phone.startsWith('880') ? `+${phone}` : phone);
  if (!normalized) return phone;
  const national = normalized.slice(4); // "1712345678"
  return `+880 ${national.slice(0, 4)}-${national.slice(4)}`;
}
