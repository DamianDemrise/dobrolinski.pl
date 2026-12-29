<script setup lang="ts">
import type { FilmMedia } from '~~/cms/types'

defineProps<{ media: FilmMedia, first?: boolean, label?: string }>()
</script>

<template>
  <video
    class="film-video"
    :style="media.focus ? { '--focus': media.focus } : undefined"
    :poster="media.poster?.src"
    :preload="first ? 'auto' : 'none'"
    muted
    loop
    playsinline
    :aria-hidden="label ? undefined : true"
    :aria-label="label"
  >
    <source v-if="media.videoMobile" :src="media.videoMobile" media="(max-width: 640px)" type="video/mp4">
    <source v-if="media.video" :src="media.video" type="video/mp4">
  </video>
</template>
