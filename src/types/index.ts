export interface Category {
  id: string
  name: string
  slug: string
  order: number
}

export interface Product {
  id: string
  name: string
  categoryId: string
  price: number
  image: string
  description?: string
  available: boolean
}

export type FeedbackType = 'suggestion' | 'complaint' | 'review'

export interface FeedbackFormData {
  type: FeedbackType
  name: string
  phone: string
  rating: number
  message: string
}

export interface SiteConfig {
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
