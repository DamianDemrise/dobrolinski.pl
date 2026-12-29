# Mapa modułów

| Funkcja | Widok | Logika | Dane | Style | Test |
|---|---|---|---|---|---|
| Strony i przejścia | `app.vue` (`NuxtPage`), `pages/*.vue` → `app/cms/CmsPageView.ts` (layout wg `page.layout`) | routing Nuxt, `useCmsPage(slug)` | `content/published.json` | `motion.css` (`.view-*`) | `cms.test.ts` + `scripts/regression-html.mjs` |
| Strona główna | `HomeView.vue` (obszary `scenes`, `footer`), bloki `FilmHero.vue`, `FilmScene.vue`, `CountryList.vue`, `SiteFooter.vue`; `FilmHeader.vue`, `FilmVideo.vue` | `useFilmPlayback.ts` | `content/published.json`, pliki w `public/wideo/` | `film.css` | `site-content.test.ts` |
| Film `/w-drodze` | `FilmPageView.vue` (obszary `player`, `footer`), blok `FilmPlayer.vue` | `useFilmPlayback.ts`, `utils/countries.ts` (Menu), `utils/chapters.ts`, `utils/filmPlay.ts` | blok `film-player` (rozdziały: `start` w sekundach) | `film.css` | `site-content.test.ts` |
| Powrót na główną | `BackLink.vue` | `NuxtLink` | komponent `back-link` | `workshop.css` | `cms.test.ts` |
| Światło kursora | `app.vue` | `usePointerLight.ts` | — | `base.css` | weryfikacja DOM/manualna |
| Intro | `IntroReveal.vue` | CSS animation | — | `motion.css` | reduced-motion/manualna |
| SEO | `vendor/demrise-cms/runtime/seo.ts` (`seoHead`, `seoMeta`), `nuxt.config.ts` (app.head = SEO strony głównej, też 404/200), `useCmsPageHead` w stronach | — | `page.seo` w `content/published.json`, Person z globalu `site` (`cms/derive.ts`) | — | `cms.test.ts`, regresja HTML |
| Zgoda i statystyki | `ConsentBanner.vue` | `useAnalyticsConsent.ts`, `plugins/analytics.client.ts` | global `site.consent`, `nuxt.config.ts` (`gtmId`) | `consent.css` | `site-content.test.ts` + DOM |
| Formularz e-mail (mail z PDF) | `WorkshopOfferForm.vue` (w `EbookForm.vue`) | `useOfferForm.ts`, endpoint `offer-worker/` (Cloudflare Worker + Resend), kontrakt `shared/offer.ts` | `offer-worker/src/templates.ts`, `public/oferta/poznaj-czlowieka.pdf` (link w wysłanych mailach) | `workshop-offer.css` | `offer-worker.test.ts`; `docs/OFFER-AUTOMATION.md` |
| CMS: model treści | — | `cms/schema.ts` (bloki, globale, layouty, SEO), `cms/regions.ts`, `cms/derive.ts` | `cms/types.ts`, `content/published.json` | — | `cms.test.ts` |
| CMS: integracja Nuxt | `@demrise/cms-runtime/CmsBlocks` (renderer, `vendor/demrise-cms/runtime/`), `app/cms/CmsPageView.ts` (layouty strony) | runtime: `context.ts` (`CMS_EDIT_CONTEXT`, `useCmsPage`, `useCmsGlobals`), `directive.ts` (`v-cms`), `head.ts`; strona: `app/cms/registry.ts` | `app/cms/published.ts` (import statyczny) | `cms.css` (`.cms-hide-*`) | `cms.test.ts` |
| CMS: tokeny | — | `scripts/cms-tokens.mjs` (ścieżki strony) → `vendor/demrise-cms/scripts/tokens-css.mjs`, mapa `cms/tokens-css.json` | `tokens` w `content/published.json` → `tokens.css` (generowany) | `tokens.css` | `cms.test.ts` |
| CMS: build | — | `scripts/cms-pull.mjs` (narzędzie lokalne), `vendor/demrise-cms/scripts/cms-build-admin.mjs`, `scripts/regression-html.mjs` | API `dobrolinski-cms` | — | `npm run test:regression` |
| CMS: panel (tylko `CMS_ADMIN=1`) | warstwa `vendor/demrise-cms/nuxt` (`app/pages/admin`, `app/components/admin`) | `vendor/demrise-cms/nuxt/app/admin` (alias `#cms-admin`) | API `dobrolinski-cms` | `admin.css`, `frame.css` w warstwie | `tests/admin/*.test.ts`, `vendor/demrise-cms/nuxt/test` |
| CMS: rdzeń i Worker | — | `vendor/demrise-cms/core` (`@demrise/cms-core`), `vendor/demrise-cms/worker/src`; wejście Workera strony `cms-worker/src/index.ts` | D1 `dobrolinski-cms`, `cms-worker/migrations` | — | `vendor/demrise-cms/core/test`, `vendor/demrise-cms/worker/test`, `cms-worker/test/seed.test.ts`, `tests/cms-xss.test.ts`; `docs/CMS_ARCHITECTURE.md` |
