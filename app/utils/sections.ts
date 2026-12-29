/** Miejsca na głównej, do których prowadzi menu i linki z podstron. */
const SECTIONS = ['#wpisy', '#panstwa']

/** Przewija do sekcji i przenosi tam fokus, żeby Tab szedł dalej od niej. False: to nie sekcja głównej. */
export function showSection(hash: string): boolean {
  const section = SECTIONS.includes(hash) ? document.getElementById(hash.slice(1)) : null
  section?.scrollIntoView()
  section?.focus({ preventScroll: true })
  return section !== null
}
