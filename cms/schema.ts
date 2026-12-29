/**
 * dobrolinski.pl: definicje bloków, globali, layoutów i pól SEO dla DEMRISE CMS.
 * Jeden typ bloku = jedna istniejąca sekcja strony. Kształt danych: types.ts.
 * Ten plik nie trafia do publicznego bundla (renderer używa tylko regions.ts).
 */
import { defineBlock } from '@demrise/cms-core'
import type { FieldDef, FieldLevel, SiteSchema } from '@demrise/cms-core'
import { blockRegions, layoutRegions } from './regions'
import type { BlockType } from './types'

interface Opts { level?: FieldLevel, inline?: boolean, required?: boolean, help?: string, maxLength?: number, tab?: FieldDef['tab'], format?: 'url' | 'links' }

const text = (key: string, label: string, o: Opts = {}): FieldDef => ({ key, label, type: 'text', inline: true, ...o })
const area = (key: string, label: string, o: Opts = {}): FieldDef => ({ key, label, type: 'textarea', inline: true, ...o })
const lines = (key: string, label: string, o: Omit<Opts, 'format'> & { maxItems?: number, format?: 'links' } = {}): FieldDef => ({ key, label, type: 'lines', inline: true, ...o })
const group = (key: string, label: string, fields: FieldDef[], o: Opts = {}): FieldDef => ({ key, label, type: 'group', fields, ...o })
const list = (key: string, label: string, itemLabel: string, fields: FieldDef[], o: Opts & { minItems?: number, maxItems?: number } = {}): FieldDef => ({
  key, label, type: 'list', itemLabel, fields, sortable: true, ...o,
})
const dev = (key: string, label: string, help?: string): FieldDef => ({ key, label, type: 'text', level: 'developer', help })

/** Bloki stałe: nie da się ich przesunąć, usunąć, ukryć ani powielić. */
const fixed = { movable: false, removable: false, hideable: false, duplicable: false }
/** Sekcje: kolejność w obszarze do zmiany, bez powielania (stałe id nagłówków). */
const section = { movable: true, removable: true, hideable: true, duplicable: false }

const block = (type: BlockType, label: string, fields: FieldDef[], restrictions: Partial<typeof fixed>, maxPerPage = 1) =>
  defineBlock({ type, label, region: blockRegions[type], fields, defaults: {}, restrictions, maxPerPage })

/** Dłuższy tekst: akapity oddziela pusta linia. */
const longText = (key: string, label: string): FieldDef => ({ key, label, type: 'textarea', format: 'links', help: 'Pusta linia zaczyna nowy akapit. Link: [[adres|etykieta]]' })

const link = (key: string, label: string, help?: string): FieldDef => ({ key, label, type: 'text', format: 'url', help })

/** Wspólne pola filmu w tle (FilmMedia). Pliki wideo leżą w public/wideo albo pod adresem https. */
const media: FieldDef[] = [
  link('video', 'Film (adres pliku mp4)'),
  link('videoMobile', 'Film na telefon (opcjonalnie)'),
  { key: 'poster', label: 'Klatka przed startem filmu', type: 'image' },
  { key: 'focus', label: 'Środek kadru na telefonie (np. 42%)', type: 'text', level: 'advanced', maxLength: 4 },
]

