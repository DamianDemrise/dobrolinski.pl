<script setup lang="ts">
import type { PostTextProps } from '~~/cms/types'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: PostTextProps }>()
</script>

<template>
  <section class="post-text">
    <h2 v-if="data.heading" v-cms="'heading'">{{ data.heading }}</h2>
    <RichText :text="data.text" />
  </section>
</template>
