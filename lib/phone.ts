/** Bangla digits → ASCII digits: "০১৭" → "017". */
export function toAsciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
}

/**
 * Accepts Bangla digits, spaces, dashes and a +880 / 880 prefix.
 * "+৮৮০ ১৭১১-০০০০০১" → "01711000001".
 */
export function normalisePhone(raw: string): string {
  let phone = toAsciiDigits(raw).replace(/[\s-]/g, "");
  if (phone.startsWith("+880")) phone = "0" + phone.slice(4);
  else if (phone.startsWith("880")) phone = "0" + phone.slice(3);
  return phone;
}

export const BD_MOBILE = /^01[3-9]\d{8}$/;
