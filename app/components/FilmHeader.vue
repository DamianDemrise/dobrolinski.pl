<script setup lang="ts">
import { useCmsGlobals } from '@demrise/cms-runtime/context'

defineProps<{ paused: boolean }>()
defineEmits<{ toggle: [] }>()

const globals = useCmsGlobals()

// Ten sam adres z # drugi raz nie zmienia trasy, więc przewijamy też ręcznie.
const showCountries = () => document.getElementById('panstwa')?.scrollIntoView()
</script>

<template>
  <header class="film-header">
    <NuxtLink to="/">{{ globals.site.name }}</NuxtLink>
    <div class="film-header__actions">
      <button type="button" @click="$emit('toggle')">{{ paused ? 'Odtwórz' : 'Zatrzymaj' }}</button>
      <NuxtLink to="/#panstwa" @click="showCountries">Menu</NuxtLink>
    </div>
  </header>
</template>
