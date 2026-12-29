<script setup lang="ts">
import type { FilmPlayerProps } from '~~/cms/types'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { vCms } from '@demrise/cms-runtime/directive'
import { chapterProgress } from '~/utils/chapters'
import { FILM_PLAY } from '~/utils/filmPlay'

const props = defineProps<{ data: FilmPlayerProps }>()

const root = ref<HTMLElement | null>(null)
const time = ref(0)
const duration = ref(0)
const play = inject(FILM_PLAY, () => {})
const progress = computed(() => chapterProgress(props.data.chapters.map(chapter => chapter.start), time.value, duration.value))

const label = computed(() => `Film bez dźwięku: ${props.data.chapters.map(chapter => chapter.name).join(', ')}`)

let video: HTMLVideoElement | null = null
let frame: number | undefined

const update = () => {
  if (!video) return
  time.value = video.currentTime
  if (Number.isFinite(video.duration)) duration.value = video.duration
}

/** Pasek postępu liczy się co klatkę tylko wtedy, gdy film gra. */
const tick = () => {
  if (frame !== undefined) cancelAnimationFrame(frame)
  update()
  frame = video && !video.paused ? requestAnimationFrame(tick) : undefined
}

const moveTo = (start: number) => {
  if (!video) return
  video.currentTime = start + 0.05
  root.value?.scrollIntoView()
}

/** Wybór rozdziału przyciskiem: zawsze odtwarza. */
const seek = (start: number) => {
  moveTo(start)
  play()
}

/**
 * Państwo w adresie (/w-drodze#tajlandia) zaczyna film od jego rozdziału. Przyciski celowo bez id:
 * inaczej przeglądarka sama przewinęłaby stronę do paska rozdziałów. Sam adres nie wznawia
 * zatrzymanego filmu, więc ograniczenie ruchu w systemie zostaje uszanowane.
 */
const openChapter = (hash: string) => {
  const chapter = props.data.chapters.find(item => item.slug === hash.slice(1))
  if (!video || !chapter) return
  const start = () => moveTo(chapter.start)
  if (video.readyState) start()
  else video.addEventListener('loadedmetadata', start, { once: true })
}

// Po wejściu wprost trasa dostaje kotwicę dopiero po zamontowaniu strony, stąd obserwacja.
const { currentRoute } = useRouter()
watch(() => currentRoute.value.hash, openChapter)

onMounted(() => {
  video = root.value?.querySelector('video') ?? null
  if (!video) return
  for (const event of ['play', 'seeked', 'loadedmetadata']) video.addEventListener(event, tick)
  tick()
  openChapter(currentRoute.value.hash)
})
onBeforeUnmount(() => {
  if (frame !== undefined) cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="root" class="film-frame film-frame--player">
    <FilmVideo :media="data" :label="label" first />
    <div class="film-caption">
      <h1 id="film-title" v-cms="'title'">{{ data.title }}</h1>
    </div>
    <div class="film-chapters">
      <button
        v-for="(chapter, i) in data.chapters"
        :key="chapter._id"
        type="button"
        :aria-label="chapter.name"
        :aria-current="progress[i]!.active"
        @click="seek(chapter.start)"
      >
        <i><b :style="{ width: `${progress[i]!.done * 100}%` }" /></i>
        <span>{{ chapter.name }}</span>
      </button>
    </div>
  </div>

  <section class="film-more" aria-label="Rozdziały filmu">
    <div class="film-tiles">
      <button v-for="chapter in data.chapters" :key="chapter._id" type="button" @click="seek(chapter.start)">
        <img v-if="chapter.image" :src="chapter.image.src" :width="chapter.image.width" :height="chapter.image.height" alt="" loading="lazy">
        <b>{{ chapter.name }}</b>
      </button>
    </div>
  </section>
</template>
