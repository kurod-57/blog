<script setup lang="ts">
import type { PostSummary } from '~/composables/usePosts';

defineProps<{ posts: PostSummary[] }>();
</script>

<template>
  <div v-if="posts.length" class="card-grid">
    <PostCard v-for="post in posts" :key="post.id" :post="post" />
  </div>
  <p v-else class="empty">記事がありません。</p>
</template>
