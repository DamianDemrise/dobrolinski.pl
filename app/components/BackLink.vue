<script setup lang="ts">
import type { BackLinkProps } from '~~/cms/types'

defineProps<{ data: BackLinkProps }>()
</script>

<template>
  <NuxtLink class="back-button" :to="data.href" data-track="back_home" :data-track-place="data.trackPlace">
    <span aria-hidden="true">←</span> {{ data.label }}
  </NuxtLink>
</template>
