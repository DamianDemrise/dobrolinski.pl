<script setup lang="ts">
import { useCmsGlobals } from '@demrise/cms-runtime/context'

// Bez `paused` nie ma filmu, więc i przycisku.
defineProps<{ paused?: boolean | undefined }>()
defineEmits<{ toggle: [] }>()

const globals = useCmsGlobals()

// Ten sam adres z # drugi raz nie zmienia trasy, więc przewijamy też ręcznie (showSection).
</script>

<template>
  <header class="film-header">
    <NuxtLink to="/">{{ globals.site.name }}</NuxtLink>
    <div class="film-header__actions">
      <button v-if="paused !== undefined" type="button" @click="$emit('toggle')">{{ paused ? 'Odtwórz' : 'Zatrzymaj' }}</button>
      <NuxtLink to="/#wpisy" @click="showSection('#wpisy')">Wpisy</NuxtLink>
    </div>
  </header>
</template>
