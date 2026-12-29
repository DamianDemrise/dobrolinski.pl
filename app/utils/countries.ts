export const COUNTRIES_HASH = '#panstwa'

/** Pokazuje listę państw i przenosi tam fokus, żeby Tab szedł dalej od niej, a nie od góry strony. */
export function showCountries() {
  const section = document.getElementById(COUNTRIES_HASH.slice(1))
  section?.scrollIntoView()
  section?.focus({ preventScroll: true })
}
