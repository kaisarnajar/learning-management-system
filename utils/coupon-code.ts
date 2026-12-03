// No 0/O or 1/I, so a code read out to a student is not mistyped.
const COUPON_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * A random coupon code for the admin coupon dialogs' "Generate" button:
 * `length` unambiguous letters and digits after an optional prefix (e.g.
 * "SPC-"). Runs in the browser (Web Crypto). The server still checks the
 * code is unique when the coupon is saved.
 */
export function suggestCouponCode(prefix = "", length = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return `${prefix}${Array.from(bytes, (b) => COUPON_CODE_ALPHABET[b % COUPON_CODE_ALPHABET.length]).join("")}`;
}
