<script setup lang="ts">
import type { FilmMedia } from '~~/cms/types'

defineProps<{ media: FilmMedia, first?: boolean }>()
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
    aria-hidden="true"
  >
    <source v-if="media.videoMobile" :src="media.videoMobile" media="(max-width: 640px)" type="video/mp4">
    <source v-if="media.video" :src="media.video" type="video/mp4">
  </video>
</template>
