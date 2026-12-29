<script setup lang="ts">
import type { PageDocument } from '@demrise/cms-core'
import { ref } from 'vue'
import CmsBlocks from '@demrise/cms-runtime/CmsBlocks'
import { postSchema } from '~~/cms/derive'
import { postHeader } from '~~/cms/posts'

const props = defineProps<{ page: PageDocument }>()

const root = ref<HTMLElement | null>(null)
const { paused, toggle } = useFilmPlayback(root)
const header = computed(() => postHeader(props.page))

useHead(() => header.value
  ? { script: [{ type: 'application/ld+json', textContent: JSON.stringify(postSchema(header.value, props.page.seo)) }] }
  : {})
</script>

<template>
  <section ref="root" class="view film-view film-view--read" aria-labelledby="post-title" tabindex="-1">
    <FilmHeader :paused="header?.video ? paused : undefined" @toggle="toggle" />
    <article class="post">
      <CmsBlocks :page="page" region="post" />
    </article>
    <p class="post-back"><NuxtLink to="/#wpisy">Wszystkie wpisy</NuxtLink></p>
    <CmsBlocks :page="page" region="footer" />
  </section>
</template>
