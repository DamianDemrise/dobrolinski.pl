<script setup lang="ts">
import type { PageDocument } from '@demrise/cms-core'
import { provide, ref } from 'vue'
import CmsBlocks from '@demrise/cms-runtime/CmsBlocks'
import { FILM_PLAY } from '~/utils/filmPlay'

defineProps<{ page: PageDocument }>()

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
