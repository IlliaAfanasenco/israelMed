const ISRAEL_COUNTRY_CODE = '972';

/**
 * Converts a typed phone number to the format WhatsApp uses: digits only, with a country code.
 * Returns null when the text cannot be a phone number.
 */
export function normalizePhoneNumber(typedNumber: string): string | null {
  const trimmedNumber = typedNumber.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmedNumber)) return null;

  let digits = trimmedNumber.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = ISRAEL_COUNTRY_CODE + digits.slice(1);

  // "+972 (0)50..." is a common way to write Israeli numbers
  if (digits.startsWith(`${ISRAEL_COUNTRY_CODE}0`)) digits = ISRAEL_COUNTRY_CODE + digits.slice(4);

  return /^[1-9]\d{9,14}$/.test(digits) ? digits : null;
}

export function formatPhoneNumber(phoneNumber: string): string {
  const israeliMobile = /^972(\d{2})(\d{3})(\d{4})$/.exec(phoneNumber);
  return israeliMobile
    ? `+972 ${israeliMobile[1]}-${israeliMobile[2]}-${israeliMobile[3]}`
    : `+${phoneNumber}`;
}
