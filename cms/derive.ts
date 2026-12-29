/**
 * Wartości wyliczane z treści CMS (bez frameworka): używa ich strona, nuxt.config,
 * dostępy w app/content i testy. Jedno miejsce na formaty, które wcześniej były stałymi w kodzie.
 */
import { isSafeUrl } from '@demrise/cms-core'
import type { PageDocument } from '@demrise/cms-core'
import type { FilmPlayerProps, PostHeaderProps, SiteGlobal } from './types'

export const mailHref = (email: string, subject?: string) =>
  subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`

/** Schema.org Person (kolejność kluczy jak w opublikowanym JSON-LD). */
export const personSchema = (site: SiteGlobal) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  'name': site.name,
  'url': site.url,
  'email': `mailto:${site.email}`,
  'telephone': site.telephone,
  'sameAs': [site.instagram],
})

/** Schema.org VideoObject strony z filmem; bez daty publikacji Google go nie przyjmie, więc wtedy brak. */
export function videoSchema(film: FilmPlayerProps, seo: Pick<PageDocument['seo'], 'canonical' | 'description'>) {
  if (!film.published || !film.poster || !film.video) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    'name': film.title,
    'description': seo.description,
    'thumbnailUrl': new URL(film.poster.src, seo.canonical).href,
    'uploadDate': film.published,
    'contentUrl': new URL(film.video, seo.canonical).href,
  }
}

/** Schema.org BlogPosting strony wpisu. */
export const postSchema = (post: PostHeaderProps, seo: Pick<PageDocument['seo'], 'canonical'>) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  'headline': post.title,
  'description': post.lead,
  'mainEntityOfPage': seo.canonical,
  'author': { '@type': 'Person', 'name': 'Damian Dobroliński', 'url': new URL('/', seo.canonical).href },
  ...(post.date ? { datePublished: post.date } : {}),
  ...(post.cover ? { image: new URL(post.cover.src, seo.canonical).href } : {}),
})

export type LinkSegment = string | { href: string, label: string }

/** Rozbija tekst z [[adres|etykieta]] na zwykły tekst i linki (bez v-html). */
export function linkSegments(text: string): LinkSegment[] {
  const parts: LinkSegment[] = []
  let last = 0
  for (const match of text.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    // Niebezpieczny adres (np. javascript:) zostaje zwykłym tekstem etykiety, nigdy linkiem.
    const href = match[1]!.trim()
    parts.push(isSafeUrl(href) ? { href, label: match[2]! } : match[2]!)
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}
