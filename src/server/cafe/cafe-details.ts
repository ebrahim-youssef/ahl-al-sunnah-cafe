import { eq } from 'drizzle-orm'
import { SETTINGS_ID, settings } from '../schema'
import type { CafeContext } from './context'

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

export function cafeDetailsOperations({ db }: CafeContext) {
  return {
    async getCafeDetails(): Promise<CafeDetails> {
      const [row] = await db
        .select({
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
        })
        .from(settings)
        .where(eq(settings.id, SETTINGS_ID))
      if (!row) throw new Error('Café Details are missing: apply the database migrations')
      return row
    },
  }
}
