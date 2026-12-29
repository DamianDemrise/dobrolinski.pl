<script setup lang="ts">
import type { PageDocument } from '@demrise/cms-core'
import type { FilmPlayerProps } from '~~/cms/types'
import { videoSchema } from '~~/cms/derive'
import { provide, ref } from 'vue'
import CmsBlocks from '@demrise/cms-runtime/CmsBlocks'
import { FILM_PLAY } from '~/utils/filmPlay'

const props = defineProps<{ page: PageDocument }>()

useHead(() => {
  const film = props.page.blocks.find(block => block.type === 'film-player')?.props as FilmPlayerProps | undefined
  const schema = film && videoSchema(film, props.page.seo)
  return schema ? { script: [{ type: 'application/ld+json', textContent: JSON.stringify(schema) }] } : {}
})

const root = ref<HTMLElement | null>(null)
const { paused, play, toggle } = useFilmPlayback(root)
provide(FILM_PLAY, play)
</script>

<template>
  <section ref="root" class="view film-view" aria-labelledby="film-title" tabindex="-1">
    <FilmHeader :paused="paused" @toggle="toggle" />
    <CmsBlocks :page="page" region="player" />
    <CmsBlocks :page="page" region="footer" />
  </section>
</template>
