import type { InjectionKey } from 'vue'

/** Wznawia odtwarzanie filmu (wybór rozdziału, gdy film jest zatrzymany). */
export const FILM_PLAY: InjectionKey<() => void> = Symbol('film-play')
