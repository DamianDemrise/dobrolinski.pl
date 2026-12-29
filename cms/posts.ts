/** Wpisy: strony CMS w układzie `post`. Lista na głównej powstaje z opublikowanych stron, bez ręcznego dopisywania. */
import type { PageDocument } from '@demrise/cms-core'
import type { PostHeaderProps } from './types'

export interface PostSummary extends Pick<PostHeaderProps, 'title' | 'country' | 'date' | 'lead' | 'cover'> { path: string }

export const postHeader = (page: PageDocument) =>
  page.blocks.find(block => block.type === 'post-header')?.props as PostHeaderProps | undefined

/** Od najnowszego; przy tej samej dacie alfabetycznie, żeby kolejność była stała. */
export function postSummaries(pages: Record<string, PageDocument>): PostSummary[] {
  return Object.values(pages)
    .filter(page => page.layout === 'post')
    .flatMap((page) => {
      const header = postHeader(page)
      return header ? [{ path: `/${page.slug}`, title: header.title, country: header.country, date: header.date, lead: header.lead, cover: header.cover }] : []
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'pl'))
}

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']

/** „2026-12-29” → „29 grudnia 2026”; inny zapis zostaje bez zmian. */
export function polishDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const month = match && MONTHS[Number(match[2]) - 1]
  return match && month ? `${Number(match[3])} ${month} ${match[1]}` : date
}

/** Pusta linia w polu tekstowym zaczyna nowy akapit. */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
