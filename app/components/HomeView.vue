<script setup lang="ts">
import type { PageDocument } from '@demrise/cms-core'
import { onMounted, ref, watch } from 'vue'
import CmsBlocks from '@demrise/cms-runtime/CmsBlocks'

defineProps<{ page: PageDocument }>()

const root = ref<HTMLElement | null>(null)
const { paused, toggle } = useFilmPlayback(root)

// Po wejściu wprost na /#wpisy trasa dostaje kotwicę dopiero po zamontowaniu strony.
const { currentRoute } = useRouter()
const onHash = () => {
  showSection(currentRoute.value.hash)
}
watch(() => currentRoute.value.hash, onHash)
onMounted(onHash)
</script>

<template>
  <section ref="root" class="view film-view film-view--read film-view--home" aria-labelledby="site-title" tabindex="-1">
    <FilmHeader :paused="paused" @toggle="toggle" />
    <CmsBlocks :page="page" region="scenes" />
    <CmsBlocks :page="page" region="footer" />
  </section>
</template>
