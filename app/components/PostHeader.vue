<script setup lang="ts">
import type { PostHeaderProps } from '~~/cms/types'
import { polishDate } from '~~/cms/posts'
import { vCms } from '@demrise/cms-runtime/directive'

const props = defineProps<{ data: PostHeaderProps }>()

const media = computed(() => ({ ...props.data, poster: props.data.poster ?? props.data.cover }))
</script>

<template>
  <header class="film-frame film-frame--post">
    <FilmVideo v-if="data.video" :media="media" first />
    <img v-else-if="media.poster" class="film-video" :src="media.poster.src" :alt="media.poster.alt">
    <div class="film-caption">
      <div>
        <p class="post-card__meta">{{ data.country }} <time v-if="data.date" :datetime="data.date">{{ polishDate(data.date) }}</time></p>
        <h1 id="post-title" v-cms="'title'">{{ data.title }}</h1>
      </div>
    </div>
  </header>
  <p v-if="data.lead" v-cms="'lead'" class="post-lead">{{ data.lead }}</p>
</template>
