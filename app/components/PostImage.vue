<script setup lang="ts">
import type { PostImageProps } from '~~/cms/types'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: PostImageProps }>()
</script>

<template>
  <figure class="post-image">
    <img v-if="data.image" :src="data.image.src" :alt="data.image.alt" :width="data.image.width" :height="data.image.height" loading="lazy">
    <figcaption v-if="data.caption" v-cms="'caption'">{{ data.caption }}</figcaption>
  </figure>
</template>
