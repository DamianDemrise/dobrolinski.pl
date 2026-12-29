<script setup lang="ts">
import type { PageDocument } from '@demrise/cms-core'
import { onMounted, ref, watch } from 'vue'
import CmsBlocks from '@demrise/cms-runtime/CmsBlocks'

defineProps<{ page: PageDocument }>()

const root = ref<HTMLElement | null>(null)
const { paused, toggle } = useFilmPlayback(root)

// Po wejściu wprost na /#panstwa trasa dostaje kotwicę dopiero po zamontowaniu strony.
const { currentRoute } = useRouter()
const showCountries = () => {
  if (currentRoute.value.hash === '#panstwa') document.getElementById('panstwa')?.scrollIntoView()
}
watch(() => currentRoute.value.hash, showCountries)
onMounted(showCountries)
</script>

<template>
  <section ref="root" class="view film-view" aria-labelledby="site-title" tabindex="-1">
    <FilmHeader :paused="paused" @toggle="toggle" />
    <CmsBlocks :page="page" region="scenes" />
    <CmsBlocks :page="page" region="footer" />
  </section>
</template>
