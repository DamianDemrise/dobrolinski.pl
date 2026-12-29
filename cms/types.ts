/**
 * dobrolinski.pl: kształt danych bloków i globali (TypeScript).
 * Definicje pól dla edytora i walidacji są w schema.ts; oba pliki muszą się zgadzać
 * (sprawdza to test schematu na content/published.json).
 */

export interface ListItem { _id: string }

export interface SiteGlobal {
  name: string
  url: string
  email: string
  phoneDisplay: string
  phoneHref: string
  /** Numer w formacie E.164 dla danych strukturalnych. */
  telephone: string
  /** Adres profilu na Instagramie. */
  instagram: string
  consent: {
    label: string
    text: string
    accept: string
    reject: string
    reopen: string
  }
  legal: {
    privacyLabel: string
    privacyHref: string
  }
}

export interface Globals {
  site: SiteGlobal
}

/* Bloki */

export interface ImageValue { src: string, alt: string, width: number, height: number }

/** Film w tle: adresy plików, klatka przed startem i kadr na telefonie (środek w poziomie, np. „42%”). */
export interface FilmMedia {
  video: string
  videoMobile: string
  poster?: ImageValue
  focus: string
}

export interface FilmHeroProps extends FilmMedia { subtitle: string, cta: string, href: string }
export interface FilmSceneProps extends FilmMedia { country: string, cta: string, href: string }
/** Państwo bez adresu to zapowiedź: film dopiero będzie. */
export interface CountryListProps { label: string, items: (ListItem & { name: string, href: string })[] }
export interface FilmPlayerProps extends FilmMedia {
  title: string
  /** Data publikacji filmu (RRRR-MM-DD), dla wyszukiwarek. */
  published: string
  /** `start` w sekundach; `slug` to kotwica w adresie (/w-drodze#tajlandia). */
  chapters: (ListItem & { name: string, slug: string, start: number, image?: ImageValue })[]
}
export interface SiteFooterProps { poweredLabel: string, poweredBrand: string, poweredHref: string, newTabNote: string }
export interface BackLinkProps { label: string, href: string, trackPlace: string }

/** Teksty formularza wysyłki e-mailem (WorkshopOfferForm). */
export interface WorkshopOfferCopy {
  title: string
  lines: string[]
  label: string
  placeholder: string
  submit: string
  sending: string
  note: { text: string, link: string }
  success: { title: string, text: string, hint: string }
  errors: { empty: string, invalid: string, failed: string, failedHint: string }
}

export interface PrivacyBlockItem extends ListItem {
  kind: 'text' | 'list'
  text?: string
  items?: string[]
}

export interface PrivacyDocumentProps {
  title: string
  site: string
  effectiveDateLabel: string
  effectiveDate: string
  sections: (ListItem & { anchor: string, title: string, blocks: PrivacyBlockItem[] })[]
}

/* Ebook „Na końcu jest człowiek” */

export interface EbookHeroProps {
  eyebrow: string
  titleLines: string[]
  leadLines: string[]
}

export interface EbookContentsProps {
  eyebrow: string
  items: (ListItem & { number: string, title: string })[]
}

/** Teksty formularza ebooka: jak oferta, ale zgoda jako jeden tekst z linkami [[adres|etykieta]]. */
export interface EbookFormProps extends Omit<WorkshopOfferCopy, 'note'> {
  consent: string
}

export interface BlockPropsMap {
  'film-hero': FilmHeroProps
  'film-scene': FilmSceneProps
  'country-list': CountryListProps
  'film-player': FilmPlayerProps
  'site-footer': SiteFooterProps
  'back-link': BackLinkProps
  'privacy-document': PrivacyDocumentProps
  'ebook-hero': EbookHeroProps
  'ebook-contents': EbookContentsProps
  'ebook-form': EbookFormProps
}

export type BlockType = keyof BlockPropsMap

/** Dodatkowe pole SEO tej strony (opis obrazu OG), poza wspólnym SeoFields. */
export interface SeoExtra { ogImageAlt?: string }