export const blocks = {
  'film-hero': block('film-hero', 'Pierwszy ekran: film i nazwisko', [
    text('subtitle', 'Podpis pod nazwiskiem', { maxLength: 80 }),
    text('cta', 'Przycisk', { maxLength: 30 }),
    link('href', 'Dokąd prowadzi przycisk'),
    ...media,
  ], fixed),

  'film-scene': block('film-scene', 'Scena: państwo na cały ekran', [
    text('country', 'Państwo', { required: true, maxLength: 40 }),
    text('cta', 'Przycisk', { maxLength: 30 }),
    link('href', 'Dokąd prowadzi przycisk', 'Na przykład /w-drodze#wietnam'),
    ...media,
  ], { movable: true, removable: true, hideable: true, duplicable: true }, 30),

  'country-list': block('country-list', 'Koniec strony: państwa i kontakt', [
    dev('label', 'Etykieta sekcji (czytnik ekranu)'),
    list('items', 'Państwa', 'Państwo', [
      text('name', 'Nazwa', { maxLength: 40 }),
      link('href', 'Adres filmu', 'Puste: nazwa jest szara, film dopiero będzie.'),
    ], { minItems: 1, maxItems: 60 }),
  ], fixed),

  'film-player': block('film-player', 'Film z rozdziałami', [
    text('title', 'Tytuł filmu', { required: true, maxLength: 60 }),
    { key: 'published', label: 'Data publikacji (RRRR-MM-DD)', type: 'text', level: 'advanced', maxLength: 10 },
    ...media,
    list('chapters', 'Rozdziały', 'Rozdział', [
      text('name', 'Państwo', { maxLength: 40 }),
      { key: 'slug', label: 'Końcówka adresu (np. wietnam)', type: 'text', level: 'advanced', maxLength: 40 },
      { key: 'start', label: 'Początek w filmie (sekunda)', type: 'number', min: 0 },
      { key: 'image', label: 'Zdjęcie', type: 'image' },
    ], { minItems: 1, maxItems: 12 }),
  ], fixed),

  'home-intro': block('home-intro', 'Wstęp pod filmem', [
    text('title', 'Nagłówek', { maxLength: 90 }),
    longText('text', 'Tekst'),
  ], section),

  'post-list': block('post-list', 'Lista wpisów (sama się uzupełnia)', [
    text('title', 'Nagłówek', { maxLength: 60, help: 'Wpisy pojawiają się tu same po publikacji.' }),
  ], fixed),

  'post-header': block('post-header', 'Góra wpisu', [
    text('title', 'Tytuł', { required: true, maxLength: 80 }),
    text('country', 'Państwo', { maxLength: 40 }),
    { key: 'date', label: 'Data (RRRR-MM-DD)', type: 'text', maxLength: 10, help: 'Na przykład 2026-12-29. Wpisy układają się od najnowszego.' },
    area('lead', 'Jedno, dwa zdania na początek', { maxLength: 300 }),
    { key: 'cover', label: 'Zdjęcie główne (pionowe)', type: 'image' },
    ...media,
  ], fixed),

  'post-text': block('post-text', 'Tekst', [
    text('heading', 'Śródtytuł (opcjonalnie)', { maxLength: 80 }),
    longText('text', 'Tekst'),
  ], { movable: true, removable: true, hideable: true, duplicable: true }, 40),

  'post-image': block('post-image', 'Zdjęcie', [
    { key: 'image', label: 'Zdjęcie', type: 'image' },
    text('caption', 'Podpis (opcjonalnie)', { maxLength: 160 }),
  ], { movable: true, removable: true, hideable: true, duplicable: true }, 40),

  'site-footer': block('site-footer', 'Stopka: Powered by i polityka prywatności', [
    text('poweredLabel', 'Tekst przed marką'),
    text('poweredBrand', 'Marka'),
    { key: 'poweredHref', label: 'Adres marki', type: 'text', level: 'advanced', format: 'url' },
    text('newTabNote', 'Opis dla czytnika (nowa karta)', { level: 'advanced' }),
  ], fixed),

  'back-link': block('back-link', 'Przycisk powrotu', [
    text('label', 'Tekst', { maxLength: 30 }),
    { key: 'href', label: 'Adres', type: 'text', level: 'developer', format: 'url' },
    dev('trackPlace', 'Miejsce w pomiarze kliknięć', 'data-track-place'),
  ], fixed),

  'privacy-document': block('privacy-document', 'Polityka prywatności', [
    text('title', 'Tytuł'),
    text('site', 'Serwis'),
    text('effectiveDateLabel', 'Etykieta daty'),
    text('effectiveDate', 'Data obowiązywania'),
    list('sections', 'Sekcje', 'Sekcja', [
      { key: 'anchor', label: 'Kotwica (#id)', type: 'text', level: 'developer' },
      text('title', 'Nagłówek'),
      list('blocks', 'Akapity i listy', 'Akapit', [
        {
          key: 'kind',
          label: 'Rodzaj',
          type: 'select',
          level: 'advanced',
          options: [{ value: 'text', label: 'Akapit' }, { value: 'list', label: 'Lista' }],
        },
        area('text', 'Tekst', { help: 'Link: [[adres|etykieta]]', format: 'links' }),
        lines('items', 'Punkty listy', { help: 'Link: [[adres|etykieta]]', format: 'links' }),
      ]),
    ]),
  ], fixed),

  'ebook-hero': block('ebook-hero', 'Ebook: tytuł i wstęp', [
    text('eyebrow', 'Nadtytuł', { maxLength: 40 }),
    lines('titleLines', 'Tytuł (linie)', { required: true, maxItems: 3, maxLength: 60 }),
    lines('leadLines', 'Wstęp (linie)', { maxItems: 8, maxLength: 240 }),
  ], fixed),

  'ebook-contents': block('ebook-contents', 'Ebook: spis', [
    text('eyebrow', 'Nadtytuł', { maxLength: 40 }),
    list('items', 'Rozdziały', 'Rozdział', [
      text('number', 'Numer', { level: 'advanced', maxLength: 4 }),
      text('title', 'Tytuł', { maxLength: 80 }),
    ], { minItems: 1, maxItems: 12 }),
  ], section),

  'ebook-form': block('ebook-form', 'Ebook: formularz wysyłki e-mailem', [
    text('title', 'Nagłówek', { maxLength: 80 }),
    lines('lines', 'Opis (linie)', { maxItems: 4, maxLength: 160 }),
    text('label', 'Etykieta pola', { maxLength: 40 }),
    text('placeholder', 'Podpowiedź w polu', { level: 'advanced', maxLength: 60 }),
    text('submit', 'Przycisk', { maxLength: 40 }),
    text('sending', 'Przycisk w trakcie wysyłki', { maxLength: 40 }),
    area('consent', 'Informacja o danych', { help: 'Link: [[adres|etykieta]]', format: 'links', maxLength: 400 }),
    group('success', 'Po wysłaniu', [
      text('title', 'Nagłówek', { maxLength: 60 }),
      text('text', 'Tekst', { maxLength: 160 }),
      text('hint', 'Podpowiedź', { maxLength: 160 }),
    ]),
    group('errors', 'Błędy', [
      text('empty', 'Puste pole', { maxLength: 120 }),
      text('invalid', 'Zły adres', { maxLength: 120 }),
      text('failed', 'Błąd wysyłki', { maxLength: 120 }),
      text('failedHint', 'Podpowiedź przy błędzie', { maxLength: 120 }),
    ]),
  ], fixed),
} satisfies Record<BlockType, ReturnType<typeof defineBlock>>

