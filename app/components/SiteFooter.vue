<script setup lang="ts">
import type { SiteFooterProps } from '~~/cms/types'
import { useCmsGlobals } from '@demrise/cms-runtime/context'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: SiteFooterProps }>()

const globals = useCmsGlobals()
const site = computed(() => globals.value.site)
const { panelOpen } = useAnalyticsConsent()
</script>

<template>
  <footer class="film-footer">
    <a :href="data.poweredHref" target="_blank" rel="noopener noreferrer">
      {{ data.poweredLabel }} <span v-cms="'poweredBrand'">{{ data.poweredBrand }}</span>
      <span class="sr-only">{{ data.newTabNote }}</span>
    </a>
    <NuxtLink :to="site.legal.privacyHref">{{ site.legal.privacyLabel }}</NuxtLink>
    <button type="button" @click="panelOpen = true">{{ site.consent.reopen }}</button>
  </footer>
</template>
