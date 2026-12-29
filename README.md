# dobrolinski.pl

Interaktywna, jednoekranowa wizytówka Damiana Dobrolińskiego. Projekt migruje pierwotne V0 z pojedynczego pliku HTML do Nuxt 4 + TypeScript, zachowując jego spokojny, minimalistyczny charakter.

## Uruchomienie

Wymagany jest Node.js 22 lub nowszy.

```bash
npm install
npm run dev
```

Kontrola jakości:

```bash
npm run check
npm run generate
```

Statyczny rezultat powstaje w `.output/public`.

## Struktura

- `app/pages/` — `/` (strona główna), `/polityka-prywatnosci`; pozostałe adresy, w tym `/w-drodze` (film), obsługuje `[...slug].vue` z treści CMS
- `app/components/` — strona główna, wpisy, film z rozdziałami, polityka
- `app/composables/` — myśli i obszary, światło kursora, wejście sekcji, zgoda
- `app/content/site.ts` — treści strony głównej i Schema.org
- `public/wpisy/` — zdjęcia do wpisów
- `public/wideo/` — filmy i klatki startowe (wideo ze znacznikami koloru bt709, bez dźwięku)
- `public/poznaj-czlowieka.html` — przekierowanie starego adresu warsztatu na główną
- `app/assets/css/` — baza, interfejs, ruch i responsywność
- `public/` — favicon, Open Graph, robots, sitemap i CNAME
- `legacy/index.v0.html` — zachowany oryginał wizualny
- `tests/` — szybkie testy kontraktu treści i metadanych

Dokładne granice modułów opisuje `MODULE_MAP.md`.

## Dostępność

Gra tylko film, który jest na ekranie; wszystko zatrzymuje przycisk „Zatrzymaj” w nagłówku, a przy `prefers-reduced-motion` nic nie rusza samo. `/w-drodze#tajlandia` zaczyna film od rozdziału Tajlandia. Nowy wpis: w panelu „Nowa strona”, układ „Wpis”, uzupełnij i opublikuj; na głównej pojawi się sam, od najnowszej daty. Podgląd buildu: `npx nuxt generate`, potem `node scripts/podglad.mjs`.

## Publikacja

Produkcja działa na GitHub Pages. Każdy push do `main` uruchamia `.github/workflows/deploy.yml`: `npm run generate` i publikację `.output/public` (Node.js 22). Domena `dobrolinski.pl` jest ustawiona przez `public/CNAME` i rekordy A GitHub Pages.

Zmiany rób na osobnej gałęzi i merguj do `main` dopiero po akceptacji podglądu, bo merge oznacza wdrożenie.

## Search Console i analityka

Search Console można podłączyć bez zmian architektury. Preferowana jest weryfikacja domenowa przez rekord DNS. Jeśli potrzebny będzie znacznik HTML, należy dodać prawdziwą wartość `google-site-verification` do `app.head.meta` w `nuxt.config.ts`; repo celowo nie zawiera fikcyjnego tokenu.

Statystyki: GTM `GTM-TR8MDG8W` z jednym tagiem GA4. Identyfikator jest w `runtimeConfig.public.gtmId` w `nuxt.config.ts` (nadpisywalny przez `NUXT_PUBLIC_GTM_ID`).

GTM ładuje się dopiero po zgodzie odwiedzającego (tryb podstawowy Consent Mode v2):

- `app/plugins/analytics.client.ts` ustawia domyślnie wszystkie zgody na `denied`;
- `app/composables/useAnalyticsConsent.ts` zapamiętuje decyzję w `localStorage` i ładuje GTM po „Zgoda”;
- `app/components/ConsentBanner.vue` pokazuje panel, a po decyzji mały przycisk „Cookies” do jej zmiany; odrzucenie usuwa ciasteczka `_ga*`.

Nowe tagi reklamowe w GTM wymagają rozszerzenia panelu o zgody `ad_*`.

Pomiar kliknięć: po zgodzie `app/plugins/analytics.client.ts` zamienia kliknięcie elementu z `data-track` w zdarzenie `dataLayer` `track_click` (`track_name`, `track_place`, `link_url`, logika w `app/utils/clickTracking.ts`). W GTM (wersja 3) działa na to jeden wyzwalacz `CE - track_click` i tag `GA4 - Event - track_click`, którego nazwa zdarzenia to `track_name`. Nowy element do pomiaru wymaga tylko atrybutu `data-track`, bez zmian w GTM.

Wartości atrybutów:

| `data-track` | `data-track-place` | Element |
|---|---|---|
| `post_open` | `home` | karta wpisu na głównej |
| `film_open` | `hero`, `scene` | „Zobacz film” |
| `instagram_click` | `home` | Instagram na końcu strony |
| `email_click` | `home` | kliknięcie adresu e-mail |
| `phone_click` | `home` | kliknięcie numeru telefonu |
| `back_home` | `back` | powrót z polityki na główną |

Wartość `data-track` jest jednocześnie proponowaną nazwą zdarzenia GA4.

## Adresy i build

`nuxt generate` prerenderuje `/` i `/w-drodze` jako `index.html` i `w-drodze.html` (`autoSubfolderIndex: false`, bez osobnych `_payload.json`), więc GitHub Pages serwuje `/w-drodze` bez przekierowania na ukośnik. Nowy adres dopisz też do `public/sitemap.xml`; test pilnuje obu obecnych.

## Bezpieczeństwo linków

Jedyny link zewnętrzny otwierany w nowej karcie ma `rel="noopener noreferrer"`. Projekt nie wymaga sekretów ani zmiennych środowiskowych do działania.
