<script setup lang="ts">
import type { CountryListProps } from '~~/cms/types'
import { useCmsGlobals } from '@demrise/cms-runtime/context'
import { vCms } from '@demrise/cms-runtime/directive'

defineProps<{ data: CountryListProps }>()

const globals = useCmsGlobals()
const site = computed(() => globals.value.site)
</script>

<template>
  <section id="panstwa" class="film-countries" tabindex="-1" :aria-label="data.label">
    <ul class="film-countries__list">
      <li v-for="(item, i) in data.items" :key="item._id">
        <NuxtLink v-if="item.href" v-cms="`items.${i}.name`" :to="item.href">{{ item.name }}</NuxtLink>
        <span v-else v-cms="`items.${i}.name`">{{ item.name }}</span>
      </li>
    </ul>
    <address class="film-contact">
      <a :href="site.instagram" target="_blank" rel="noopener noreferrer" data-track="instagram_click" data-track-place="home">Instagram</a>
      <a v-cms="'globals.site.email'" :href="`mailto:${site.email}`" data-track="email_click" data-track-place="home">{{ site.email }}</a>
      <a v-cms="'globals.site.phoneDisplay'" :href="site.phoneHref" data-track="phone_click" data-track-place="home">{{ site.phoneDisplay }}</a>
    </address>
  </section>
</template>
