import { readdirSync, readFileSync, statSync } from 'node:fs'
import { postSchema, videoSchema } from '../cms/derive'
import { paragraphs, polishDate, postHeader, postSummaries } from '../cms/posts'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { personSchema, publishedContent, siteContent } from '../app/content/site'
import { privacy, privacyPage } from '../app/content/privacy'
import { chapterProgress } from '../app/utils/chapters'
import type { CountryListProps, FilmMedia, FilmPlayerProps, FilmSceneProps } from '../cms/types'
import { isMeasuredHost } from '../app/composables/useAnalyticsConsent'
import { blockedPhrases, squashText } from '../scripts/cms-pull.mjs'
import { publicRoutes, sitemapXml } from '../cms/routes'

const home = publishedContent.pages['']!
const film = publishedContent.pages['w-drodze']!
const inPublic = (path: string) => resolve(process.cwd(), `public${path}`)

describe('site content', () => {
  it('is about travel only: no sales, marketing services or workshop', () => {
    const text = JSON.stringify([publishedContent.globals, publishedContent.components, home, film])
    expect(text).not.toMatch(/sprzeda|warsztat|marketing|ofert|poznaj/i)
    expect(JSON.stringify(publishedContent)).not.toMatch(/sprzeda|warsztat|poznaj/i)
  })

  it('has every film and photo it points to', () => {
    const blocks = [...home.blocks, ...film.blocks].map(block => block.props as unknown as Partial<FilmMedia & FilmPlayerProps>)
    const files = blocks.flatMap(props => [props.video, props.videoMobile, props.poster?.src, ...(props.chapters ?? []).map(chapter => chapter.image?.src)]).filter(Boolean) as string[]
    expect(files.length).toBeGreaterThan(8)
    for (const file of files) expect(statSync(inPublic(file)).size, file).toBeGreaterThan(1000)
  })

  it('links every scene and country to an existing chapter', () => {
    const { chapters } = film.blocks.find(block => block.type === 'film-player')!.props as unknown as FilmPlayerProps
    const targets = chapters.map(chapter => `/w-drodze#${chapter.slug}`)
    const scenes = home.blocks.filter(block => block.type === 'film-scene').map(block => (block.props as unknown as FilmSceneProps).href)
    const { items } = home.blocks.find(block => block.type === 'country-list')!.props as unknown as CountryListProps
    for (const href of [...scenes, ...items.map(item => item.href).filter(Boolean)]) expect(targets).toContain(href)
    expect(chapters.map(chapter => chapter.start)).toEqual([0, 6, 12, 18, 24])
  })

  it('lists posts from the newest, with existing photos and structured data', () => {
    const posts = postSummaries(publishedContent.pages)
    expect(posts.map(post => post.path)).toEqual(['/ha-giang', '/khao-sok', '/tramwaj-w-hongkongu'])
    for (const post of posts) {
      const page = publishedContent.pages[post.path.slice(1)]!
      expect(statSync(inPublic(post.cover!.src)).size).toBeGreaterThan(1000)
      expect(statSync(inPublic(new URL(page.seo.ogImage!).pathname)).size).toBeGreaterThan(1000)
      expect(postSchema(postHeader(page)!, page.seo)).toMatchObject({ '@type': 'BlogPosting', 'datePublished': post.date, 'mainEntityOfPage': page.seo.canonical })
    }
    const older = structuredClone(publishedContent.pages['khao-sok']!)
    older.blocks.find(block => block.type === 'post-header')!.props.date = '2027-01-02'
    expect(postSummaries({ ...publishedContent.pages, 'khao-sok': older })[0]!.path).toBe('/khao-sok')
  })

  it('formats dates and paragraphs', () => {
    expect(polishDate('2026-12-29')).toBe('29 grudnia 2026')
    expect(polishDate('wkrótce')).toBe('wkrótce')
    expect(paragraphs('Raz.\n\n\nDwa\ntrzy.\n')).toEqual(['Raz.', 'Dwa\ntrzy.'])
  })

  it('describes the film for search engines', () => {
    const player = film.blocks.find(block => block.type === 'film-player')!.props as unknown as FilmPlayerProps
    expect(videoSchema(player, film.seo)).toMatchObject({
      '@type': 'VideoObject',
      'uploadDate': '2026-12-29',
      'thumbnailUrl': 'https://dobrolinski.pl/wideo/kanion.jpg',
      'contentUrl': 'https://dobrolinski.pl/wideo/w-drodze.mp4',
    })
    expect(videoSchema({ ...player, published: '' }, film.seo)).toBeNull()
    expect(film.seo.description).not.toBe(home.seo.description)
  })

  it('tracks chapter progress', () => {
    expect(chapterProgress([0, 6, 12], 9, 18)).toEqual([{ done: 1, active: false }, { done: 0.5, active: true }, { done: 0, active: false }])
    expect(chapterProgress([0, 6], 0, 0)).toEqual([{ done: 0, active: true }, { done: 0, active: false }])
  })

  it('publishes consistent Person structured data', () => {
    expect(personSchema['@type']).toBe('Person')
    expect(personSchema.name).toBe(siteContent.name)
    expect(personSchema.url).toBe('https://dobrolinski.pl/')
    expect(personSchema.sameAs).toEqual([siteContent.instagram])
  })
  it('describes analytics consent with both choices', () => {
    const { consent } = siteContent
    expect(consent.accept).not.toBe(consent.reject)
    expect(consent.text).toMatch(/Google Analytics/)
  })

  it('lists the pages in the sitemap', () => {
    // sitemap.xml generuje server/routes/sitemap.xml.ts z opublikowanych stron.
    const sitemap = sitemapXml(publicRoutes(publishedContent))
    expect(sitemap).toContain('<loc>https://dobrolinski.pl/</loc>')
    expect(sitemap).toContain(`<loc>${film.seo.canonical}</loc>`)
    expect(sitemap).toContain(`<loc>${privacyPage.seo.canonical}</loc>`)
  })
  // Zablokowane frazy (np. cena pilotażowa) tylko z sekretu CMS_BLOCKED_TEXT: repo jest publiczne.
  it.skipIf(!blockedPhrases().length)('never ships blocked phrases in public source', () => {
    const blocked = blockedPhrases().map(squashText)
    const dirs = ['app/content', 'app/components', 'app/pages', 'app/cms', 'cms', 'content', 'shared', 'offer-worker/src']
    for (const dir of dirs) {
      for (const file of readdirSync(resolve(process.cwd(), dir))) {
        if (!statSync(resolve(process.cwd(), dir, file)).isFile()) continue
        const source = readFileSync(resolve(process.cwd(), dir, file), 'utf8')
        const text = squashText(source)
        expect(blocked.filter(phrase => text.includes(phrase)), `${dir}/${file}`).toEqual([])
      }
    }
  })
  it('keeps the privacy policy honest about the stack', () => {
    const text = JSON.stringify(privacy.sections)
    expect(text).toContain('Demrise sp. z o.o.')
    expect(text).toContain('0001157533')
    expect(text).toContain('biuro@demrise.pl')
    expect(text).toContain('Resend')
    expect(text).not.toMatch(/CookieYes|DO UZUPEŁNIENIA|G-3HLJLPBZJM|GTM-TR8MDG8W/)
    expect(text).not.toMatch(/DOBROLINSKI\.PL/)
  })

  it('sends the old workshop address to the home page', () => {
    const html = readFileSync(inPublic('/poznaj-czlowieka.html'), 'utf8')
    expect(html).toContain('http-equiv="refresh" content="0; url=/"')
    expect(html).toContain('rel="canonical" href="https://dobrolinski.pl/"')
    // Wiadomości wysłane przed zmianą linkują do tego pliku.
    expect(readFileSync(inPublic('/oferta/poznaj-czlowieka.pdf')).subarray(0, 5).toString()).toBe('%PDF-')
  })

  it('keeps visible copy free of em-dash pauses', () => {
    const visible = JSON.stringify(publishedContent)
    expect(visible).toContain(siteContent.name)
    expect(visible).toContain(privacy.title)
    expect(visible).not.toContain('—')
    for (const file of readdirSync(resolve(process.cwd(), 'cms'))) {
      expect(readFileSync(resolve(process.cwd(), 'cms', file), 'utf8'), `cms/${file}`).not.toContain('—')
    }
  })
  it('ships the Open Graph image at 1200x630', () => {
    expect(home.seo.ogImage).toBe('https://dobrolinski.pl/og-home.jpg')
    const jpg = readFileSync(inPublic('/og-home.jpg'))
    // Znacznik SOF0/SOF2: wysokość i szerokość jako 16-bit big-endian.
    const sof = Math.max(jpg.indexOf(Buffer.from([0xFF, 0xC0])), jpg.indexOf(Buffer.from([0xFF, 0xC2])))
    expect([jpg.readUInt16BE(sof + 7), jpg.readUInt16BE(sof + 5)]).toEqual([1200, 630])
  })
})

describe('pomiar tylko z produkcji', () => {
  it('GA4 nie zbiera danych z localhost ani z podglądów buildu', () => {
    for (const host of ['dobrolinski.pl', 'www.dobrolinski.pl', 'DOBROLINSKI.PL']) expect(isMeasuredHost(host), host).toBe(true)
    for (const host of ['localhost', '127.0.0.1', 'damiandemrise.github.io', 'dobrolinski.pl.evil.com', 'preview.dobrolinski.pl']) {
      expect(isMeasuredHost(host), host).toBe(false)
    }
  })
})