export const globals: SiteSchema['globals'] = {
  site: {
    label: 'Ustawienia strony',
    fields: [
      text('name', 'Imię i nazwisko', { required: true }),
      { key: 'url', label: 'Adres strony', type: 'text', level: 'developer', format: 'url' },
      text('email', 'E-mail', { required: true }),
      text('phoneDisplay', 'Telefon (wyświetlany)'),
      { key: 'phoneHref', label: 'Telefon (link tel:)', type: 'text', level: 'advanced', format: 'url' },
      { key: 'telephone', label: 'Telefon (dane strukturalne, +48…)', type: 'text', level: 'advanced' },
      link('instagram', 'Instagram (adres profilu)'),
      group('consent', 'Baner zgody', [
        text('label', 'Etykieta regionu', { level: 'advanced' }),
        area('text', 'Tekst'),
        text('accept', 'Przycisk zgody'),
        text('reject', 'Przycisk odmowy'),
        text('reopen', 'Przycisk ponownego otwarcia'),
      ]),
      group('legal', 'Polityka prywatności (link)', [
        text('privacyLabel', 'Etykieta linku'),
        { key: 'privacyHref', label: 'Adres', type: 'text', level: 'developer', format: 'url' },
      ]),
    ],
  },
}

/** `starter`: stałe bloki układu dla nowej pustej strony (panel podstawia za nie komponent globalny, jeśli jest). */
export const layouts: SiteSchema['layouts'] = {
  home: { label: 'Strona główna', regions: [...layoutRegions.home], starter: ['film-hero', 'home-intro', 'post-list', 'country-list', 'site-footer'] },
  post: { label: 'Wpis', regions: [...layoutRegions.post], starter: ['post-header', 'post-text', 'site-footer'] },
  film: { label: 'Film', regions: [...layoutRegions.film], starter: ['film-player', 'site-footer'] },
  document: { label: 'Dokument', regions: [...layoutRegions.document], starter: ['privacy-document', 'back-link'] },
  ebook: { label: 'Ebook', regions: [...layoutRegions.ebook], starter: ['ebook-hero', 'ebook-form', 'back-link'] },
}

export const seoFields: FieldDef[] = [
  { key: 'title', label: 'Tytuł strony (title)', type: 'text', tab: 'seo', required: true, maxLength: 70 },
  { key: 'description', label: 'Opis (meta description)', type: 'textarea', tab: 'seo', maxLength: 200 },
  { key: 'canonical', label: 'Adres kanoniczny', type: 'text', tab: 'seo', level: 'advanced', format: 'url' },
  { key: 'ogTitle', label: 'Tytuł w podglądzie linku', type: 'text', tab: 'seo' },
  { key: 'ogDescription', label: 'Opis w podglądzie linku', type: 'textarea', tab: 'seo' },
  { key: 'ogImage', label: 'Obraz podglądu (1200×630, adres https://)', type: 'text', tab: 'seo', level: 'advanced', format: 'url' },
  { key: 'ogImageAlt', label: 'Opis obrazu podglądu', type: 'text', tab: 'seo' },
  { key: 'noindex', label: 'Ukryj przed wyszukiwarkami', type: 'toggle', tab: 'seo', level: 'advanced' },
]

export const siteSchema: SiteSchema = {
  blocks,
  globals,
  layouts,
  seoFields,
}
