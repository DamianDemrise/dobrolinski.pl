<script setup lang="ts">
import { linkSegments } from '~~/cms/derive'
import { paragraphs } from '~~/cms/posts'

defineProps<{ text: string }>()

const isExternal = (href: string) => href.startsWith('http')
</script>

<template>
  <p v-for="(paragraph, i) in paragraphs(text)" :key="i">
    <template v-for="(part, j) in linkSegments(paragraph)" :key="j">
      <template v-if="typeof part === 'string'">{{ part }}</template>
      <a
        v-else
        :href="part.href"
        :target="isExternal(part.href) ? '_blank' : undefined"
        :rel="isExternal(part.href) ? 'noopener noreferrer' : undefined"
      >{{ part.label }}</a>
    </template>
  </p>
</template>
