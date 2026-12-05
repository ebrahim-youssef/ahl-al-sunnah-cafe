/** Small text helpers for Café module areas that read untrusted form input. */

/** Trimmed text, or '' for anything that is not a string. */
export const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits become 0-9, as keyboards may type either. */
export const toWesternDigits = (text: string) => text.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf))

/** Digits with optional spaces or dashes and an optional leading +, holding 8 to 15 digits. */
export const isPhoneNumber = (phone: string) => {
  if (!/^\+?[0-9][0-9\s-]*$/.test(phone)) return false
  const digits = phone.replace(/\D/g, '').length
  return digits >= 8 && digits <= 15
}
