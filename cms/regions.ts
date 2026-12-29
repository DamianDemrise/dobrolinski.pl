import type { BlockType } from './types'

/**
 * Obszar layoutu każdego typu bloku. Jedno źródło dla schematu (schema.ts)
 * i dla renderera w publicznym bundlu (bez ładowania definicji pól).
 */
export const blockRegions: Record<BlockType, string> = {
  'film-hero': 'scenes',
  'film-scene': 'scenes',
  'country-list': 'scenes',
  'home-intro': 'scenes',
  'post-list': 'scenes',
  'film-player': 'player',
  'post-header': 'post',
  'post-text': 'post',
  'post-image': 'post',
  'site-footer': 'footer',
  'back-link': 'back',
  'privacy-document': 'main',
  'ebook-hero': 'ebook',
  'ebook-contents': 'ebook',
  'ebook-form': 'ebook',
}

export const layoutRegions = {
  home: ['scenes', 'footer'],
  film: ['player', 'footer'],
  post: ['post', 'footer'],
  document: ['main', 'back'],
  // Własny obszar: bloki ebooka nie trafiają do palety innych stron.
  ebook: ['ebook', 'back'],
} as const

export type LayoutName = keyof typeof layoutRegions
