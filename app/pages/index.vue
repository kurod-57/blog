<script setup lang="ts">
import type { Blog } from '~/utils/microcms';

const { data: posts } = await useAsyncData('posts', () =>
  useMicroCMS().getAllContents<Blog>({
    endpoint: 'blogs',
    queries: { fields: 'id,title,description,publishedAt,eyecatch,category', orders: '-publishedAt' },
  }),
);
</script>

<template>
  <section>
    <ul class="post-list">
      <li v-for="post in posts" :key="post.id" class="post-card">
        <NuxtLink :to="`/posts/${post.id}`">
          <img
            v-if="post.eyecatch"
            :src="`${post.eyecatch.url}?w=640&fm=webp`"
            :alt="post.title"
            loading="lazy"
            width="640"
            :height="Math.round(640 * (post.eyecatch.height ?? 360) / (post.eyecatch.width ?? 640))"
          />
          <h2>{{ post.title }}</h2>
        </NuxtLink>
        <p class="meta">
          <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
          <span v-if="post.category"> · {{ post.category.name }}</span>
        </p>
        <p v-if="post.description">{{ post.description }}</p>
      </li>
    </ul>
    <p v-if="!posts?.length">まだ記事がありません。</p>
  </section>
</template>
