import { eq } from 'drizzle-orm'
import { SETTINGS_ID, settings } from '../schema'
import type { CafeContext } from './context'
import { asText, isPhoneNumber, toWesternDigits } from './text'

export interface CafeDetails {
  name: string
  tagline: string
  heroTitle: string
  heroSubtitle: string
  address: string
  phone: string
  whatsapp: string
  facebook: string
  instagram: string
  workingHours: string
}

/** `message` is Arabic text to show the Owner either way. */
export type UpdateCafeDetailsResult =
  | { ok: true; message: string; cafeDetails: CafeDetails }
  | { ok: false; field: CafeDetailsField; message: string }

export type CafeDetailsField = keyof CafeDetails

interface FieldRule {
  maxLength: number
  /** Arabic message when the text is longer than `maxLength`. */
  tooLong: string
  /** Arabic message when the field is left empty; optional fields have none. */
  required?: string
  /** Turns the trimmed text into its stored form, or returns null when it is not acceptable. */
  parse?: (text: string) => string | null
  /** Arabic message when `parse` refuses the text. */
  invalid?: string
}

/**
 * The text as a link, if it is an https address on a public-looking host. The website puts
 * these links in `href`, so anything else (e.g. `javascript:`) must never be stored.
 */
function asWebLink(text: string): string | null {
  if (!/^https:\/\//i.test(text) || !URL.canParse(text)) return null
  const url = new URL(text)
  return url.protocol === 'https:' && url.hostname.includes('.') && !/\s/.test(text) ? text : null
}

/** Every Café Details field and what it accepts, in the order they are checked. */
const rules: Record<CafeDetailsField, FieldRule> = {
  name: { maxLength: 60, tooLong: 'اسم الكافيه طويل جدًا (60 حرفًا كحد أقصى).', required: 'يرجى كتابة اسم الكافيه.' },
  tagline: { maxLength: 120, tooLong: 'الشعار طويل جدًا (120 حرفًا كحد أقصى).' },
  heroTitle: { maxLength: 80, tooLong: 'عنوان الواجهة طويل جدًا (80 حرفًا كحد أقصى).', required: 'يرجى كتابة عنوان الواجهة.' },
  heroSubtitle: { maxLength: 200, tooLong: 'وصف الواجهة طويل جدًا (200 حرف كحد أقصى).' },
  address: { maxLength: 200, tooLong: 'العنوان طويل جدًا (200 حرف كحد أقصى).' },
  phone: {
    maxLength: 30,
    tooLong: 'رقم الهاتف طويل جدًا.',
    parse: (text) => {
      const phone = toWesternDigits(text)
      return isPhoneNumber(phone) ? phone : null
    },
    invalid: 'يرجى إدخال رقم هاتف صحيح أو ترك الحقل فارغًا.',
  },
  whatsapp: {
    maxLength: 300,
    tooLong: 'رابط واتساب طويل جدًا.',
    parse: asWebLink,
    invalid: 'يرجى إدخال رابط واتساب صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
  },
  facebook: {
    maxLength: 300,
    tooLong: 'رابط فيسبوك طويل جدًا.',
    parse: asWebLink,
    invalid: 'يرجى إدخال رابط فيسبوك صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
  },
  instagram: {
    maxLength: 300,
    tooLong: 'رابط إنستجرام طويل جدًا.',
    parse: asWebLink,
    invalid: 'يرجى إدخال رابط إنستجرام صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
  },
  workingHours: { maxLength: 200, tooLong: 'مواعيد العمل طويلة جدًا (200 حرف كحد أقصى).' },
}

const fields = Object.keys(rules) as CafeDetailsField[]

const columns = {
  name: settings.name,
  tagline: settings.tagline,
  heroTitle: settings.heroTitle,
  heroSubtitle: settings.heroSubtitle,
  address: settings.address,
  phone: settings.phone,
  whatsapp: settings.whatsapp,
  facebook: settings.facebook,
  instagram: settings.instagram,
  workingHours: settings.workingHours,
}

export function cafeDetailsOperations({ db }: CafeContext) {
  return {
    async getCafeDetails(): Promise<CafeDetails> {
      const [row] = await db.select(columns).from(settings).where(eq(settings.id, SETTINGS_ID))
      if (!row) throw new Error('Café Details are missing: apply the database migrations')
      return row
    },

    /**
     * Replaces every Café Details field at once, or refuses with an Arabic message naming the
     * first invalid field. The input arrives untrusted from the network and is checked here.
     */
    async updateCafeDetails(input: CafeDetails): Promise<UpdateCafeDetailsResult> {
      const values = {} as CafeDetails
      for (const field of fields) {
        const rule = rules[field]
        const text = asText(input?.[field])
        if (!text && rule.required) return { ok: false, field, message: rule.required }
        if (text.length > rule.maxLength) return { ok: false, field, message: rule.tooLong }
        const value = text && rule.parse ? rule.parse(text) : text
        if (value === null) return { ok: false, field, message: rule.invalid ?? rule.tooLong }
        values[field] = value
      }
      const [cafeDetails] = await db.update(settings).set(values).where(eq(settings.id, SETTINGS_ID)).returning(columns)
      return { ok: true, message: 'تم حفظ بيانات الكافيه.', cafeDetails }
    },
  }
}
