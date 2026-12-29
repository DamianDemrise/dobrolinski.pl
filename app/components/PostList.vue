<script setup lang="ts">
import type { PostListProps } from '~~/cms/types'
import { polishDate, postSummaries } from '~~/cms/posts'
import { vCms } from '@demrise/cms-runtime/directive'
import { publishedSite } from '~/cms/published'

defineProps<{ data: PostListProps }>()

const posts = postSummaries(publishedSite.pages)
</script>

<template>
  <section v-if="posts.length" id="wpisy" class="posts" aria-labelledby="posts-title" tabindex="-1">
    <h2 id="posts-title" v-cms="'title'">{{ data.title }}</h2>
    <ul class="posts__grid">
      <li v-for="post in posts" :key="post.path" class="post-card">
        <img v-if="post.cover" :src="post.cover.src" :width="post.cover.width" :height="post.cover.height" alt="" loading="lazy">
        <p class="post-card__meta">{{ post.country }} <time v-if="post.date" :datetime="post.date">{{ polishDate(post.date) }}</time></p>
        <h3><NuxtLink :to="post.path" data-track="post_open" data-track-place="home">{{ post.title }}</NuxtLink></h3>
        <p>{{ post.lead }}</p>
      </li>
    </ul>
  </section>
</template>
