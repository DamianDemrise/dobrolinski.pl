<script setup lang="ts">
import type { FilmSceneProps } from '~~/cms/types'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: FilmSceneProps }>()
</script>

<template>
  <section class="film-frame">
    <FilmVideo :media="data" />
    <div class="film-caption">
      <h2 v-cms="'country'">{{ data.country }}</h2>
      <NuxtLink
        class="film-play"
        :to="data.href"
        :aria-label="`${data.cta}: ${data.country}`"
        data-track="film_open"
        data-track-place="scene"
      >{{ data.cta }}</NuxtLink>
    </div>
  </section>
</template>
