import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Odtwarzanie filmów w tle: gra tylko to, co jest na ekranie, reszta stoi.
 * Następny film zaczyna się wczytywać o ekran wcześniej. Przy reduced motion nic nie rusza samo.
 */
export function useFilmPlayback(root: Ref<HTMLElement | null>) {
  const paused = ref(false)
  const visible = new Set<HTMLVideoElement>()
  let videos: HTMLVideoElement[] = []
  let watcher: IntersectionObserver | undefined
  let loader: IntersectionObserver | undefined

  /**
   * Przeglądarka odmówiła startu (np. iPhone w trybie oszczędzania energii): przycisk ma pokazać
   * „Odtwórz”, żeby film ruszył po jednym dotknięciu. Przerwanie przez pause() to nie odmowa.
   */
  const onBlocked = (error: unknown) => {
    if ((error as Error | undefined)?.name === 'NotAllowedError') paused.value = true
  }

  const sync = () => {
    for (const video of videos) {
      if (paused.value || !visible.has(video)) video.pause()
      else video.play().catch(onBlocked)
    }
  }

  const toggle = () => {
    paused.value = !paused.value
    sync()
  }

  const play = () => {
    paused.value = false
    sync()
  }

  onMounted(() => {
    const container = root.value
    if (!container) return
    paused.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    videos = [...container.querySelectorAll('video')]
    // Vue nie zawsze ustawia atrybut `muted`, a bez niego przeglądarka blokuje autoodtwarzanie.
    for (const video of videos) video.muted = true

    watcher = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement
        if (entry.intersectionRatio > 0.35) visible.add(video)
        else visible.delete(video)
      }
      sync()
    }, { root: container, threshold: [0, 0.35, 0.7] })
    loader = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const video = entry.target as HTMLVideoElement
        if (!paused.value) video.preload = 'auto'
        loader?.unobserve(video)
      }
    }, { root: container, rootMargin: '100% 0px' })
    for (const video of videos) {
      watcher.observe(video)
      loader.observe(video)
    }
  })

  onBeforeUnmount(() => {
    watcher?.disconnect()
    loader?.disconnect()
  })

  return { paused, play, toggle }
}
