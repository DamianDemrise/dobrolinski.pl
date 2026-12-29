<script setup lang="ts">
import type { HomeIntroProps } from '~~/cms/types'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: HomeIntroProps }>()
</script>

<template>
  <section class="intro" aria-labelledby="intro-title">
    <h2 id="intro-title" v-cms="'title'">{{ data.title }}</h2>
    <div class="intro__text">
      <RichText :text="data.text" />
    </div>
  </section>
</template>
