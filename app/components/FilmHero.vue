<script setup lang="ts">
import type { FilmHeroProps } from '~~/cms/types'
import { useCmsGlobals } from '@demrise/cms-runtime/context'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: FilmHeroProps }>()

const globals = useCmsGlobals()
</script>

<template>
  <section class="film-frame" aria-labelledby="site-title">
    <FilmVideo :media="data" first />
    <div class="film-caption">
      <div>
        <h1 id="site-title" v-cms="'globals.site.name'">{{ globals.site.name }}</h1>
        <p v-if="data.subtitle" v-cms="'subtitle'">{{ data.subtitle }}</p>
      </div>
      <NuxtLink class="film-play" :to="data.href" data-track="film_open" data-track-place="hero">{{ data.cta }}</NuxtLink>
    </div>
  </section>
</template>
