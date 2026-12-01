import type { Category } from '../types'

export const categories: Category[] = [
  { id: 'hot-drinks', name: 'المشروبات الساخنة', slug: 'hot-drinks', order: 1 },
  { id: 'cold-drinks', name: 'المشروبات الباردة', slug: 'cold-drinks', order: 2 },
  { id: 'coffee', name: 'القهوة', slug: 'coffee', order: 3 },
  { id: 'juices', name: 'العصائر', slug: 'juices', order: 4 },
  { id: 'desserts', name: 'الحلويات', slug: 'desserts', order: 5 },
  { id: 'snacks', name: 'الوجبات الخفيفة', slug: 'snacks', order: 6 },
]
